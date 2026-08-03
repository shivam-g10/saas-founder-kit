use std::fmt;

use chrono::NaiveDate;
use serde::{Deserialize, Serialize};

use crate::domain::inquiry::NeedId;

pub const DEFAULT_EXPIRES_DAYS: u16 = 30;

#[derive(Clone, Copy, Debug, Deserialize, Eq, PartialEq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum ResearchLane {
    Market,
    Builder,
}

impl fmt::Display for ResearchLane {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        let value = match self {
            Self::Market => "market",
            Self::Builder => "builder",
        };
        formatter.write_str(value)
    }
}

/// CLI-owned structured fields of a research note (decision 0011).
#[derive(Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct ResearchFrontmatter {
    pub slug: String,
    pub title: String,
    pub lane: ResearchLane,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub purpose: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub verified: Option<NaiveDate>,
    #[serde(default = "default_expires_days")]
    pub expires_days: u16,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub needs: Vec<NeedId>,
}

fn default_expires_days() -> u16 {
    DEFAULT_EXPIRES_DAYS
}

impl ResearchFrontmatter {
    /// Days since verification, saturating at zero for future dates.
    #[must_use]
    pub fn age_days(&self, today: NaiveDate) -> Option<i64> {
        self.verified
            .map(|verified| (today - verified).num_days().max(0))
    }

    /// Whether the note is unverified or past its freshness window (decision 0013).
    #[must_use]
    pub fn is_stale(&self, today: NaiveDate) -> bool {
        self.age_days(today)
            .is_none_or(|age| age > i64::from(self.expires_days))
    }
}

const FACTS_PLACEHOLDER: &str = "_Facts with primary sources checked on the verification date._";
const INFERENCE_PLACEHOLDER: &str = "_What this means for this product._";
const UNKNOWNS_PLACEHOLDER: &str = "_Open questions that could change the decision._";
const DECISION_IMPACT_PLACEHOLDER: &str = "_Which decisions this note supports or blocks._";

/// Checks whether a research-note body has the minimum evidence structure
/// required before the CLI may stamp it verified.
///
/// This check is structural. It proves a date and external source link exist,
/// but the agent still owns checking source authority and claim accuracy.
///
/// # Errors
///
/// Returns a stable explanation when any required section is missing,
/// incomplete, or lacks an external source checked on the verification date.
pub fn validate_body_for_verification(
    body: &str,
    verification_date: NaiveDate,
) -> std::result::Result<(), String> {
    let sections = ResearchSections::parse(body);

    let facts = sections
        .facts
        .ok_or_else(|| "missing `## Facts` section".to_owned())?;
    let inference = sections
        .inference
        .ok_or_else(|| "missing `## Inference` section".to_owned())?;
    let unknowns = sections
        .unknowns
        .ok_or_else(|| "missing `## Unknowns` section".to_owned())?;
    let decision_impact = sections
        .decision_impact
        .ok_or_else(|| "missing `## Decision impact` section".to_owned())?;

    for (name, section, placeholder) in [
        ("Facts", facts, FACTS_PLACEHOLDER),
        ("Inference", inference, INFERENCE_PLACEHOLDER),
        ("Unknowns", unknowns, UNKNOWNS_PLACEHOLDER),
        (
            "Decision impact",
            decision_impact,
            DECISION_IMPACT_PLACEHOLDER,
        ),
    ] {
        if section.contains(placeholder) || !has_meaningful_content(section) {
            return Err(match name {
                "Facts" => "`## Facts` still contains the scaffold placeholder or is empty",
                "Inference" => "`## Inference` still contains the scaffold placeholder or is empty",
                "Unknowns" => "`## Unknowns` still contains the scaffold placeholder or is empty",
                _ => "`## Decision impact` still contains the scaffold placeholder or is empty",
            }
            .to_owned());
        }
    }

    let verification_date = verification_date.to_string();
    if !facts.lines().any(|line| {
        has_checked_verification_date(line, &verification_date) && has_http_source(line)
    }) {
        return Err(format!(
            "`## Facts` needs a fact line checked on {verification_date} with a well-formed http(s) source"
        ));
    }

    Ok(())
}

#[derive(Default)]
struct ResearchSections<'a> {
    facts: Option<&'a str>,
    inference: Option<&'a str>,
    unknowns: Option<&'a str>,
    decision_impact: Option<&'a str>,
}

impl<'a> ResearchSections<'a> {
    fn parse(body: &'a str) -> Self {
        Self {
            facts: section(body, heading_end(body, "## Facts")),
            inference: section(body, heading_end(body, "## Inference")),
            unknowns: section(body, heading_end(body, "## Unknowns")),
            decision_impact: section(body, heading_end(body, "## Decision impact")),
        }
    }
}

fn heading_end(body: &str, heading: &str) -> Option<usize> {
    body.match_indices(heading).find_map(|(start, candidate)| {
        let at_line_start = start == 0 || body.as_bytes().get(start - 1) == Some(&b'\n');
        let end = start + candidate.len();
        let at_line_end = matches!(body.as_bytes().get(end), None | Some(b'\n' | b'\r'));
        (at_line_start && at_line_end).then_some(end)
    })
}

fn section(body: &str, start: Option<usize>) -> Option<&str> {
    let start = start?;
    let tail = &body[start..];
    let end = tail
        .match_indices("\n## ")
        .next()
        .map_or(tail.len(), |(offset, _)| offset);
    Some(tail[..end].trim())
}

fn has_meaningful_content(section: &str) -> bool {
    section.chars().any(char::is_alphanumeric)
}

fn has_checked_verification_date(line: &str, verification_date: &str) -> bool {
    let lowercase = line.to_ascii_lowercase();
    lowercase.match_indices("checked").any(|(start, word)| {
        let before = lowercase[..start].chars().next_back();
        let after = lowercase[start + word.len()..].chars().next();
        let is_word = before.is_none_or(|character| !character.is_ascii_alphanumeric())
            && after.is_none_or(|character| !character.is_ascii_alphanumeric());
        if !is_word {
            return false;
        }

        line[start + word.len()..]
            .split(|character: char| !(character.is_ascii_digit() || character == '-'))
            .find(|candidate| {
                candidate.len() == 10 && NaiveDate::parse_from_str(candidate, "%Y-%m-%d").is_ok()
            })
            .is_some_and(|candidate| candidate == verification_date)
    })
}

fn has_http_source(line: &str) -> bool {
    ["https://", "http://"].into_iter().any(|scheme| {
        line.match_indices(scheme).any(|(start, _)| {
            let has_token_boundary = line[..start]
                .chars()
                .next_back()
                .is_none_or(|character| !character.is_ascii_alphanumeric());
            if !has_token_boundary {
                return false;
            }

            let remainder = &line[start + scheme.len()..];
            let token = remainder
                .split(|character: char| {
                    character.is_ascii_whitespace()
                        || matches!(character, ')' | ']' | '>' | '"' | '\'' | ',' | ';')
                })
                .next()
                .unwrap_or_default();
            let authority = token
                .split(['/', '?', '#'])
                .next()
                .unwrap_or_default()
                .rsplit('@')
                .next()
                .unwrap_or_default();
            let (host, port) = authority
                .rsplit_once(':')
                .map_or((authority, None), |(host, port)| (host, Some(port)));
            let valid_port = port.is_none_or(|port| port.parse::<u16>().is_ok());
            let labels: Vec<&str> = host.split('.').collect();

            valid_port
                && labels.len() >= 2
                && labels.iter().all(|label| {
                    !label.is_empty()
                        && !label.starts_with('-')
                        && !label.ends_with('-')
                        && label
                            .chars()
                            .all(|character| character.is_ascii_alphanumeric() || character == '-')
                })
        })
    })
}

#[cfg(test)]
mod tests {
    use chrono::NaiveDate;

    use super::{ResearchFrontmatter, ResearchLane};

    fn note(verified: NaiveDate, expires_days: u16) -> ResearchFrontmatter {
        ResearchFrontmatter {
            slug: "payments".to_owned(),
            title: "Payments".to_owned(),
            lane: ResearchLane::Builder,
            purpose: None,
            verified: Some(verified),
            expires_days,
            needs: Vec::new(),
        }
    }

    #[test]
    fn staleness_uses_the_expiry_window() {
        let verified = NaiveDate::from_ymd_opt(2026, 7, 1).expect("date");
        let fresh_day = NaiveDate::from_ymd_opt(2026, 7, 31).expect("date");
        let stale_day = NaiveDate::from_ymd_opt(2026, 8, 1).expect("date");
        assert_eq!(note(verified, 30).age_days(fresh_day), Some(30));
        assert!(!note(verified, 30).is_stale(fresh_day));
        assert!(note(verified, 30).is_stale(stale_day));
    }

    #[test]
    fn unverified_notes_are_stale() {
        let today = NaiveDate::from_ymd_opt(2026, 7, 2).expect("date");
        let mut note = note(NaiveDate::from_ymd_opt(2026, 7, 1).expect("date"), 30);
        note.verified = None;

        assert_eq!(note.age_days(today), None);
        assert!(note.is_stale(today));
    }

    #[test]
    fn verification_body_requires_completed_sections_and_dated_source() {
        let blank = "# Note\n\n## Facts\n\n_Facts with primary sources checked on the verification date._\n\n## Inference\n\n_What this means for this product._\n\n## Unknowns\n\n_Open questions that could change the decision._\n\n## Decision impact\n\n_Which decisions this note supports or blocks._\n";
        let checked = NaiveDate::from_ymd_opt(2026, 7, 21).expect("date");
        assert!(super::validate_body_for_verification(blank, checked).is_err());

        let complete = "# Note\n\n## Facts\n\n- Checked 2026-07-21. Source: [official docs](https://example.com/docs).\n\n## Inference\n\n- This supports the local probe.\n\n## Unknowns\n\n- Account eligibility remains unknown.\n\n## Decision impact\n\n- Blocks provider commitment until account check.\n";
        assert!(super::validate_body_for_verification(complete, checked).is_ok());

        let invalid_date = complete.replace("2026-07-21", "2026-99-99");
        assert!(super::validate_body_for_verification(&invalid_date, checked).is_err());

        let stale_date = complete.replace("2026-07-21", "2026-07-20");
        assert!(super::validate_body_for_verification(&stale_date, checked).is_err());

        let publication_only = complete.replace("Checked 2026-07-21", "Published 2026-07-21");
        assert!(super::validate_body_for_verification(&publication_only, checked).is_err());

        let bare_url = complete.replace("https://example.com/docs", "http://");
        assert!(super::validate_body_for_verification(&bare_url, checked).is_err());

        let malformed_port =
            complete.replace("https://example.com/docs", "https://example.com:nope");
        assert!(super::validate_body_for_verification(&malformed_port, checked).is_err());
    }
}
