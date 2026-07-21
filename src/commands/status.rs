use std::fs;
use std::io::Write;
use std::path::Path;

use serde::Serialize;

use crate::cli::StatusArgs;
use crate::domain::project::ProjectState;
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
    let report = StatusReport {
        name: state.project.name,
        stage: state.project.stage.to_string(),
        next_action: state.project.next_action,
        decisions: count_notes(&args.path.join("docs/decisions")),
        market_research_notes: count_research_notes(&args.path, "market", "- Lane: Market"),
        builder_research_notes: count_research_notes(&args.path, "builder", "- Lane: Builder"),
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
    serde_yaml::from_str(&content).map_err(|source| Error::InvalidState { path, source })
}

fn count_notes(directory: &Path) -> usize {
    fs::read_dir(directory)
        .into_iter()
        .flatten()
        .filter_map(std::result::Result::ok)
        .filter(|entry| entry.path().extension().is_some_and(|value| value == "md"))
        .filter(|entry| entry.file_name() != "README.md")
        .count()
}

fn count_research_notes(root: &Path, lane_directory: &str, lane_marker: &str) -> usize {
    let research = root.join("docs/research");
    let nested = count_notes(&research.join(lane_directory));
    let tagged = fs::read_dir(research)
        .into_iter()
        .flatten()
        .filter_map(std::result::Result::ok)
        .filter(|entry| entry.path().extension().is_some_and(|value| value == "md"))
        .filter(|entry| entry.file_name() != "README.md")
        .filter_map(|entry| fs::read_to_string(entry.path()).ok())
        .filter(|content| content.lines().any(|line| line == lane_marker))
        .count();
    nested + tagged
}
