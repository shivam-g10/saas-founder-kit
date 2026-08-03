use std::fmt;
use std::str::FromStr;

use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};

#[derive(Clone, Debug, Deserialize, Eq, Hash, Ord, PartialEq, PartialOrd, Serialize)]
#[serde(try_from = "String", into = "String")]
pub struct NeedId(String);

impl NeedId {
    #[must_use]
    pub fn from_sequence(sequence: u16) -> Self {
        Self(format!("N-{sequence:03}"))
    }

    #[must_use]
    pub fn sequence(&self) -> u16 {
        self.0
            .strip_prefix("N-")
            .and_then(|digits| digits.parse().ok())
            .unwrap_or_default()
    }
}

impl fmt::Display for NeedId {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        formatter.write_str(&self.0)
    }
}

impl FromStr for NeedId {
    type Err = String;

    fn from_str(value: &str) -> Result<Self, Self::Err> {
        let digits = value
            .strip_prefix("N-")
            .filter(|digits| digits.len() == 3)
            .ok_or_else(|| "use an ID like N-001".to_owned())?;
        let sequence = digits
            .parse::<u16>()
            .map_err(|_| "use an ID like N-001".to_owned())?;
        if sequence == 0 {
            return Err("need IDs start at N-001".to_owned());
        }
        Ok(Self(value.to_owned()))
    }
}

impl TryFrom<String> for NeedId {
    type Error = String;

    fn try_from(value: String) -> Result<Self, Self::Error> {
        value.parse()
    }
}

impl From<NeedId> for String {
    fn from(value: NeedId) -> Self {
        value.0
    }
}

#[derive(Clone, Copy, Debug, Deserialize, Eq, PartialEq, Serialize, clap::ValueEnum)]
#[serde(rename_all = "kebab-case")]
pub enum NeedKind {
    FounderFact,
    MarketResearch,
    BuilderResearch,
    MaterialDecision,
    ProductProof,
    DeliveryGap,
    AcceptanceReview,
    ExternalDependency,
}

#[derive(Clone, Copy, Debug, Deserialize, Eq, PartialEq, Serialize, clap::ValueEnum)]
#[serde(rename_all = "kebab-case")]
pub enum NeedStatus {
    Open,
    Resolved,
    Deferred,
    Invalidated,
}

impl NeedStatus {
    #[must_use]
    pub fn is_open(self) -> bool {
        self == Self::Open
    }
}

#[derive(Clone, Copy, Debug, Deserialize, Eq, PartialEq, Serialize, clap::ValueEnum)]
#[serde(rename_all = "kebab-case")]
pub enum EvidenceState {
    Unverified,
    SourceBacked,
    CustomerObserved,
    ProductTested,
    Contradicted,
    Expired,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq, Serialize)]
#[serde(rename_all = "kebab-case")]
pub enum HelpMode {
    AskFounder,
    Research,
    Recommend,
    Experiment,
    Build,
    Review,
    Wait,
}

#[derive(Clone, Debug, Deserialize, Eq, PartialEq, Serialize)]
#[serde(deny_unknown_fields)]
pub struct EvidenceRef {
    pub reference: String,
    pub state: EvidenceState,
    pub recorded_at: DateTime<Utc>,
}

#[derive(Clone, Debug, Deserialize, Eq, PartialEq, Serialize)]
#[serde(deny_unknown_fields)]
pub struct KnowledgeNeed {
    pub id: NeedId,
    pub question: String,
    pub kind: NeedKind,
    pub status: NeedStatus,
    pub blocks: Vec<String>,
    pub decision_impact: String,
    pub done_when: String,
    #[serde(default)]
    pub evidence: Vec<EvidenceRef>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub learning: Option<String>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Clone, Debug, Deserialize, Eq, PartialEq, Serialize)]
#[serde(deny_unknown_fields)]
pub struct CurrentChallenge {
    pub statement: String,
    pub status: ChallengeStatus,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub outcome: Option<String>,
    pub started_at: DateTime<Utc>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub closed_at: Option<DateTime<Utc>>,
}

#[derive(Clone, Copy, Debug, Deserialize, Eq, PartialEq, Serialize, clap::ValueEnum)]
#[serde(rename_all = "kebab-case")]
pub enum ChallengeStatus {
    Active,
    Completed,
    Paused,
}

impl ChallengeStatus {
    #[must_use]
    pub fn is_active(self) -> bool {
        self == Self::Active
    }
}

impl fmt::Display for ChallengeStatus {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Active => formatter.write_str("active"),
            Self::Completed => formatter.write_str("completed"),
            Self::Paused => formatter.write_str("paused"),
        }
    }
}

impl KnowledgeNeed {
    #[must_use]
    pub fn help_mode(&self) -> HelpMode {
        match self.kind {
            NeedKind::FounderFact => HelpMode::AskFounder,
            NeedKind::MarketResearch | NeedKind::BuilderResearch => HelpMode::Research,
            NeedKind::MaterialDecision => HelpMode::Recommend,
            NeedKind::ProductProof => HelpMode::Experiment,
            NeedKind::DeliveryGap => HelpMode::Build,
            NeedKind::AcceptanceReview => HelpMode::Review,
            NeedKind::ExternalDependency => HelpMode::Wait,
        }
    }

    #[must_use]
    pub fn founder_input_required(&self) -> bool {
        matches!(
            self.help_mode(),
            HelpMode::AskFounder | HelpMode::Recommend | HelpMode::Review | HelpMode::Wait
        )
    }
}

#[derive(Clone, Debug, Deserialize, Eq, PartialEq, Serialize)]
#[serde(deny_unknown_fields)]
pub struct InquiryState {
    pub schema_version: u8,
    pub next_id: u16,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub current_challenge: Option<CurrentChallenge>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub active_need: Option<NeedId>,
    #[serde(default)]
    pub needs: Vec<KnowledgeNeed>,
}

impl Default for InquiryState {
    fn default() -> Self {
        Self {
            schema_version: 1,
            next_id: 1,
            current_challenge: None,
            active_need: None,
            needs: Vec::new(),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::{HelpMode, InquiryState, KnowledgeNeed, NeedId, NeedKind, NeedStatus};
    use chrono::Utc;

    #[test]
    fn need_ids_are_strict_and_ordered() {
        assert_eq!(NeedId::from_sequence(7).to_string(), "N-007");
        assert!("N-001".parse::<NeedId>().is_ok());
        assert!("n-001".parse::<NeedId>().is_err());
        assert!("N-000".parse::<NeedId>().is_err());
    }

    #[test]
    fn kind_selects_least_burdensome_help() {
        let now = Utc::now();
        let need = KnowledgeNeed {
            id: NeedId::from_sequence(1),
            question: "What changed?".to_owned(),
            kind: NeedKind::FounderFact,
            status: NeedStatus::Open,
            blocks: vec!["current slice".to_owned()],
            decision_impact: "Changes the entry flow".to_owned(),
            done_when: "One recent situation is known".to_owned(),
            evidence: Vec::new(),
            learning: None,
            created_at: now,
            updated_at: now,
        };

        assert_eq!(need.help_mode(), HelpMode::AskFounder);
        assert!(need.founder_input_required());
    }

    #[test]
    fn older_inquiry_state_has_no_current_challenge() {
        let state: InquiryState =
            serde_saphyr::from_str("schema_version: 1\nnext_id: 1\nactive_need: null\nneeds: []\n")
                .expect("older inquiry state");

        assert!(state.current_challenge.is_none());
    }
}
