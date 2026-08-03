use std::collections::HashSet;
use std::fs;
use std::io::Write;
use std::path::Path;

use chrono::Utc;
use serde::Serialize;

use crate::cli::ValidateArgs;
use crate::commands::status::read_state;
use crate::domain::decision::DecisionStatus;
use crate::domain::inquiry::{InquiryState, NeedStatus};
use crate::domain::research::{ResearchLane, validate_body_for_verification};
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
    check_alignment_routing(
        root,
        state.template_version,
        &state.project.stage.to_string(),
        &state.project.next_action,
        &mut checks,
    );

    let inquiry = load_and_check_inquiry(root, state.template_version, &mut checks);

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
    check_research_verification(&research, &mut checks);
    check_research_need_links(&inquiry, &research, &mut checks);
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

fn load_and_check_inquiry(
    root: &Path,
    template_version: u8,
    checks: &mut Vec<ValidationCheck>,
) -> InquiryState {
    let inquiry_path = root.join(store::INQUIRY_FILE);
    let inquiry_required = template_version >= 17;
    checks.push(error(
        "inquiry-file",
        !inquiry_required || inquiry_path.is_file(),
        if inquiry_path.is_file() {
            store::INQUIRY_FILE.to_owned()
        } else if inquiry_required {
            format!("missing {}", store::INQUIRY_FILE)
        } else {
            format!("template version {template_version} predates inquiry state")
        },
    ));
    match store::load_inquiry(root) {
        Ok(inquiry) => {
            check_inquiry(&inquiry, checks);
            inquiry
        }
        Err(source) => {
            checks.push(error("inquiry-state", false, source.to_string()));
            InquiryState::default()
        }
    }
}

fn check_inquiry(inquiry: &InquiryState, checks: &mut Vec<ValidationCheck>) {
    checks.push(error(
        "inquiry-schema",
        inquiry.schema_version == 1,
        format!("expected 1, found {}", inquiry.schema_version),
    ));

    let mut seen = HashSet::new();
    let duplicates: Vec<String> = inquiry
        .needs
        .iter()
        .filter(|need| !seen.insert(need.id.clone()))
        .map(|need| need.id.to_string())
        .collect();
    let max_id = inquiry
        .needs
        .iter()
        .map(|need| need.id.sequence())
        .max()
        .unwrap_or(0);
    let mut problems = duplicates
        .into_iter()
        .map(|id| format!("duplicate ID {id}"))
        .collect::<Vec<_>>();
    if inquiry.next_id <= max_id {
        problems.push(format!(
            "next_id {} must be greater than {max_id}",
            inquiry.next_id
        ));
    }
    for need in &inquiry.needs {
        if need.question.trim().is_empty()
            || need.blocks.is_empty()
            || need.blocks.iter().any(|value| value.trim().is_empty())
            || need.decision_impact.trim().is_empty()
            || need.done_when.trim().is_empty()
        {
            problems.push(format!("{} has blank required routing fields", need.id));
        }
        if need.status != NeedStatus::Open
            && need
                .learning
                .as_deref()
                .is_none_or(|value| value.trim().is_empty())
        {
            problems.push(format!("{} is closed without retained learning", need.id));
        }
        if need.status == NeedStatus::Resolved && need.evidence.is_empty() {
            problems.push(format!("{} is resolved without evidence", need.id));
        }
        if need.status == NeedStatus::Resolved
            && need.evidence.iter().any(|evidence| {
                !matches!(
                    evidence.state,
                    crate::domain::inquiry::EvidenceState::SourceBacked
                        | crate::domain::inquiry::EvidenceState::CustomerObserved
                        | crate::domain::inquiry::EvidenceState::ProductTested
                )
            })
        {
            problems.push(format!(
                "{} is resolved with non-supporting evidence",
                need.id
            ));
        }
    }
    if let Some(active) = &inquiry.active_need {
        match inquiry.needs.iter().find(|need| need.id == *active) {
            Some(need) if need.status == NeedStatus::Open => {}
            Some(_) => problems.push(format!("active need {active} is not open")),
            None => problems.push(format!("active need {active} does not exist")),
        }
    }
    checks.push(error(
        "inquiry-state",
        problems.is_empty(),
        if problems.is_empty() {
            format!("{} needs parsed; focus is valid", inquiry.needs.len())
        } else {
            problems.join("; ")
        },
    ));
}

fn check_research_need_links(
    inquiry: &InquiryState,
    research: &[ResearchDoc],
    checks: &mut Vec<ValidationCheck>,
) {
    let ids: HashSet<_> = inquiry.needs.iter().map(|need| &need.id).collect();
    let broken = research
        .iter()
        .flat_map(|note| {
            note.front
                .needs
                .iter()
                .filter(|id| !ids.contains(id))
                .map(|id| format!("{} references unknown need {id}", note.front.slug))
        })
        .collect::<Vec<_>>();
    checks.push(error(
        "research-need-links",
        broken.is_empty(),
        if broken.is_empty() {
            "research need links resolve".to_owned()
        } else {
            broken.join("; ")
        },
    ));
}

fn check_research_verification(research: &[ResearchDoc], checks: &mut Vec<ValidationCheck>) {
    let today = Utc::now().date_naive();
    let mut problems = Vec::new();

    for note in research {
        let Some(verified) = note.front.verified else {
            continue;
        };
        if verified > today {
            problems.push(format!(
                "{} has future verification date {verified}",
                note.front.slug
            ));
        }
        if let Err(reason) = validate_body_for_verification(&note.body, verified) {
            problems.push(format!(
                "{} is marked verified but {reason}",
                note.front.slug
            ));
        }
    }

    checks.push(error(
        "research-verification",
        problems.is_empty(),
        if problems.is_empty() {
            "verified research has complete evidence, matching source dates, and non-future stamps"
                .to_owned()
        } else {
            problems.join("; ")
        },
    ));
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

fn check_alignment_routing(
    root: &Path,
    template_version: u8,
    stage: &str,
    next_action: &str,
    checks: &mut Vec<ValidationCheck>,
) {
    if template_version < 16 {
        checks.push(error(
            "alignment-routing",
            true,
            format!("template version {template_version} predates routing validation"),
        ));
        return;
    }

    let path = root.join("docs/product/alignment.md");
    let content = match fs::read_to_string(&path) {
        Ok(content) => content,
        Err(source) => {
            checks.push(error("alignment-routing", false, source.to_string()));
            return;
        }
    };

    let current_stage = markdown_section(&content, "## Current stage");
    let next_milestone = markdown_section(&content, "## Next milestone");
    let mut problems = Vec::new();

    match current_stage {
        Some(value) if routing_key(&value) == routing_key(stage) => {}
        Some(value) => problems.push(format!(
            "Current stage `{value}` does not match state `{stage}`"
        )),
        None => problems.push("missing `## Current stage`".to_owned()),
    }
    match next_milestone {
        Some(value) if routing_text(&value).eq_ignore_ascii_case(&routing_text(next_action)) => {}
        Some(value) => problems.push(format!(
            "Next milestone `{value}` does not match state next action `{next_action}`"
        )),
        None => problems.push("missing `## Next milestone`".to_owned()),
    }

    checks.push(error(
        "alignment-routing",
        problems.is_empty(),
        if problems.is_empty() {
            "alignment stage and next milestone match state".to_owned()
        } else {
            problems.join("; ")
        },
    ));
}

fn markdown_section(content: &str, heading: &str) -> Option<String> {
    let mut lines = content.lines();
    while let Some(line) = lines.next() {
        if line.trim() != heading {
            continue;
        }
        let body = lines
            .take_while(|line| !line.trim_start().starts_with("## "))
            .map(str::trim)
            .filter(|line| !line.is_empty())
            .collect::<Vec<_>>()
            .join(" ");
        return (!body.is_empty()).then_some(body);
    }
    None
}

fn routing_key(value: &str) -> String {
    value
        .chars()
        .filter(char::is_ascii_alphanumeric)
        .flat_map(char::to_lowercase)
        .collect()
}

fn routing_text(value: &str) -> String {
    value
        .split_whitespace()
        .collect::<Vec<_>>()
        .join(" ")
        .trim_end_matches('.')
        .to_owned()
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
        let description = match note.front.age_days(today) {
            None => format!("{} is unverified", note.front.slug),
            Some(age)
                if note.front.lane == ResearchLane::Builder
                    && age > i64::from(note.front.expires_days) =>
            {
                format!(
                    "{} is {} days old (window {})",
                    note.front.slug, age, note.front.expires_days
                )
            }
            Some(_) => continue,
        };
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
