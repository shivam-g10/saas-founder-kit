use std::io::Write;

use chrono::Utc;
use serde::Serialize;

use crate::cli::{NeedFocusArgs, NeedNewArgs, NeedSetArgs, OrientArgs};
use crate::commands::status::read_state;
use crate::domain::inquiry::{
    CurrentChallenge, EvidenceRef, EvidenceState, HelpMode, KnowledgeNeed, NeedId, NeedKind,
    NeedStatus,
};
use crate::error::{Error, Result, io_error};
use crate::store;

#[derive(Debug, Serialize)]
struct NeedMutationReport {
    id: NeedId,
    status: NeedStatus,
    active_need: Option<NeedId>,
}

#[derive(Debug, Serialize)]
struct OrientNeed {
    id: NeedId,
    question: String,
    kind: NeedKind,
    blocks: Vec<String>,
    decision_impact: String,
    done_when: String,
}

#[derive(Debug, Serialize)]
struct HelpPlan {
    mode: HelpMode,
    why_now: String,
    founder_input_required: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    challenge: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    research_lane: Option<&'static str>,
    #[serde(skip_serializing_if = "Option::is_none")]
    research_brief: Option<ResearchBrief>,
    next_safe_action: String,
    completion_condition: String,
}

#[derive(Debug, Serialize)]
struct ResearchBrief {
    need_id: NeedId,
    question: String,
    lane: &'static str,
    decision_impact: String,
    source_policy: Vec<&'static str>,
    comparison_branches: Vec<&'static str>,
    stop_condition: String,
    expected_evidence: Vec<&'static str>,
    linked_notes: Vec<ResearchNoteSummary>,
    first_action: String,
    delegation_boundary: &'static str,
}

#[derive(Debug, Serialize)]
struct ResearchNoteSummary {
    slug: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    verified: Option<String>,
    stale: bool,
}

#[derive(Debug, Serialize)]
struct OrientReport {
    outcome: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    current_challenge: Option<CurrentChallenge>,
    open_needs: usize,
    #[serde(skip_serializing_if = "Option::is_none")]
    active_need: Option<OrientNeed>,
    #[serde(skip_serializing_if = "Option::is_none")]
    help_plan: Option<HelpPlan>,
    stale_evidence: Vec<String>,
    next_action: String,
}

/// Records one material unknown in the durable inquiry queue.
///
/// # Errors
///
/// Returns an error when required text is blank, IDs are exhausted, or state cannot be written.
pub fn run_new(args: &NeedNewArgs, output: &mut impl Write) -> Result<()> {
    require_text("question", &args.question)?;
    require_text("impact", &args.impact)?;
    require_text("done-when", &args.done_when)?;
    if args.blocks.iter().any(|value| value.trim().is_empty()) {
        return Err(Error::InvalidNeed(
            "--blocks values cannot be blank".to_owned(),
        ));
    }

    let mut inquiry = store::load_inquiry(&args.path)?;
    if !(1..=999).contains(&inquiry.next_id) {
        return Err(Error::NeedIdExhausted);
    }
    let id = NeedId::from_sequence(inquiry.next_id);
    inquiry.next_id = inquiry
        .next_id
        .checked_add(1)
        .ok_or(Error::NeedIdExhausted)?;
    let now = Utc::now();
    inquiry.needs.push(KnowledgeNeed {
        id: id.clone(),
        question: args.question.trim().to_owned(),
        kind: args.kind,
        status: NeedStatus::Open,
        blocks: args
            .blocks
            .iter()
            .map(|value| value.trim().to_owned())
            .collect(),
        decision_impact: args.impact.trim().to_owned(),
        done_when: args.done_when.trim().to_owned(),
        evidence: Vec::new(),
        learning: None,
        created_at: now,
        updated_at: now,
    });
    if inquiry
        .current_challenge
        .as_ref()
        .is_some_and(|challenge| challenge.status.is_active())
        && inquiry.active_need.is_none()
    {
        inquiry.active_need = Some(id.clone());
    } else if inquiry
        .current_challenge
        .as_ref()
        .is_none_or(|challenge| !challenge.status.is_active())
    {
        inquiry.active_need = None;
    }
    store::save_inquiry(&args.path, &inquiry)?;
    write_mutation_report(
        output,
        args.json,
        NeedMutationReport {
            id,
            status: NeedStatus::Open,
            active_need: inquiry.active_need,
        },
    )
}

/// Makes one open need the sole current focus.
///
/// # Errors
///
/// Returns an error when the need does not exist, is closed, or state cannot be written.
pub fn run_focus(args: &NeedFocusArgs, output: &mut impl Write) -> Result<()> {
    let mut inquiry = store::load_inquiry(&args.path)?;
    if inquiry
        .current_challenge
        .as_ref()
        .is_none_or(|challenge| !challenge.status.is_active())
    {
        return Err(Error::NoActiveChallenge);
    }
    let need = inquiry
        .needs
        .iter()
        .find(|need| need.id == args.id)
        .ok_or_else(|| Error::NeedNotFound(args.id.clone()))?;
    if !need.status.is_open() {
        return Err(not_ready(
            args.id.clone(),
            need.status,
            "only an open need can be focused",
        ));
    }
    inquiry.active_need = Some(args.id.clone());
    store::save_inquiry(&args.path, &inquiry)?;
    write_mutation_report(
        output,
        args.json,
        NeedMutationReport {
            id: args.id.clone(),
            status: NeedStatus::Open,
            active_need: inquiry.active_need,
        },
    )
}

/// Closes one open need while retaining evidence and actual learning.
///
/// # Errors
///
/// Returns an error for invalid transitions, missing closeout evidence, or write failures.
pub fn run_set(args: &NeedSetArgs, output: &mut impl Write) -> Result<()> {
    let mut inquiry = store::load_inquiry(&args.path)?;
    let position = inquiry
        .needs
        .iter()
        .position(|need| need.id == args.id)
        .ok_or_else(|| Error::NeedNotFound(args.id.clone()))?;
    let from = inquiry.needs[position].status;
    if from != NeedStatus::Open || args.status == NeedStatus::Open {
        return Err(Error::InvalidNeedTransition {
            id: args.id.clone(),
            from,
            to: args.status,
        });
    }
    let learning = args
        .learning
        .as_deref()
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .ok_or_else(|| {
            not_ready(
                args.id.clone(),
                args.status,
                "--learning is required so predicted and actual behavior remain distinct",
            )
        })?;
    if args.status == NeedStatus::Resolved && args.evidence.is_empty() {
        return Err(not_ready(
            args.id.clone(),
            args.status,
            "resolved needs require at least one --evidence reference",
        ));
    }
    if args.status == NeedStatus::Resolved
        && !matches!(
            args.evidence_state,
            EvidenceState::SourceBacked
                | EvidenceState::CustomerObserved
                | EvidenceState::ProductTested
        )
    {
        return Err(not_ready(
            args.id.clone(),
            args.status,
            "resolved needs require source-backed, customer-observed, or product-tested evidence",
        ));
    }
    if args.evidence.iter().any(|value| value.trim().is_empty()) {
        return Err(not_ready(
            args.id.clone(),
            args.status,
            "--evidence values cannot be blank",
        ));
    }
    validate_linked_research(args)?;

    let now = Utc::now();
    let need = &mut inquiry.needs[position];
    need.status = args.status;
    need.evidence
        .extend(args.evidence.iter().map(|reference| EvidenceRef {
            reference: reference.trim().to_owned(),
            state: args.evidence_state,
            recorded_at: now,
        }));
    need.learning = Some(learning.to_owned());
    need.updated_at = now;

    if inquiry.active_need.as_ref() == Some(&args.id) {
        inquiry.active_need = None;
    }
    store::save_inquiry(&args.path, &inquiry)?;
    write_mutation_report(
        output,
        args.json,
        NeedMutationReport {
            id: args.id.clone(),
            status: args.status,
            active_need: inquiry.active_need,
        },
    )
}

fn validate_linked_research(args: &NeedSetArgs) -> Result<()> {
    if args.status != NeedStatus::Resolved {
        return Ok(());
    }
    let today = Utc::now().date_naive();
    let research = store::load_research(&args.path)?;
    for reference in &args.evidence {
        let normalized = reference.replace('\\', "/");
        let linked = research.iter().find(|note| {
            normalized == note.front.slug
                || normalized == format!("docs/research/{}.md", note.front.slug)
        });
        if let Some(note) = linked {
            if note.front.is_stale(today) {
                return Err(not_ready(
                    args.id.clone(),
                    args.status,
                    &format!(
                        "research {} is unverified or stale; verify it before resolving the need",
                        note.front.slug
                    ),
                ));
            }
        }
    }
    Ok(())
}

/// Reports one focused need and the least-burdensome safe help action.
///
/// # Errors
///
/// Returns an error when durable state or output is invalid.
pub fn run_orient(args: &OrientArgs, output: &mut impl Write) -> Result<()> {
    let project = read_state(&args.path)?;
    let inquiry = store::load_inquiry(&args.path)?;
    let current_challenge = inquiry.current_challenge.clone();
    let active_challenge = inquiry
        .current_challenge
        .as_ref()
        .filter(|challenge| challenge.status.is_active());
    let active = active_challenge.and_then(|_| {
        inquiry
            .active_need
            .as_ref()
            .and_then(|id| inquiry.needs.iter().find(|need| need.id == *id))
            .filter(|need| need.status.is_open())
    });
    let research = store::load_research(&args.path)?;
    let today = Utc::now().date_naive();
    let linked_research = active.map_or_else(Vec::new, |need| {
        research
            .iter()
            .filter(|note| note.front.needs.contains(&need.id))
            .map(|note| ResearchNoteSummary {
                slug: note.front.slug.clone(),
                verified: note.front.verified.map(|date| date.to_string()),
                stale: note.front.is_stale(today),
            })
            .collect()
    });
    let stale_evidence = linked_research
        .iter()
        .filter(|note| note.stale)
        .map(|note| note.slug.clone())
        .collect();
    let active_need = active.map(|need| OrientNeed {
        id: need.id.clone(),
        question: need.question.clone(),
        kind: need.kind,
        blocks: need.blocks.clone(),
        decision_impact: need.decision_impact.clone(),
        done_when: need.done_when.clone(),
    });
    let help_plan = active.map(|need| {
        help_plan(
            need,
            active_challenge.map(|challenge| challenge.statement.as_str()),
            linked_research,
        )
    });
    let report = OrientReport {
        outcome: active_challenge.map_or_else(
            || project.project.next_action.clone(),
            |challenge| challenge.statement.clone(),
        ),
        current_challenge,
        open_needs: inquiry
            .needs
            .iter()
            .filter(|need| need.status.is_open())
            .count(),
        active_need,
        help_plan,
        stale_evidence,
        next_action: project.project.next_action,
    };

    if args.json {
        writeln!(output, "{}", serde_json::to_string_pretty(&report)?)
            .map_err(io_error("<stdout>"))?;
    } else {
        writeln!(output, "Outcome: {}", report.outcome).map_err(io_error("<stdout>"))?;
        writeln!(
            output,
            "Challenge: {}",
            report.current_challenge.as_ref().map_or_else(
                || "none".to_owned(),
                |challenge| format!("{} ({})", challenge.statement, challenge.status)
            )
        )
        .map_err(io_error("<stdout>"))?;
        if let (Some(need), Some(plan)) = (&report.active_need, &report.help_plan) {
            writeln!(output, "Focus: {} — {}", need.id, need.question)
                .map_err(io_error("<stdout>"))?;
            writeln!(output, "Help: {:?}", plan.mode).map_err(io_error("<stdout>"))?;
            writeln!(output, "Next: {}", plan.next_safe_action).map_err(io_error("<stdout>"))?;
            writeln!(output, "Done when: {}", plan.completion_condition)
                .map_err(io_error("<stdout>"))?;
            if !report.stale_evidence.is_empty() {
                writeln!(
                    output,
                    "Refresh evidence: {}",
                    report.stale_evidence.join(", ")
                )
                .map_err(io_error("<stdout>"))?;
            }
        } else {
            writeln!(output, "Focus: none").map_err(io_error("<stdout>"))?;
            writeln!(output, "Next: {}", report.next_action).map_err(io_error("<stdout>"))?;
        }
    }
    Ok(())
}

fn help_plan(
    need: &KnowledgeNeed,
    current_challenge: Option<&str>,
    linked_research: Vec<ResearchNoteSummary>,
) -> HelpPlan {
    let mode = need.help_mode();
    let research_lane = match need.kind {
        NeedKind::MarketResearch => Some("market"),
        NeedKind::BuilderResearch => Some("builder"),
        _ => None,
    };
    let research_brief = research_lane.map(|lane| make_research_brief(need, lane, linked_research));
    let next_safe_action = match mode {
        HelpMode::AskFounder => format!(
            "Ask one natural founder question that resolves {}: {}",
            need.id, need.question
        ),
        HelpMode::Research => research_brief.as_ref().map_or_else(
            || format!("Research {} in the relevant lane", need.id),
            |brief| brief.first_action.clone(),
        ),
        HelpMode::Recommend => format!(
            "Recommend one route for {} with evidence and trade-offs; founder decides",
            need.id
        ),
        HelpMode::Experiment => format!(
            "Run the smallest reversible experiment that can resolve {}",
            need.id
        ),
        HelpMode::Build => format!(
            "Build the smallest executable artifact that closes {}",
            need.id
        ),
        HelpMode::Review => format!(
            "Show the inspectable artifact and ask for one concrete founder reaction to {}",
            need.id
        ),
        HelpMode::Wait => format!(
            "State the exact external blocker for {} and wait without creating substitute work",
            need.id
        ),
    };
    HelpPlan {
        mode,
        why_now: current_challenge.map_or_else(
            || {
                format!(
                    "{} blocks {}. {}",
                    need.id,
                    need.blocks.join(", "),
                    need.decision_impact
                )
            },
            |challenge| {
                let challenge =
                    challenge.trim_end_matches(|character: char| ".!?".contains(character));
                format!(
                    "{} advances the founder's current challenge: {}. It blocks {}. {}",
                    need.id,
                    challenge,
                    need.blocks.join(", "),
                    need.decision_impact
                )
            },
        ),
        founder_input_required: need.founder_input_required(),
        challenge: current_challenge.map(ToOwned::to_owned),
        research_lane,
        research_brief,
        next_safe_action,
        completion_condition: need.done_when.clone(),
    }
}

fn make_research_brief(
    need: &KnowledgeNeed,
    lane: &'static str,
    linked_notes: Vec<ResearchNoteSummary>,
) -> ResearchBrief {
    let (source_policy, comparison_branches) = if lane == "market" {
        (
            vec![
                "Use recent customer evidence before broad market reports",
                "Use dated primary sources for current market and competitor claims",
                "Keep observed behavior separate from vendor positioning",
            ],
            vec![
                "current customer workaround",
                "credible product alternative",
                "do nothing or defer",
            ],
        )
    } else {
        (
            vec![
                "Inspect repository and runtime contracts first",
                "Use current official provider documentation for capability claims",
                "Run the smallest local probe when documentation cannot answer",
            ],
            vec![
                "existing implementation boundary",
                "simplest compatible option",
                "defer or preserve current behavior",
            ],
        )
    };
    let first_action = linked_notes
        .iter()
        .find(|note| note.stale)
        .map_or_else(
            || {
                linked_notes.first().map_or_else(
                    || {
                        format!(
                            "Create `sfk research new {} --lane {lane} --need {}`",
                            suggested_research_slug(need),
                            need.id
                        )
                    },
                    |note| {
                        format!(
                            "Synthesize verified evidence in docs/research/{}.md against the stop condition",
                            note.slug
                        )
                    },
                )
            },
            |note| {
                format!(
                    "Refresh and verify docs/research/{}.md before using it",
                    note.slug
                )
            },
        );

    ResearchBrief {
        need_id: need.id.clone(),
        question: need.question.clone(),
        lane,
        decision_impact: need.decision_impact.clone(),
        source_policy,
        comparison_branches,
        stop_condition: need.done_when.clone(),
        expected_evidence: vec![
            "source-backed facts with check dates",
            "inference separated from facts",
            "remaining unknowns",
            "decision impact and actual learning",
        ],
        linked_notes,
        first_action,
        delegation_boundary: "Evidence gathering only: no founder contact, product authority, or canonical-state writes. Work directly when delegation is forbidden.",
    }
}

fn suggested_research_slug(need: &KnowledgeNeed) -> String {
    let mut slug = String::new();
    for character in need.question.chars() {
        if character.is_ascii_alphanumeric() {
            if slug.len() >= 48 {
                break;
            }
            slug.push(character.to_ascii_lowercase());
        } else if !slug.is_empty() && !slug.ends_with('-') {
            slug.push('-');
        }
    }
    while slug.ends_with('-') {
        slug.pop();
    }
    if slug.is_empty() {
        format!("need-{}-research", need.id.sequence())
    } else {
        slug
    }
}

fn write_mutation_report(
    output: &mut impl Write,
    json: bool,
    report: NeedMutationReport,
) -> Result<()> {
    if json {
        writeln!(output, "{}", serde_json::to_string_pretty(&report)?)
            .map_err(io_error("<stdout>"))?;
    } else {
        writeln!(output, "Need {}: {:?}", report.id, report.status)
            .map_err(io_error("<stdout>"))?;
        if let Some(active) = report.active_need {
            writeln!(output, "Focus: {active}").map_err(io_error("<stdout>"))?;
        }
    }
    Ok(())
}

fn require_text(field: &str, value: &str) -> Result<()> {
    if value.trim().is_empty() {
        Err(Error::InvalidNeed(format!("--{field} cannot be blank")))
    } else {
        Ok(())
    }
}

fn not_ready(id: NeedId, status: NeedStatus, reason: &str) -> Error {
    Error::NeedNotReady {
        id,
        status,
        reason: reason.to_owned(),
    }
}
