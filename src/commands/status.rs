use std::fs;
use std::io::Write;
use std::path::Path;

use serde::Serialize;

use crate::cli::StatusArgs;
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
}

/// Reports the current project state and durable-document counts.
///
/// # Errors
///
/// Returns an error when the project is uninitialized, state is invalid, or output fails.
pub fn run(args: &StatusArgs, output: &mut impl Write) -> Result<()> {
    let state = read_state(&args.path)?;
    let research = crate::store::load_research(&args.path)?;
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
            "Docs: {} decisions, {} market notes, {} builder notes",
            report.decisions, report.market_research_notes, report.builder_research_notes
        )
        .map_err(io_error("<stdout>"))?;
    }
    Ok(())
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
