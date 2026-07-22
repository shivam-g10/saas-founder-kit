use std::fmt;

use serde::{Deserialize, Serialize};

#[derive(Clone, Copy, Debug, Deserialize, Eq, PartialEq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum MethodKind {
    /// A full method with apply steps, an example, and checks.
    Method,
    /// A one-line habit; the frontmatter is the whole teaching.
    Habit,
}

/// Pipeline position; drives grouping and ordering in the method map.
#[derive(Clone, Copy, Debug, Deserialize, Eq, Ord, PartialEq, PartialOrd, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum MethodGroup {
    Frame,
    Decompose,
    Decide,
    Plan,
    Debug,
    Record,
    Translate,
    Habit,
}

impl MethodGroup {
    pub const ALL: [Self; 8] = [
        Self::Frame,
        Self::Decompose,
        Self::Decide,
        Self::Plan,
        Self::Debug,
        Self::Record,
        Self::Translate,
        Self::Habit,
    ];
}

impl fmt::Display for MethodGroup {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        let value = match self {
            Self::Frame => "Frame the problem",
            Self::Decompose => "Decompose and research",
            Self::Decide => "Decide and de-risk",
            Self::Plan => "Plan delivery",
            Self::Debug => "Debug failures",
            Self::Record => "Record and verify",
            Self::Translate => "Translate for the founder",
            Self::Habit => "Standing habits",
        };
        formatter.write_str(value)
    }
}

/// CLI-owned structured fields of a method teaching file.
#[derive(Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct MethodFrontmatter {
    pub key: String,
    pub name: String,
    pub kind: MethodKind,
    pub group: MethodGroup,
    /// Position inside the group.
    pub order: u8,
    /// One line: what this method is used for.
    pub use_for: String,
    /// The situation trigger that should fire this method.
    pub when: String,
    /// How the founder hears it; method names never reach the founder.
    pub founder_phrase: String,
}
