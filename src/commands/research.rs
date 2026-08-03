use std::io::Write;
use std::path::Path;

use chrono::Utc;
use serde::Serialize;

use crate::cli::{LaneChoice, ResearchNewArgs, ResearchVerifyArgs};
use crate::domain::research::{ResearchFrontmatter, ResearchLane, validate_body_for_verification};
use crate::error::{Error, Result, io_error};
use crate::fsio;
use crate::index;
use crate::store;

const BODY_TEMPLATE: &str = "\n## Facts\n\n_Facts with primary sources checked on the verification date._\n\n## Inference\n\n_What this means for this product._\n\n## Unknowns\n\n_Open questions that could change the decision._\n\n## Decision impact\n\n_Which decisions this note supports or blocks._\n";

#[derive(Debug, Serialize)]
struct NewReport {
    slug: String,
    path: String,
}

/// Creates an unverified research note scaffold.
///
/// # Errors
///
/// Returns an error for an invalid slug, an existing note, or write failures.
pub fn run_new(args: &ResearchNewArgs, output: &mut impl Write) -> Result<()> {
    store::ensure_initialized(&args.path)?;
    validate_slug(&args.slug)?;
    let inquiry = store::load_inquiry(&args.path)?;
    for need_id in &args.needs {
        if !inquiry
            .needs
            .iter()
            .any(|need| need.id == *need_id && need.status.is_open())
        {
            return Err(Error::NeedNotFound(need_id.clone()));
        }
    }
    let relative = format!("{}/{}.md", store::RESEARCH_DIR, args.slug);
    let path = args.path.join(&relative);
    if path.exists() {
        return Err(Error::ResearchExists(path));
    }

    let title = args.title.clone().unwrap_or_else(|| title_case(&args.slug));
    let front = ResearchFrontmatter {
        slug: args.slug.clone(),
        title: title.clone(),
        lane: match args.lane {
            LaneChoice::Market => ResearchLane::Market,
            LaneChoice::Builder => ResearchLane::Builder,
        },
        purpose: args.purpose.clone(),
        verified: None,
        expires_days: args.expires_days,
        needs: args.needs.clone(),
    };
    let body = format!("# {title}\n{BODY_TEMPLATE}");
    fsio::write_document(&path, &front, &body)?;

    regenerate_index(&args.path)?;

    let report = NewReport {
        slug: args.slug.clone(),
        path: relative,
    };
    if args.json {
        writeln!(output, "{}", serde_json::to_string_pretty(&report)?)
            .map_err(io_error("<stdout>"))?;
    } else {
        writeln!(
            output,
            "Created research note {} at {}",
            report.slug, report.path
        )
        .map_err(io_error("<stdout>"))?;
    }
    Ok(())
}

#[derive(Debug, Serialize)]
struct VerifyReport {
    slug: String,
    verified: String,
    expires_days: u16,
}

/// Stamps a completed research note as verified today.
///
/// # Errors
///
/// Returns an error when the note does not exist, its evidence sections are
/// incomplete, or the write fails.
pub fn run_verify(args: &ResearchVerifyArgs, output: &mut impl Write) -> Result<()> {
    store::ensure_initialized(&args.path)?;
    let docs = store::load_research(&args.path)?;
    let doc = docs
        .iter()
        .find(|doc| doc.front.slug == args.slug)
        .ok_or_else(|| Error::ResearchNotFound(args.slug.clone()))?;
    let verified = Utc::now().date_naive();
    validate_body_for_verification(&doc.body, verified).map_err(|reason| {
        Error::ResearchNotReady {
            slug: args.slug.clone(),
            reason,
        }
    })?;

    let front = ResearchFrontmatter {
        slug: doc.front.slug.clone(),
        title: doc.front.title.clone(),
        lane: doc.front.lane,
        purpose: doc.front.purpose.clone(),
        verified: Some(verified),
        expires_days: args.expires_days.unwrap_or(doc.front.expires_days),
        needs: doc.front.needs.clone(),
    };
    fsio::write_document(&doc.path, &front, &doc.body)?;

    regenerate_index(&args.path)?;

    let report = VerifyReport {
        slug: front.slug.clone(),
        verified: verified.to_string(),
        expires_days: front.expires_days,
    };
    if args.json {
        writeln!(output, "{}", serde_json::to_string_pretty(&report)?)
            .map_err(io_error("<stdout>"))?;
    } else {
        writeln!(
            output,
            "Verified {} on {}; expires after {} days",
            report.slug, report.verified, report.expires_days
        )
        .map_err(io_error("<stdout>"))?;
    }
    Ok(())
}

/// Regenerates the research index block from frontmatter.
///
/// # Errors
///
/// Returns an error when notes cannot be loaded or the README block is missing.
pub fn regenerate_index(root: &Path) -> Result<()> {
    let docs = store::load_research(root)?;
    index::write_block(
        &root.join(store::RESEARCH_DIR).join("README.md"),
        index::RESEARCH_START,
        index::RESEARCH_END,
        &index::research_table(&docs),
    )
}

fn validate_slug(slug: &str) -> Result<()> {
    let valid = !slug.is_empty()
        && !slug.starts_with('-')
        && !slug.ends_with('-')
        && slug.chars().all(|character| {
            character.is_ascii_lowercase() || character.is_ascii_digit() || character == '-'
        });
    if valid {
        Ok(())
    } else {
        Err(Error::InvalidSlug(slug.to_owned()))
    }
}

fn title_case(slug: &str) -> String {
    slug.split('-')
        .map(|word| {
            let mut characters = word.chars();
            characters.next().map_or_else(String::new, |first| {
                first.to_ascii_uppercase().to_string() + characters.as_str()
            })
        })
        .collect::<Vec<_>>()
        .join(" ")
}

#[cfg(test)]
mod tests {
    use super::{title_case, validate_slug};

    #[test]
    fn slugs_are_lowercase_kebab() {
        assert!(validate_slug("payments").is_ok());
        assert!(validate_slug("email-sending2").is_ok());
        assert!(validate_slug("Payments").is_err());
        assert!(validate_slug("-x").is_err());
        assert!(validate_slug("").is_err());
    }

    #[test]
    fn titles_come_from_slugs() {
        assert_eq!(title_case("payment-providers"), "Payment Providers");
    }
}
