use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize, Serialize)]
pub struct ProjectState {
    pub schema_version: u8,
    pub project: Project,
    pub agents: Vec<String>,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct Project {
    pub name: String,
    pub stage: Stage,
    pub next_action: String,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Deserialize, Serialize)]
#[serde(rename_all = "kebab-case")]
pub enum Stage {
    Idea,
    Discovery,
    ProofOfConcept,
    Mvp,
    Release,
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
