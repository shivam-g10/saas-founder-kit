use std::env;
use std::io::Write;
use std::process::Command;

use serde::Serialize;

use crate::cli::DoctorArgs;
use crate::error::{Result, io_error};

#[derive(Debug, Serialize)]
struct DoctorReport {
    operating_system: &'static str,
    architecture: &'static str,
    shell: String,
    tools: Vec<ToolStatus>,
}

#[derive(Debug, Serialize)]
struct ToolStatus {
    name: &'static str,
    available: bool,
    version: Option<String>,
}

/// Inspects the local environment.
///
/// # Errors
///
/// Returns an error when report serialization or output fails.
pub fn run(args: &DoctorArgs, output: &mut impl Write) -> Result<()> {
    let report = inspect();

    if args.json {
        writeln!(output, "{}", serde_json::to_string_pretty(&report)?)
            .map_err(io_error("<stdout>"))?;
        return Ok(());
    }

    writeln!(
        output,
        "System: {} {}\nShell: {}",
        report.operating_system, report.architecture, report.shell
    )
    .map_err(io_error("<stdout>"))?;
    for tool in report.tools {
        let status = tool.version.unwrap_or_else(|| {
            if tool.available {
                "available".to_owned()
            } else {
                "missing".to_owned()
            }
        });
        writeln!(output, "- {}: {status}", tool.name).map_err(io_error("<stdout>"))?;
    }
    Ok(())
}

fn inspect() -> DoctorReport {
    const TOOLS: &[&str] = &[
        "git", "cargo", "rustc", "docker", "node", "npm", "pnpm", "claude", "codex",
    ];

    DoctorReport {
        operating_system: env::consts::OS,
        architecture: env::consts::ARCH,
        shell: detect_shell(),
        tools: TOOLS.iter().map(|tool| inspect_tool(tool)).collect(),
    }
}

fn detect_shell() -> String {
    env::var("ComSpec")
        .or_else(|_| env::var("SHELL"))
        .unwrap_or_else(|_| "unknown".to_owned())
}

fn inspect_tool(name: &'static str) -> ToolStatus {
    let result = Command::new(name).arg("--version").output();
    match result {
        Ok(result) => {
            let text = if result.stdout.is_empty() {
                String::from_utf8_lossy(&result.stderr)
            } else {
                String::from_utf8_lossy(&result.stdout)
            };
            ToolStatus {
                name,
                available: result.status.success(),
                version: result
                    .status
                    .success()
                    .then(|| text.lines().next().unwrap_or_default().trim().to_owned()),
            }
        }
        Err(_) => ToolStatus {
            name,
            available: false,
            version: None,
        },
    }
}
