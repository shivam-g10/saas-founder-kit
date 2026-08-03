use std::fs;
use std::io::Write;
use std::path::Path;

use serde::Serialize;

use crate::cli::StatusArgs;
use crate::domain::inquiry::CurrentChallenge;
use crate::domain::project::ProjectState;
use crate::domain::research::ResearchLane;
use crate::error::{Error, Result, io_error};

#[derive(Debug, Serialize)]
struct StatusReport {
    name: String,
    stage: String,
    next_action: String,
    decisions: usize,
    market_research_notes: usize,
    builder_research_notes: usize,
    current_challenge: Option<CurrentChallenge>,
    open_needs: usize,
    active_need: Option<String>,
    last_oriented_at: Option<String>,
}

/// Reports the current project state and durable-document counts.
///
/// # Errors
///
/// Returns an error when the project is uninitialized, state is invalid, or output fails.
pub fn run(args: &StatusArgs, output: &mut impl Write) -> Result<()> {
    let state = read_state(&args.path)?;
    let research = crate::store::load_research(&args.path)?;
    let inquiry = crate::store::load_inquiry(&args.path)?;
    let active_challenge = inquiry
        .current_challenge
        .as_ref()
        .is_some_and(|challenge| challenge.status.is_active());
    let lane_count = |lane: ResearchLane| {
        research
            .iter()
            .filter(|note| note.front.lane == lane)
            .count()
    };
    let report = StatusReport {
        name: state.project.name,
        stage: state.project.stage.to_string(),
        next_action: state.project.next_action,
        decisions: crate::store::load_decisions(&args.path)?.len(),
        market_research_notes: lane_count(ResearchLane::Market),
        builder_research_notes: lane_count(ResearchLane::Builder),
        current_challenge: inquiry.current_challenge.clone(),
        open_needs: inquiry
            .needs
            .iter()
            .filter(|need| need.status.is_open())
            .count(),
        active_need: active_challenge
            .then_some(inquiry.active_need)
            .flatten()
            .map(|id| id.to_string()),
        last_oriented_at: last_orientation(&args.path),
    };

    if args.json {
        writeln!(output, "{}", serde_json::to_string_pretty(&report)?)
            .map_err(io_error("<stdout>"))?;
    } else {
        writeln!(output, "{}", report.name).map_err(io_error("<stdout>"))?;
        writeln!(output, "Stage: {}", report.stage).map_err(io_error("<stdout>"))?;
        writeln!(output, "Next: {}", report.next_action).map_err(io_error("<stdout>"))?;
        writeln!(
            output,
            "Challenge: {}",
            report.current_challenge.as_ref().map_or_else(
                || "none".to_owned(),
                |challenge| format!("{} ({})", challenge.statement, challenge.status)
            )
        )
        .map_err(io_error("<stdout>"))?;
        writeln!(
            output,
            "Docs: {} decisions, {} market notes, {} builder notes",
            report.decisions, report.market_research_notes, report.builder_research_notes
        )
        .map_err(io_error("<stdout>"))?;
        writeln!(
            output,
            "Needs: {} open{}",
            report.open_needs,
            report
                .active_need
                .as_ref()
                .map_or_else(String::new, |id| format!(", focus {id}"))
        )
        .map_err(io_error("<stdout>"))?;
        writeln!(
            output,
            "Orientation: {}",
            report.last_oriented_at.as_deref().unwrap_or("never run")
        )
        .map_err(io_error("<stdout>"))?;
    }
    Ok(())
}

fn last_orientation(root: &Path) -> Option<String> {
    let path = root.join(".saas-founder-kit/journal.jsonl");
    let content = fs::read_to_string(path).ok()?;
    content.lines().rev().find_map(|line| {
        let entry: serde_json::Value = serde_json::from_str(line).ok()?;
        (entry.get("command")?.as_str()? == "orient" && entry.get("exit")?.as_u64()? == 0)
            .then(|| entry.get("ts")?.as_str().map(ToOwned::to_owned))
            .flatten()
    })
}

/// Reads and parses the versioned project state.
///
/// # Errors
///
/// Returns an error when state is absent, unreadable, or invalid.
pub fn read_state(root: &Path) -> Result<ProjectState> {
    let path = root.join(".saas-founder-kit/state.yaml");
    if !path.exists() {
        return Err(Error::NotInitialized(root.to_path_buf()));
    }
    let content = fs::read_to_string(&path).map_err(io_error(&path))?;
    serde_saphyr::from_str(&content).map_err(|source| Error::InvalidState {
        path,
        source: Box::new(source),
    })
}
