use std::fmt;

use chrono::NaiveDate;
use serde::{Deserialize, Serialize};

pub const DEFAULT_EXPIRES_DAYS: u16 = 30;

#[derive(Clone, Copy, Debug, Deserialize, Eq, PartialEq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum ResearchLane {
    Market,
    Builder,
}

impl fmt::Display for ResearchLane {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        let value = match self {
            Self::Market => "market",
            Self::Builder => "builder",
        };
        formatter.write_str(value)
    }
}

/// CLI-owned structured fields of a research note (decision 0011).
#[derive(Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct ResearchFrontmatter {
    pub slug: String,
    pub title: String,
    pub lane: ResearchLane,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub purpose: Option<String>,
    pub verified: NaiveDate,
    #[serde(default = "default_expires_days")]
    pub expires_days: u16,
}

fn default_expires_days() -> u16 {
    DEFAULT_EXPIRES_DAYS
}

impl ResearchFrontmatter {
    /// Days since verification, saturating at zero for future dates.
    #[must_use]
    pub fn age_days(&self, today: NaiveDate) -> i64 {
        (today - self.verified).num_days().max(0)
    }

    /// Whether the note is past its freshness window (decision 0013).
    #[must_use]
    pub fn is_stale(&self, today: NaiveDate) -> bool {
        self.age_days(today) > i64::from(self.expires_days)
    }
}

#[cfg(test)]
mod tests {
    use chrono::NaiveDate;

    use super::{ResearchFrontmatter, ResearchLane};

    fn note(verified: NaiveDate, expires_days: u16) -> ResearchFrontmatter {
        ResearchFrontmatter {
            slug: "payments".to_owned(),
            title: "Payments".to_owned(),
            lane: ResearchLane::Builder,
            purpose: None,
            verified,
            expires_days,
        }
    }

    #[test]
    fn staleness_uses_the_expiry_window() {
        let verified = NaiveDate::from_ymd_opt(2026, 7, 1).expect("date");
        let fresh_day = NaiveDate::from_ymd_opt(2026, 7, 31).expect("date");
        let stale_day = NaiveDate::from_ymd_opt(2026, 8, 1).expect("date");
        assert!(!note(verified, 30).is_stale(fresh_day));
        assert!(note(verified, 30).is_stale(stale_day));
    }
}
