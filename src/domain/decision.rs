use std::fmt;
use std::str::FromStr;

use chrono::NaiveDate;
use serde::{Deserialize, Serialize};

/// Four-digit decision identifier, rendered as `0001` in filenames and YAML.
#[derive(Clone, Copy, Debug, Eq, Hash, Ord, PartialEq, PartialOrd)]
pub struct DecisionId(pub u32);

impl fmt::Display for DecisionId {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(formatter, "{:04}", self.0)
    }
}

impl FromStr for DecisionId {
    type Err = std::num::ParseIntError;

    fn from_str(value: &str) -> Result<Self, Self::Err> {
        value.parse::<u32>().map(Self)
    }
}

impl Serialize for DecisionId {
    fn serialize<S: serde::Serializer>(&self, serializer: S) -> Result<S::Ok, S::Error> {
        serializer.serialize_str(&self.to_string())
    }
}

impl<'de> Deserialize<'de> for DecisionId {
    fn deserialize<D: serde::Deserializer<'de>>(deserializer: D) -> Result<Self, D::Error> {
        let raw = String::deserialize(deserializer)?;
        raw.parse().map_err(serde::de::Error::custom)
    }
}

#[derive(Clone, Copy, Debug, Deserialize, Eq, PartialEq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum DecisionStatus {
    Open,
    Preliminary,
    Committed,
    Superseded,
}

impl fmt::Display for DecisionStatus {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        let value = match self {
            Self::Open => "open",
            Self::Preliminary => "preliminary",
            Self::Committed => "committed",
            Self::Superseded => "superseded",
        };
        formatter.write_str(value)
    }
}

/// Outcome of a requested status transition under decision 0012:
/// only explicit invariants are enforced; everything else is recorded.
#[derive(Debug, Eq, PartialEq)]
pub enum Transition {
    Allowed,
    AllowedWithWarning(String),
    Rejected(String),
}

impl DecisionStatus {
    #[must_use]
    pub fn transition(self, to: Self) -> Transition {
        match (self, to) {
            (Self::Superseded, _) => {
                Transition::Rejected("superseded is terminal; create a new decision".to_owned())
            }
            (Self::Committed, Self::Superseded) => Transition::Allowed,
            (Self::Committed, _) => Transition::Rejected(
                "a committed decision may only be superseded; supersede it with a replacement"
                    .to_owned(),
            ),
            (from, to) if from == to => {
                Transition::AllowedWithWarning(format!("decision is already {to}"))
            }
            _ => Transition::Allowed,
        }
    }
}

/// CLI-owned structured fields of a decision document (decision 0011).
#[derive(Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct DecisionFrontmatter {
    pub id: DecisionId,
    pub title: String,
    pub status: DecisionStatus,
    pub date: NaiveDate,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub superseded_by: Option<DecisionId>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub supersedes: Option<DecisionId>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub research: Vec<String>,
}

#[cfg(test)]
mod tests {
    use super::{DecisionId, DecisionStatus, Transition};

    #[test]
    fn id_renders_zero_padded_and_parses_back() {
        let id = DecisionId(10);
        assert_eq!(id.to_string(), "0010");
        assert_eq!("0010".parse::<DecisionId>().expect("parse"), id);
    }

    #[test]
    fn committed_moves_only_to_superseded() {
        assert_eq!(
            DecisionStatus::Committed.transition(DecisionStatus::Superseded),
            Transition::Allowed
        );
        assert!(matches!(
            DecisionStatus::Committed.transition(DecisionStatus::Open),
            Transition::Rejected(_)
        ));
    }

    #[test]
    fn superseded_is_terminal() {
        assert!(matches!(
            DecisionStatus::Superseded.transition(DecisionStatus::Committed),
            Transition::Rejected(_)
        ));
    }

    #[test]
    fn free_movement_below_committed() {
        assert_eq!(
            DecisionStatus::Open.transition(DecisionStatus::Committed),
            Transition::Allowed
        );
        assert_eq!(
            DecisionStatus::Preliminary.transition(DecisionStatus::Open),
            Transition::Allowed
        );
        assert!(matches!(
            DecisionStatus::Open.transition(DecisionStatus::Open),
            Transition::AllowedWithWarning(_)
        ));
    }
}
