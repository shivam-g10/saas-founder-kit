use std::path::PathBuf;

use clap::{Args, Parser, Subcommand, ValueEnum};

#[derive(Debug, Parser)]
#[command(name = "sfk", version, about)]
pub struct Cli {
    #[command(subcommand)]
    pub command: Command,
}

#[derive(Debug, Subcommand)]
pub enum Command {
    /// Inspect the local machine before generating automation.
    Doctor(DoctorArgs),
    /// Add the founder-kit planning structure to a project.
    Init(InitArgs),
    /// Show the current project stage and durable work counts.
    Status(StatusArgs),
    /// Check that the project state and required documents are valid.
    Validate(ValidateArgs),
}

#[derive(Debug, Args)]
pub struct DoctorArgs {
    /// Print machine-readable JSON.
    #[arg(long)]
    pub json: bool,
}

#[derive(Clone, Copy, Debug, ValueEnum)]
pub enum AgentChoice {
    Claude,
    Codex,
    Both,
}

#[derive(Debug, Args)]
pub struct InitArgs {
    /// Project directory. Created when missing.
    #[arg(default_value = ".")]
    pub path: PathBuf,
    /// Founder-facing project name. Defaults to the directory name.
    #[arg(long)]
    pub name: Option<String>,
    /// Coding agents that should discover the project guidance.
    #[arg(long, value_enum, default_value = "both")]
    pub agent: AgentChoice,
}

#[derive(Debug, Args)]
pub struct StatusArgs {
    #[arg(default_value = ".")]
    pub path: PathBuf,
    #[arg(long)]
    pub json: bool,
}

#[derive(Debug, Args)]
pub struct ValidateArgs {
    #[arg(default_value = ".")]
    pub path: PathBuf,
    #[arg(long)]
    pub json: bool,
}
