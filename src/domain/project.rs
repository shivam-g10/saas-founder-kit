use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize, Serialize)]
pub struct ProjectState {
    pub schema_version: u8,
    /// Version of the generated kit structures; 1 predates recorded versions.
    #[serde(default = "first_template_version")]
    pub template_version: u8,
    pub project: Project,
    pub agents: Vec<String>,
}

fn first_template_version() -> u8 {
    1
}

#[derive(Debug, Deserialize, Serialize)]
pub struct Project {
    pub name: String,
    pub stage: Stage,
    pub next_action: String,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Clone, Copy, Debug, Deserialize, Eq, PartialEq, Serialize, clap::ValueEnum)]
#[serde(rename_all = "kebab-case")]
pub enum Stage {
    Idea,
    Discovery,
    ProofOfConcept,
    Mvp,
    Release,
}

impl Stage {
    /// Position in the guide order. Order is a guide, not a state machine.
    #[must_use]
    pub fn order(self) -> u8 {
        match self {
            Self::Idea => 0,
            Self::Discovery => 1,
            Self::ProofOfConcept => 2,
            Self::Mvp => 3,
            Self::Release => 4,
        }
    }
}

impl std::fmt::Display for Stage {
    fn fmt(&self, formatter: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        let value = match self {
            Self::Idea => "idea",
            Self::Discovery => "discovery",
            Self::ProofOfConcept => "proof-of-concept",
            Self::Mvp => "mvp",
            Self::Release => "release",
        };
        formatter.write_str(value)
    }
}
