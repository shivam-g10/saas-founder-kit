use std::io::Write;
use std::path::Path;

use serde::Serialize;

use crate::cli::ValidateArgs;
use crate::commands::status::read_state;
use crate::error::{Result, io_error};

#[derive(Debug, Serialize)]
struct ValidationReport {
    valid: bool,
    checks: Vec<ValidationCheck>,
}

#[derive(Debug, Serialize)]
struct ValidationCheck {
    name: &'static str,
    passed: bool,
    detail: String,
}

/// Validates the state schema and required durable project documents.
///
/// # Errors
///
/// Returns an error when state or output operations fail, or any validation check fails.
pub fn run(args: &ValidateArgs, output: &mut impl Write) -> Result<()> {
    let state = read_state(&args.path)?;
    let mut checks = vec![ValidationCheck {
        name: "schema-version",
        passed: state.schema_version == 1,
        detail: format!("expected 1, found {}", state.schema_version),
    }];

    for (name, relative_path) in [
        ("agent-guidance", "AGENTS.md"),
        ("alignment", "docs/product/alignment.md"),
        ("requirements", "docs/product/requirements.md"),
        ("workflow", "docs/product/workflow.md"),
        ("decisions", "docs/decisions/README.md"),
        ("research", "docs/research/README.md"),
        ("architecture", "docs/architecture/README.md"),
        ("evals", "docs/evals/README.md"),
    ] {
        checks.push(file_check(&args.path, name, relative_path));
    }

    let report = ValidationReport {
        valid: checks.iter().all(|check| check.passed),
        checks,
    };

    if args.json {
        writeln!(output, "{}", serde_json::to_string_pretty(&report)?)
            .map_err(io_error("<stdout>"))?;
    } else {
        for check in &report.checks {
            let marker = if check.passed { "PASS" } else { "FAIL" };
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

fn file_check(root: &Path, name: &'static str, relative_path: &str) -> ValidationCheck {
    let path = root.join(relative_path);
    ValidationCheck {
        name,
        passed: path.is_file(),
        detail: relative_path.to_owned(),
    }
}
