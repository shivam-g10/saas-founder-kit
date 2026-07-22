use std::io::Write;
use std::path::Path;

use chrono::Utc;
use serde::Serialize;

use crate::cli::{DecisionNewArgs, DecisionSetArgs, NewDecisionStatus, StatusChoice};
use crate::domain::decision::{DecisionFrontmatter, DecisionId, DecisionStatus, Transition};
use crate::error::{Error, Result, io_error};
use crate::fsio;
use crate::index;
use crate::store::{self, DecisionDoc};

const BODY_TEMPLATE: &str = "\n## Context\n\n_To be written by the agent._\n\n## Decision\n\n_To be written by the agent._\n\n## Why\n\n_To be written by the agent._\n\n## Trade-offs\n\n_To be written by the agent._\n\n## Revisit trigger\n\n_To be written by the agent._\n";

#[derive(Debug, Serialize)]
struct NewReport {
    id: String,
    path: String,
}

/// Creates a decision record with the next free ID and regenerates the index.
///
/// # Errors
///
/// Returns an error when the project is invalid, the file cannot be written,
/// or the index markers are missing.
pub fn run_new(args: &DecisionNewArgs, output: &mut impl Write) -> Result<()> {
    store::ensure_initialized(&args.path)?;
    let docs = store::load_decisions(&args.path)?;
    let id = DecisionId(docs.iter().map(|doc| doc.front.id.0).max().unwrap_or(0) + 1);
    let slug = slugify(&args.title);
    let relative = format!("{}/{id}-{slug}.md", store::DECISIONS_DIR);
    let path = args.path.join(&relative);

    let front = DecisionFrontmatter {
        id,
        title: args.title.clone(),
        status: match args.status {
            NewDecisionStatus::Open => DecisionStatus::Open,
            NewDecisionStatus::Preliminary => DecisionStatus::Preliminary,
        },
        date: Utc::now().date_naive(),
        superseded_by: None,
        supersedes: None,
        research: args.research.clone(),
    };
    let body = format!("# {id}: {title}\n{BODY_TEMPLATE}", title = args.title);
    fsio::write_document(&path, &front, &body)?;

    regenerate_index(&args.path)?;

    let report = NewReport {
        id: id.to_string(),
        path: relative,
    };
    if args.json {
        writeln!(output, "{}", serde_json::to_string_pretty(&report)?)
            .map_err(io_error("<stdout>"))?;
    } else {
        writeln!(output, "Created decision {id} at {}", report.path)
            .map_err(io_error("<stdout>"))?;
    }
    Ok(())
}

#[derive(Debug, Serialize)]
struct SetReport {
    id: String,
    status: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    replaced_by: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    warning: Option<String>,
}

/// Applies a status transition under the decision 0012 invariants.
///
/// # Errors
///
/// Returns an error for unknown IDs, rejected transitions, a missing or
/// unknown replacement, or write failures.
pub fn run_set(args: &DecisionSetArgs, output: &mut impl Write) -> Result<()> {
    let to = match args.status {
        StatusChoice::Open => DecisionStatus::Open,
        StatusChoice::Preliminary => DecisionStatus::Preliminary,
        StatusChoice::Committed => DecisionStatus::Committed,
        StatusChoice::Superseded => DecisionStatus::Superseded,
    };
    if args.replaced_by.is_some() && to != DecisionStatus::Superseded {
        return Err(Error::UnexpectedReplacement);
    }

    store::ensure_initialized(&args.path)?;
    let docs = store::load_decisions(&args.path)?;
    let doc = docs
        .iter()
        .find(|doc| doc.front.id == args.id)
        .ok_or(Error::DecisionNotFound(args.id))?;

    let warning = match doc.front.status.transition(to) {
        Transition::Allowed => None,
        Transition::AllowedWithWarning(message) => {
            eprintln!("warning: {message}");
            Some(message)
        }
        Transition::Rejected(reason) => {
            return Err(Error::InvalidTransition {
                id: args.id,
                from: doc.front.status,
                to,
                reason,
            });
        }
    };

    let mut replacement: Option<&DecisionDoc> = None;
    if to == DecisionStatus::Superseded {
        let replaced_by = args.replaced_by.ok_or(Error::MissingReplacement(args.id))?;
        replacement = Some(
            docs.iter()
                .find(|doc| doc.front.id == replaced_by)
                .ok_or(Error::DecisionNotFound(replaced_by))?,
        );
    }

    let front = DecisionFrontmatter {
        id: doc.front.id,
        title: doc.front.title.clone(),
        status: to,
        date: doc.front.date,
        superseded_by: replacement.map(|doc| doc.front.id),
        supersedes: doc.front.supersedes,
        research: doc.front.research.clone(),
    };
    fsio::write_document(&doc.path, &front, &doc.body)?;

    if let Some(replacement) = replacement {
        let replacement_front = DecisionFrontmatter {
            id: replacement.front.id,
            title: replacement.front.title.clone(),
            status: replacement.front.status,
            date: replacement.front.date,
            superseded_by: replacement.front.superseded_by,
            supersedes: Some(args.id),
            research: replacement.front.research.clone(),
        };
        fsio::write_document(&replacement.path, &replacement_front, &replacement.body)?;
    }

    regenerate_index(&args.path)?;

    let report = SetReport {
        id: args.id.to_string(),
        status: to.to_string(),
        replaced_by: args.replaced_by.map(|id| id.to_string()),
        warning,
    };
    if args.json {
        writeln!(output, "{}", serde_json::to_string_pretty(&report)?)
            .map_err(io_error("<stdout>"))?;
    } else {
        writeln!(output, "Decision {} is now {}", report.id, report.status)
            .map_err(io_error("<stdout>"))?;
        if let Some(replaced_by) = &report.replaced_by {
            writeln!(output, "Replaced by decision {replaced_by}").map_err(io_error("<stdout>"))?;
        }
    }
    Ok(())
}

/// Regenerates the decision index block from frontmatter.
///
/// # Errors
///
/// Returns an error when documents cannot be loaded or the README block is missing.
pub fn regenerate_index(root: &Path) -> Result<()> {
    let docs = store::load_decisions(root)?;
    index::write_block(
        &root.join(store::DECISIONS_DIR).join("README.md"),
        index::DECISION_START,
        index::DECISION_END,
        &index::decision_table(&docs),
    )
}

fn slugify(title: &str) -> String {
    let mut slug = String::with_capacity(title.len());
    for character in title.chars() {
        if character.is_ascii_alphanumeric() {
            slug.push(character.to_ascii_lowercase());
        } else if !slug.ends_with('-') && !slug.is_empty() {
            slug.push('-');
        }
    }
    let slug = slug.trim_end_matches('-');
    let words: Vec<&str> = slug.split('-').take(6).collect();
    words.join("-")
}

#[cfg(test)]
mod tests {
    use super::slugify;

    #[test]
    fn slugify_lowercases_and_limits_words() {
        assert_eq!(
            slugify("Billing Model & Payment Provider"),
            "billing-model-payment-provider"
        );
        assert_eq!(
            slugify("One Two Three Four Five Six Seven Eight"),
            "one-two-three-four-five-six"
        );
    }
}
