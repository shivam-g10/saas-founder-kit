use std::io::Write;

use chrono::Utc;
use serde::Serialize;

use crate::cli::{ChallengeCloseArgs, ChallengeStartArgs};
use crate::domain::inquiry::{ChallengeStatus, CurrentChallenge, NeedId};
use crate::error::{Error, Result, io_error};
use crate::store;

#[derive(Debug, Serialize)]
struct ChallengeReport {
    challenge: String,
    status: ChallengeStatus,
    #[serde(skip_serializing_if = "Option::is_none")]
    outcome: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    active_need: Option<NeedId>,
}

/// Sets the founder-chosen challenge and clears focus from any earlier challenge.
///
/// # Errors
///
/// Returns an error when the challenge is blank or inquiry state cannot be written.
pub fn run_start(args: &ChallengeStartArgs, output: &mut impl Write) -> Result<()> {
    let statement = args.statement.trim();
    if statement.is_empty() {
        return Err(Error::InvalidChallenge(
            "--statement cannot be blank".to_owned(),
        ));
    }

    let mut inquiry = store::load_inquiry(&args.path)?;
    if let Some(active) = inquiry
        .current_challenge
        .as_ref()
        .filter(|challenge| challenge.status.is_active())
    {
        return Err(Error::ChallengeAlreadyActive(active.statement.clone()));
    }
    inquiry.current_challenge = Some(CurrentChallenge {
        statement: statement.to_owned(),
        status: ChallengeStatus::Active,
        outcome: None,
        started_at: Utc::now(),
        closed_at: None,
    });
    inquiry.active_need = None;
    store::save_inquiry(&args.path, &inquiry)?;
    write_report(
        output,
        args.json,
        ChallengeReport {
            challenge: statement.to_owned(),
            status: ChallengeStatus::Active,
            outcome: None,
            active_need: None,
        },
    )
}

/// Closes the founder-chosen challenge and clears its focused need.
///
/// # Errors
///
/// Returns an error when no challenge is active or inquiry state cannot be written.
pub fn run_close(args: &ChallengeCloseArgs, output: &mut impl Write) -> Result<()> {
    let status = ChallengeStatus::from(args.status);
    let outcome = args.outcome.trim();
    if outcome.is_empty() {
        return Err(Error::InvalidChallenge(
            "--outcome cannot be blank".to_owned(),
        ));
    }

    let mut inquiry = store::load_inquiry(&args.path)?;
    let challenge = inquiry
        .current_challenge
        .as_mut()
        .filter(|challenge| challenge.status.is_active())
        .ok_or(Error::NoActiveChallenge)?;
    challenge.status = status;
    challenge.outcome = Some(outcome.to_owned());
    challenge.closed_at = Some(Utc::now());
    let statement = challenge.statement.clone();
    inquiry.active_need = None;
    store::save_inquiry(&args.path, &inquiry)?;
    write_report(
        output,
        args.json,
        ChallengeReport {
            challenge: statement,
            status,
            outcome: Some(outcome.to_owned()),
            active_need: None,
        },
    )
}

fn write_report(output: &mut impl Write, json: bool, report: ChallengeReport) -> Result<()> {
    if json {
        writeln!(output, "{}", serde_json::to_string_pretty(&report)?)
            .map_err(io_error("<stdout>"))?;
    } else {
        writeln!(
            output,
            "Challenge: {} ({})",
            report.challenge, report.status
        )
        .map_err(io_error("<stdout>"))?;
        if let Some(outcome) = report.outcome {
            writeln!(output, "Outcome: {outcome}").map_err(io_error("<stdout>"))?;
        }
    }
    Ok(())
}
