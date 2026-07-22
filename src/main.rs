use std::io;
use std::process::ExitCode;

use chrono::Utc;
use clap::Parser;
use saas_founder_kit::cli::Cli;
use saas_founder_kit::journal;

fn main() -> ExitCode {
    let cli = Cli::parse();
    let command = cli.command.name();
    let root = cli.command.project_path();
    let mut output = io::stdout().lock();

    let result = saas_founder_kit::run(cli, &mut output);
    let (exit, error) = match &result {
        Ok(()) => (0, None),
        Err(error) => (1, Some(error.kind())),
    };
    journal::append(
        &root,
        &journal::Entry {
            ts: Utc::now(),
            command,
            exit,
            error,
        },
    );

    match result {
        Ok(()) => ExitCode::SUCCESS,
        Err(error) => {
            eprintln!("error: {error}");
            ExitCode::FAILURE
        }
    }
}
