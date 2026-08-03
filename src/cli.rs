use std::path::PathBuf;

use clap::{Args, Parser, Subcommand, ValueEnum};

use crate::domain::decision::DecisionId;
use crate::domain::inquiry::{ChallengeStatus, EvidenceState, NeedId, NeedKind, NeedStatus};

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
    /// Choose the next help action from the active knowledge need.
    Orient(OrientArgs),
    /// Manage the founder's current conversation challenge.
    #[command(subcommand)]
    Challenge(ChallengeCommand),
    /// Check that the project state and required documents are valid.
    Validate(ValidateArgs),
    /// Manage durable decision records.
    #[command(subcommand)]
    Decision(DecisionCommand),
    /// Manage the project stage and next action.
    #[command(subcommand)]
    Stage(StageCommand),
    /// Manage research notes and their freshness.
    #[command(subcommand)]
    Research(ResearchCommand),
    /// Manage material unknowns and the agent's current focus.
    #[command(subcommand)]
    Need(NeedCommand),
    /// Show the problem-solving method map, or one method's teaching.
    Methods(MethodsArgs),
}

impl Command {
    /// Stable command name for journal entries.
    #[must_use]
    pub fn name(&self) -> &'static str {
        match self {
            Self::Doctor(_) => "doctor",
            Self::Init(_) => "init",
            Self::Status(_) => "status",
            Self::Orient(_) => "orient",
            Self::Challenge(ChallengeCommand::Start(_)) => "challenge start",
            Self::Challenge(ChallengeCommand::Close(_)) => "challenge close",
            Self::Validate(_) => "validate",
            Self::Decision(DecisionCommand::New(_)) => "decision new",
            Self::Decision(DecisionCommand::Set(_)) => "decision set",
            Self::Stage(StageCommand::Set(_)) => "stage set",
            Self::Research(ResearchCommand::New(_)) => "research new",
            Self::Research(ResearchCommand::Verify(_)) => "research verify",
            Self::Need(NeedCommand::New(_)) => "need new",
            Self::Need(NeedCommand::Focus(_)) => "need focus",
            Self::Need(NeedCommand::Set(_)) => "need set",
            Self::Methods(_) => "methods",
        }
    }

    /// Project directory this command operates on, for journaling.
    #[must_use]
    pub fn project_path(&self) -> PathBuf {
        match self {
            Self::Doctor(_) => PathBuf::from("."),
            Self::Init(args) => args.path.clone(),
            Self::Status(args) => args.path.clone(),
            Self::Orient(args) => args.path.clone(),
            Self::Challenge(ChallengeCommand::Start(args)) => args.path.clone(),
            Self::Challenge(ChallengeCommand::Close(args)) => args.path.clone(),
            Self::Validate(args) => args.path.clone(),
            Self::Decision(DecisionCommand::New(args)) => args.path.clone(),
            Self::Decision(DecisionCommand::Set(args)) => args.path.clone(),
            Self::Stage(StageCommand::Set(args)) => args.path.clone(),
            Self::Research(ResearchCommand::New(args)) => args.path.clone(),
            Self::Research(ResearchCommand::Verify(args)) => args.path.clone(),
            Self::Need(NeedCommand::New(args)) => args.path.clone(),
            Self::Need(NeedCommand::Focus(args)) => args.path.clone(),
            Self::Need(NeedCommand::Set(args)) => args.path.clone(),
            Self::Methods(args) => args.path.clone(),
        }
    }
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
pub struct OrientArgs {
    #[arg(default_value = ".")]
    pub path: PathBuf,
    #[arg(long)]
    pub json: bool,
}

#[derive(Debug, Subcommand)]
pub enum ChallengeCommand {
    /// Set the challenge chosen by the founder for the current conversation.
    Start(ChallengeStartArgs),
    /// Close the current challenge and clear its focused need.
    Close(ChallengeCloseArgs),
}

#[derive(Debug, Args)]
pub struct ChallengeStartArgs {
    /// The challenge the founder wants help with now.
    #[arg(long)]
    pub statement: String,
    #[arg(default_value = ".")]
    pub path: PathBuf,
    #[arg(long)]
    pub json: bool,
}

#[derive(Debug, Args)]
pub struct ChallengeCloseArgs {
    /// How this conversation ended.
    #[arg(value_enum)]
    pub status: ChallengeCloseStatus,
    /// Short result retained for the next conversation.
    #[arg(long)]
    pub outcome: String,
    #[arg(default_value = ".")]
    pub path: PathBuf,
    #[arg(long)]
    pub json: bool,
}

#[derive(Clone, Copy, Debug, ValueEnum)]
pub enum ChallengeCloseStatus {
    Completed,
    Paused,
}

impl From<ChallengeCloseStatus> for ChallengeStatus {
    fn from(status: ChallengeCloseStatus) -> Self {
        match status {
            ChallengeCloseStatus::Completed => Self::Completed,
            ChallengeCloseStatus::Paused => Self::Paused,
        }
    }
}

#[derive(Debug, Args)]
pub struct ValidateArgs {
    #[arg(default_value = ".")]
    pub path: PathBuf,
    #[arg(long)]
    pub json: bool,
}

#[derive(Debug, Subcommand)]
pub enum DecisionCommand {
    /// Create a decision record with the next free ID.
    New(DecisionNewArgs),
    /// Change a decision's status under the transition invariants.
    Set(DecisionSetArgs),
}

#[derive(Clone, Copy, Debug, ValueEnum)]
pub enum NewDecisionStatus {
    Open,
    Preliminary,
}

#[derive(Debug, Args)]
pub struct DecisionNewArgs {
    /// Decision title, used for the heading and the generated filename.
    #[arg(long)]
    pub title: String,
    /// Initial status. Committing happens later via `decision set`.
    #[arg(long, value_enum, default_value = "open")]
    pub status: NewDecisionStatus,
    /// Research note slugs this decision depends on. Repeatable.
    #[arg(long = "research")]
    pub research: Vec<String>,
    #[arg(default_value = ".")]
    pub path: PathBuf,
    #[arg(long)]
    pub json: bool,
}

#[derive(Clone, Copy, Debug, ValueEnum)]
pub enum StatusChoice {
    Open,
    Preliminary,
    Committed,
    Superseded,
}

#[derive(Debug, Args)]
pub struct DecisionSetArgs {
    /// Decision ID, for example 0007.
    pub id: DecisionId,
    /// Target status.
    #[arg(value_enum)]
    pub status: StatusChoice,
    /// Replacement decision ID; required when superseding.
    #[arg(long)]
    pub replaced_by: Option<DecisionId>,
    #[arg(default_value = ".")]
    pub path: PathBuf,
    #[arg(long)]
    pub json: bool,
}

#[derive(Debug, Subcommand)]
pub enum StageCommand {
    /// Set the current stage and the one next action.
    Set(StageSetArgs),
}

#[derive(Debug, Args)]
pub struct StageSetArgs {
    /// Target stage.
    #[arg(value_enum)]
    pub stage: crate::domain::project::Stage,
    /// The single next action for a fresh agent.
    #[arg(long)]
    pub next_action: String,
    #[arg(default_value = ".")]
    pub path: PathBuf,
    #[arg(long)]
    pub json: bool,
}

#[derive(Debug, Subcommand)]
pub enum ResearchCommand {
    /// Create an unverified research note scaffold.
    New(ResearchNewArgs),
    /// Verify a completed research note and stamp today's date.
    Verify(ResearchVerifyArgs),
}

#[derive(Clone, Copy, Debug, ValueEnum)]
pub enum LaneChoice {
    Market,
    Builder,
}

#[derive(Debug, Args)]
pub struct ResearchNewArgs {
    /// Note slug, for example payments. Becomes docs/research/<slug>.md.
    pub slug: String,
    /// Research lane.
    #[arg(long, value_enum)]
    pub lane: LaneChoice,
    /// Human title. Defaults to the slug in title case.
    #[arg(long)]
    pub title: Option<String>,
    /// One-line purpose shown in the research index.
    #[arg(long)]
    pub purpose: Option<String>,
    /// Freshness window in days.
    #[arg(long, default_value_t = crate::domain::research::DEFAULT_EXPIRES_DAYS)]
    pub expires_days: u16,
    /// Knowledge need this research answers. Repeatable.
    #[arg(long = "need")]
    pub needs: Vec<NeedId>,
    #[arg(default_value = ".")]
    pub path: PathBuf,
    #[arg(long)]
    pub json: bool,
}

#[derive(Debug, Subcommand)]
pub enum NeedCommand {
    /// Record one material unknown and make it active when no focus exists.
    New(NeedNewArgs),
    /// Select one open need as the sole active focus.
    Focus(NeedFocusArgs),
    /// Resolve, defer, or invalidate an open need with retained learning.
    Set(NeedSetArgs),
}

#[derive(Debug, Args)]
pub struct NeedNewArgs {
    /// The question whose answer changes the route.
    #[arg(long)]
    pub question: String,
    /// What kind of knowledge or proof is missing.
    #[arg(long, value_enum)]
    pub kind: NeedKind,
    /// Outcome blocked by this need. Repeatable.
    #[arg(long = "blocks", required = true)]
    pub blocks: Vec<String>,
    /// How the answer changes a product or delivery decision.
    #[arg(long)]
    pub impact: String,
    /// Observable condition that closes the need.
    #[arg(long)]
    pub done_when: String,
    #[arg(default_value = ".")]
    pub path: PathBuf,
    #[arg(long)]
    pub json: bool,
}

#[derive(Debug, Args)]
pub struct NeedFocusArgs {
    pub id: NeedId,
    #[arg(default_value = ".")]
    pub path: PathBuf,
    #[arg(long)]
    pub json: bool,
}

#[derive(Debug, Args)]
pub struct NeedSetArgs {
    pub id: NeedId,
    /// Terminal status. Reopening requires a new need so history stays explicit.
    #[arg(value_enum)]
    pub status: NeedStatus,
    /// Evidence path, research slug, URL, or retained artifact. Repeatable.
    #[arg(long = "evidence")]
    pub evidence: Vec<String>,
    /// Strength of the supplied evidence references.
    #[arg(long, value_enum, default_value = "source-backed")]
    pub evidence_state: EvidenceState,
    /// What changed versus the original expectation.
    #[arg(long)]
    pub learning: Option<String>,
    #[arg(default_value = ".")]
    pub path: PathBuf,
    #[arg(long)]
    pub json: bool,
}

#[derive(Debug, Args)]
pub struct MethodsArgs {
    /// Method key to show in full. Prints the when-to-use-what map when omitted.
    pub key: Option<String>,
    /// Project directory. A flag here because the key is the positional.
    #[arg(long, default_value = ".")]
    pub path: PathBuf,
    #[arg(long)]
    pub json: bool,
}

#[derive(Debug, Args)]
pub struct ResearchVerifyArgs {
    /// Slug of the note to stamp.
    pub slug: String,
    /// New freshness window in days. Keeps the current window when omitted.
    #[arg(long)]
    pub expires_days: Option<u16>,
    #[arg(default_value = ".")]
    pub path: PathBuf,
    #[arg(long)]
    pub json: bool,
}
