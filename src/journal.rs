//! Local invocation journal (decision 0016): one JSON line per `sfk` run,
//! written best-effort so instrumentation can never break a command.

use std::fs::OpenOptions;
use std::io::Write;
use std::path::Path;

use chrono::{DateTime, Utc};
use serde::Serialize;

#[derive(Debug, Serialize)]
pub struct Entry<'a> {
    pub ts: DateTime<Utc>,
    pub command: &'a str,
    pub exit: u8,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub error: Option<&'a str>,
}

/// Appends an entry to `.saas-founder-kit/journal.jsonl` under `root`.
///
/// Silently does nothing when the project is uninitialized or the write fails:
/// the journal is instrumentation, not state.
pub fn append(root: &Path, entry: &Entry<'_>) {
    let kit_dir = root.join(".saas-founder-kit");
    if !kit_dir.is_dir() {
        return;
    }
    let Ok(line) = serde_json::to_string(entry) else {
        return;
    };
    let _ = OpenOptions::new()
        .append(true)
        .create(true)
        .open(kit_dir.join("journal.jsonl"))
        .and_then(|mut file| writeln!(file, "{line}"));
}
