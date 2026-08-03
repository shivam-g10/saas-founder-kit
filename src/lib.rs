pub mod cli;
pub mod commands;
pub mod domain;
pub mod error;
pub mod fsio;
pub mod index;
pub mod journal;
pub mod store;
pub mod templates;

use std::io::Write;

use cli::{
    ChallengeCommand, Cli, Command, DecisionCommand, NeedCommand, ResearchCommand, StageCommand,
};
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
        Command::Orient(args) => commands::inquiry::run_orient(&args, output),
        Command::Challenge(ChallengeCommand::Start(args)) => {
            commands::challenge::run_start(&args, output)
        }
        Command::Challenge(ChallengeCommand::Close(args)) => {
            commands::challenge::run_close(&args, output)
        }
        Command::Validate(args) => commands::validate::run(&args, output),
        Command::Decision(DecisionCommand::New(args)) => commands::decision::run_new(&args, output),
        Command::Decision(DecisionCommand::Set(args)) => commands::decision::run_set(&args, output),
        Command::Stage(StageCommand::Set(args)) => commands::stage::run_set(&args, output),
        Command::Research(ResearchCommand::New(args)) => commands::research::run_new(&args, output),
        Command::Research(ResearchCommand::Verify(args)) => {
            commands::research::run_verify(&args, output)
        }
        Command::Need(NeedCommand::New(args)) => commands::inquiry::run_new(&args, output),
        Command::Need(NeedCommand::Focus(args)) => commands::inquiry::run_focus(&args, output),
        Command::Need(NeedCommand::Set(args)) => commands::inquiry::run_set(&args, output),
        Command::Methods(args) => commands::methods::run(&args, output),
    }
}
