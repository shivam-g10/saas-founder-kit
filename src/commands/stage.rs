use std::io::Write;

use chrono::Utc;
use serde::Serialize;

use crate::cli::StageSetArgs;
use crate::commands::status::read_state;
use crate::error::{Result, io_error};
use crate::fsio;

#[derive(Debug, Serialize)]
struct StageReport {
    stage: String,
    next_action: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    warning: Option<String>,
}

/// Sets the current stage and next action atomically.
///
/// Stage order is a guide (decision 0012): every move is allowed, but a
/// forward jump that skips a stage warns.
///
/// # Errors
///
/// Returns an error when the project is uninitialized or the write fails.
pub fn run_set(args: &StageSetArgs, output: &mut impl Write) -> Result<()> {
    let mut state = read_state(&args.path)?;
    let from = state.project.stage;

    let warning = if args.stage == from {
        Some(format!("stage is already {from}"))
    } else if args.stage.order() > from.order() + 1 {
        Some(format!(
            "jumping forward from {from} to {}; stages between were skipped",
            args.stage
        ))
    } else {
        None
    };
    if let Some(message) = &warning {
        eprintln!("warning: {message}");
    }

    state.project.stage = args.stage;
    state.project.next_action.clone_from(&args.next_action);
    state.project.updated_at = Utc::now();

    let state_path = args.path.join(".saas-founder-kit/state.yaml");
    fsio::write_atomic(&state_path, &serde_saphyr::to_string(&state)?)?;

    let report = StageReport {
        stage: args.stage.to_string(),
        next_action: args.next_action.clone(),
        warning,
    };
    if args.json {
        writeln!(output, "{}", serde_json::to_string_pretty(&report)?)
            .map_err(io_error("<stdout>"))?;
    } else {
        writeln!(output, "Stage: {}", report.stage).map_err(io_error("<stdout>"))?;
        writeln!(output, "Next: {}", report.next_action).map_err(io_error("<stdout>"))?;
    }
    Ok(())
}
