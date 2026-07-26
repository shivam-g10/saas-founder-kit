//! CLI-regenerated index tables inside founder-owned README files
//! (decision 0011). The CLI rewrites only the marked block.

use std::fmt::Write as _;
use std::path::Path;

use crate::error::{Error, Result};
use crate::fsio;
use crate::store::{DecisionDoc, ResearchDoc};

pub const DECISION_START: &str = "<!-- sfk:decision-index:start -->";
pub const DECISION_END: &str = "<!-- sfk:decision-index:end -->";
pub const RESEARCH_START: &str = "<!-- sfk:research-index:start -->";
pub const RESEARCH_END: &str = "<!-- sfk:research-index:end -->";
pub const METHODS_START: &str = "<!-- sfk:methods-map:start -->";
pub const METHODS_END: &str = "<!-- sfk:methods-map:end -->";

/// Renders the decision index table from frontmatter, sorted by ID.
#[must_use]
pub fn decision_table(docs: &[DecisionDoc]) -> String {
    let mut table = String::from("| ID | Decision | Status |\n| --- | --- | --- |\n");
    for doc in docs {
        let file = file_name(&doc.path);
        let _ = writeln!(
            table,
            "| [{id}]({file}) | {title} | {status} |",
            id = doc.front.id,
            title = doc.front.title,
            status = doc.front.status,
        );
    }
    table
}

/// Renders the research index table from frontmatter, sorted by slug.
#[must_use]
pub fn research_table(docs: &[ResearchDoc]) -> String {
    let mut table =
        String::from("| Note | Lane | Verified | Purpose |\n| --- | --- | --- | --- |\n");
    for doc in docs {
        let file = file_name(&doc.path);
        let verified = doc
            .front
            .verified
            .map_or_else(|| "unverified".to_owned(), |date| date.to_string());
        let _ = writeln!(
            table,
            "| [{title}]({file}) | {lane} | {verified} | {purpose} |",
            title = doc.front.title,
            lane = doc.front.lane,
            verified = verified,
            purpose = doc.front.purpose.as_deref().unwrap_or(""),
        );
    }
    table
}

/// Renders the method map from frontmatter, grouped by pipeline position.
#[must_use]
pub fn methods_map(docs: &[crate::store::MethodDoc]) -> String {
    use crate::domain::method::MethodGroup;
    let mut map = String::new();
    for group in MethodGroup::ALL {
        let members: Vec<_> = docs.iter().filter(|doc| doc.front.group == group).collect();
        if members.is_empty() {
            continue;
        }
        let _ = writeln!(
            map,
            "### {group}\n\n| Key | Method | Use for | When |\n| --- | --- | --- | --- |"
        );
        for doc in &members {
            let _ = writeln!(
                map,
                "| [{key}]({file}) | {name} | {use_for} | {when} |",
                key = doc.front.key,
                file = file_name(&doc.path),
                name = doc.front.name,
                use_for = doc.front.use_for,
                when = doc.front.when,
            );
        }
        map.push('\n');
    }
    map
}

/// Replaces the marked block inside `readme_path` with `table`.
///
/// # Errors
///
/// Returns an error when the README is unreadable, the markers are missing,
/// or the write fails.
pub fn write_block(readme_path: &Path, start: &str, end: &str, table: &str) -> Result<()> {
    let content =
        std::fs::read_to_string(readme_path).map_err(crate::error::io_error(readme_path))?;
    let updated =
        replace_block(&content, start, end, table).ok_or_else(|| Error::IndexMarkersMissing {
            path: readme_path.to_path_buf(),
        })?;
    fsio::write_atomic(readme_path, &updated)
}

/// Returns `None` when either marker is missing or they are out of order.
#[must_use]
pub fn replace_block(content: &str, start: &str, end: &str, table: &str) -> Option<String> {
    let start_at = content.find(start)? + start.len();
    let end_at = content[start_at..].find(end)? + start_at;
    let table = table.trim_end_matches('\n');
    Some(format!(
        "{before}\n{table}\n{after}",
        before = &content[..start_at],
        after = &content[end_at..],
    ))
}

/// Extracts the current block content between markers, used for drift checks.
#[must_use]
pub fn current_block<'a>(content: &'a str, start: &str, end: &str) -> Option<&'a str> {
    let start_at = content.find(start)? + start.len();
    let end_at = content[start_at..].find(end)? + start_at;
    Some(content[start_at..end_at].trim_matches('\n'))
}

fn file_name(path: &Path) -> String {
    path.file_name()
        .map(|name| name.to_string_lossy().into_owned())
        .unwrap_or_default()
}

#[cfg(test)]
mod tests {
    use super::{current_block, replace_block};

    #[test]
    fn replace_block_swaps_only_the_marked_region() {
        let content = "intro\n<s>\nold\n<e>\noutro\n";
        let updated = replace_block(content, "<s>", "<e>", "new\n").expect("markers");
        assert_eq!(updated, "intro\n<s>\nnew\n<e>\noutro\n");
        assert_eq!(current_block(&updated, "<s>", "<e>"), Some("new"));
    }

    #[test]
    fn replace_block_requires_both_markers() {
        assert!(replace_block("no markers", "<s>", "<e>", "x").is_none());
        assert!(replace_block("<e>\n<s>", "<s>", "<e>", "x").is_none());
    }
}
