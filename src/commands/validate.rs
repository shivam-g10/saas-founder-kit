use std::collections::HashSet;
use std::fs;
use std::io::Write;
use std::path::Path;

use chrono::Utc;
use serde::Serialize;

use crate::cli::ValidateArgs;
use crate::commands::status::read_state;
use crate::domain::decision::DecisionStatus;
use crate::domain::research::ResearchLane;
use crate::error::{Result, io_error};
use crate::index;
use crate::store::{self, DecisionDoc, ResearchDoc};
use crate::templates;

#[derive(Clone, Copy, Debug, Eq, PartialEq, Serialize)]
#[serde(rename_all = "lowercase")]
enum Severity {
    Error,
    Warning,
}

#[derive(Debug, Serialize)]
struct ValidationCheck {
    name: &'static str,
    severity: Severity,
    passed: bool,
    detail: String,
}

#[derive(Debug, Serialize)]
struct ValidationReport {
    valid: bool,
    checks: Vec<ValidationCheck>,
}

fn error(name: &'static str, passed: bool, detail: String) -> ValidationCheck {
    ValidationCheck {
        name,
        severity: Severity::Error,
        passed,
        detail,
    }
}

fn warning(name: &'static str, passed: bool, detail: String) -> ValidationCheck {
    ValidationCheck {
        name,
        severity: Severity::Warning,
        passed,
        detail,
    }
}

/// Validates state, required documents, frontmatter, links, freshness,
/// index drift, and the kit guidance structures.
///
/// # Errors
///
/// Returns an error when state or output operations fail, or any error-level
/// check fails.
pub fn run(args: &ValidateArgs, output: &mut impl Write) -> Result<()> {
    let root = &args.path;
    let state = read_state(root)?;
    let mut checks = vec![error(
        "schema-version",
        state.schema_version == 1,
        format!("expected 1, found {}", state.schema_version),
    )];

    for (name, relative_path) in [
        ("agent-guidance", "AGENTS.md"),
        ("alignment", "docs/product/alignment.md"),
        ("requirements", "docs/product/requirements.md"),
        ("workflow", "docs/product/workflow.md"),
        ("plan", "docs/plan/README.md"),
        ("decisions", "docs/decisions/README.md"),
        ("research", "docs/research/README.md"),
        ("architecture", "docs/architecture/README.md"),
        ("evals", "docs/evals/README.md"),
    ] {
        let path = root.join(relative_path);
        checks.push(error(name, path.is_file(), relative_path.to_owned()));
    }

    check_guides(root, &mut checks);

    let decisions = match store::load_decisions(root) {
        Ok(docs) => {
            checks.push(error(
                "decision-frontmatter",
                true,
                format!("{} decisions parsed", docs.len()),
            ));
            docs
        }
        Err(source) => {
            checks.push(error("decision-frontmatter", false, source.to_string()));
            Vec::new()
        }
    };
    let research = match store::load_research(root) {
        Ok(docs) => {
            checks.push(error(
                "research-frontmatter",
                true,
                format!("{} research notes parsed", docs.len()),
            ));
            docs
        }
        Err(source) => {
            checks.push(error("research-frontmatter", false, source.to_string()));
            Vec::new()
        }
    };

    check_decisions(&decisions, &research, &mut checks);
    check_freshness(&decisions, &research, &mut checks);
    check_index_drift(root, &decisions, &research, &mut checks);
    check_methods(root, &mut checks);

    let report = ValidationReport {
        valid: checks
            .iter()
            .all(|check| check.passed || check.severity == Severity::Warning),
        checks,
    };

    if args.json {
        writeln!(output, "{}", serde_json::to_string_pretty(&report)?)
            .map_err(io_error("<stdout>"))?;
    } else {
        for check in &report.checks {
            let marker = match (check.passed, check.severity) {
                (true, _) => "PASS",
                (false, Severity::Warning) => "WARN",
                (false, Severity::Error) => "FAIL",
            };
            writeln!(output, "[{marker}] {}: {}", check.name, check.detail)
                .map_err(io_error("<stdout>"))?;
        }
        writeln!(output, "Valid: {}", report.valid).map_err(io_error("<stdout>"))?;
    }
    if report.valid {
        Ok(())
    } else {
        Err(crate::error::Error::ValidationFailed)
    }
}

fn check_guides(root: &Path, checks: &mut Vec<ValidationCheck>) {
    let missing: Vec<&str> = templates::GUIDE_FILES
        .iter()
        .map(|(name, _)| *name)
        .filter(|name| !root.join(".saas-founder-kit/guides").join(name).is_file())
        .collect();
    checks.push(error(
        "kit-guides",
        missing.is_empty(),
        if missing.is_empty() {
            ".saas-founder-kit/guides/".to_owned()
        } else {
            format!("missing guides: {}", missing.join(", "))
        },
    ));

    let pointer_present = fs::read_to_string(root.join("AGENTS.md"))
        .is_ok_and(|content| content.contains(".saas-founder-kit/guides/"));
    checks.push(error(
        "guides-pointer",
        pointer_present,
        "AGENTS.md points agents at .saas-founder-kit/guides/".to_owned(),
    ));
}

fn check_decisions(
    decisions: &[DecisionDoc],
    research: &[ResearchDoc],
    checks: &mut Vec<ValidationCheck>,
) {
    let mut seen = HashSet::new();
    let duplicates: Vec<String> = decisions
        .iter()
        .filter(|doc| !seen.insert(doc.front.id))
        .map(|doc| doc.front.id.to_string())
        .collect();
    checks.push(error(
        "decision-unique-ids",
        duplicates.is_empty(),
        if duplicates.is_empty() {
            "all IDs unique".to_owned()
        } else {
            format!("duplicate IDs: {}", duplicates.join(", "))
        },
    ));

    let ids: HashSet<_> = decisions.iter().map(|doc| doc.front.id).collect();
    let mut link_problems = Vec::new();
    for doc in decisions {
        if doc.front.status == DecisionStatus::Superseded && doc.front.superseded_by.is_none() {
            link_problems.push(format!(
                "{} is superseded without superseded_by",
                doc.front.id
            ));
        }
        for target in [doc.front.superseded_by, doc.front.supersedes]
            .into_iter()
            .flatten()
        {
            if !ids.contains(&target) {
                link_problems.push(format!("{} links unknown decision {target}", doc.front.id));
            }
        }
    }
    checks.push(error(
        "decision-links",
        link_problems.is_empty(),
        if link_problems.is_empty() {
            "supersede links resolve".to_owned()
        } else {
            link_problems.join("; ")
        },
    ));

    let slugs: HashSet<&str> = research.iter().map(|doc| doc.front.slug.as_str()).collect();
    let broken: Vec<String> = decisions
        .iter()
        .flat_map(|doc| {
            doc.front
                .research
                .iter()
                .filter(|slug| !slugs.contains(slug.as_str()))
                .map(|slug| format!("{} references unknown research {slug}", doc.front.id))
        })
        .collect();
    checks.push(error(
        "research-links",
        broken.is_empty(),
        if broken.is_empty() {
            "decision research links resolve".to_owned()
        } else {
            broken.join("; ")
        },
    ));
}

/// Impact-aware freshness (decision 0013): stale builder notes that a
/// committed decision depends on are errors; other stale notes warn.
fn check_freshness(
    decisions: &[DecisionDoc],
    research: &[ResearchDoc],
    checks: &mut Vec<ValidationCheck>,
) {
    let today = Utc::now().date_naive();
    let committed_refs: HashSet<&str> = decisions
        .iter()
        .filter(|doc| doc.front.status == DecisionStatus::Committed)
        .flat_map(|doc| doc.front.research.iter().map(String::as_str))
        .collect();

    let mut blocking = Vec::new();
    let mut advisory = Vec::new();
    for note in research {
        if note.front.lane != ResearchLane::Builder || !note.front.is_stale(today) {
            continue;
        }
        let description = format!(
            "{} is {} days old (window {})",
            note.front.slug,
            note.front.age_days(today),
            note.front.expires_days
        );
        if committed_refs.contains(note.front.slug.as_str()) {
            blocking.push(description);
        } else {
            advisory.push(description);
        }
    }
    checks.push(error(
        "research-freshness-committed",
        blocking.is_empty(),
        if blocking.is_empty() {
            "no committed decision depends on stale research".to_owned()
        } else {
            format!("re-verify before acting: {}", blocking.join("; "))
        },
    ));
    checks.push(warning(
        "research-freshness",
        advisory.is_empty(),
        if advisory.is_empty() {
            "no stale builder notes".to_owned()
        } else {
            advisory.join("; ")
        },
    ));
}

/// Method files must parse, carry unique keys matching their filenames, and
/// agree with the rendered when-to-use-what map.
fn check_methods(root: &Path, checks: &mut Vec<ValidationCheck>) {
    let methods = match store::load_methods(root) {
        Ok(docs) if docs.is_empty() => {
            checks.push(error(
                "method-frontmatter",
                false,
                format!("no method files under {}", store::METHODS_DIR),
            ));
            return;
        }
        Ok(docs) => {
            checks.push(error(
                "method-frontmatter",
                true,
                format!("{} methods parsed", docs.len()),
            ));
            docs
        }
        Err(source) => {
            checks.push(error("method-frontmatter", false, source.to_string()));
            return;
        }
    };

    let mut seen = HashSet::new();
    let mut key_problems: Vec<String> = methods
        .iter()
        .filter(|doc| !seen.insert(doc.front.key.as_str()))
        .map(|doc| format!("duplicate key {}", doc.front.key))
        .collect();
    for doc in &methods {
        let stem = doc
            .path
            .file_stem()
            .map(|s| s.to_string_lossy().into_owned());
        if stem.as_deref() != Some(doc.front.key.as_str()) {
            key_problems.push(format!("{} does not match its filename", doc.front.key));
        }
    }
    checks.push(error(
        "method-keys",
        key_problems.is_empty(),
        if key_problems.is_empty() {
            "keys unique and match filenames".to_owned()
        } else {
            key_problems.join("; ")
        },
    ));

    let readme = root.join(store::METHODS_DIR).join("README.md");
    let expected = index::methods_map(&methods);
    let outcome = fs::read_to_string(&readme).ok().and_then(|content| {
        index::current_block(&content, index::METHODS_START, index::METHODS_END)
            .map(|block| block.trim_matches('\n') == expected.trim_matches('\n'))
    });
    let (passed, detail) = match outcome {
        Some(true) => (true, "method map matches frontmatter".to_owned()),
        Some(false) => (false, "method map drifted from frontmatter".to_owned()),
        None => (
            false,
            format!("map markers missing in {}", readme.display()),
        ),
    };
    checks.push(error("methods-map", passed, detail));
}

fn check_index_drift(
    root: &Path,
    decisions: &[DecisionDoc],
    research: &[ResearchDoc],
    checks: &mut Vec<ValidationCheck>,
) {
    let cases = [
        (
            "decision-index",
            root.join(store::DECISIONS_DIR).join("README.md"),
            index::decision_table(decisions),
            index::DECISION_START,
            index::DECISION_END,
        ),
        (
            "research-index",
            root.join(store::RESEARCH_DIR).join("README.md"),
            index::research_table(research),
            index::RESEARCH_START,
            index::RESEARCH_END,
        ),
    ];
    for (name, readme, expected, start, end) in cases {
        let outcome = fs::read_to_string(&readme).ok().and_then(|content| {
            index::current_block(&content, start, end)
                .map(|block| block.trim_matches('\n') == expected.trim_matches('\n'))
        });
        let (passed, detail) = match outcome {
            Some(true) => (true, "index matches frontmatter".to_owned()),
            Some(false) => (
                false,
                "index drifted; rerun the sfk command that owns it".to_owned(),
            ),
            None => (
                false,
                format!("index markers missing in {}", readme.display()),
            ),
        };
        checks.push(error(name, passed, detail));
    }
}
