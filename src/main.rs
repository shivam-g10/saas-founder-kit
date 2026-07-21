use std::io;
use std::process::ExitCode;

use clap::Parser;
use saas_founder_kit::cli::Cli;

fn main() -> ExitCode {
    let cli = Cli::parse();
    let mut output = io::stdout().lock();

    match saas_founder_kit::run(cli, &mut output) {
        Ok(()) => ExitCode::SUCCESS,
        Err(error) => {
            eprintln!("error: {error}");
            ExitCode::FAILURE
        }
    }
}
