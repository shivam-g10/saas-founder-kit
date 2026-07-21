pub mod cli;
pub mod commands;
pub mod domain;
pub mod error;
pub mod templates;

use std::io::Write;

use cli::{Cli, Command};
use error::Result;

/// Runs one parsed CLI command and writes its user-facing output.
///
/// # Errors
///
/// Returns an error when state, filesystem, validation, or output operations fail.
pub fn run(cli: Cli, output: &mut impl Write) -> Result<()> {
    match cli.command {
        Command::Doctor(args) => commands::doctor::run(&args, output),
        Command::Init(args) => commands::init::run(&args, output),
        Command::Status(args) => commands::status::run(&args, output),
        Command::Validate(args) => commands::validate::run(&args, output),
    }
}
