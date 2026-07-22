//! Frontmatter is the single machine-readable layer inside durable Markdown
//! documents (decision 0011). The CLI owns these fields; the agent owns the
//! body prose below the closing fence.

const FENCE: &str = "---\n";
const CLOSING_FENCE: &str = "\n---\n";

/// Splits a document into its raw frontmatter YAML and its body.
///
/// Returns `None` when the document does not start with a frontmatter fence.
#[must_use]
pub fn split(content: &str) -> Option<(&str, &str)> {
    let rest = content.strip_prefix(FENCE)?;
    if let Some(end) = rest.find(CLOSING_FENCE) {
        return Some((&rest[..end], &rest[end + CLOSING_FENCE.len()..]));
    }
    // A document may consist of frontmatter alone, closed at end of input.
    rest.strip_suffix("\n---").map(|yaml| (yaml, ""))
}

/// Joins frontmatter YAML and a body back into one document.
#[must_use]
pub fn join(frontmatter_yaml: &str, body: &str) -> String {
    let yaml = frontmatter_yaml.trim_end_matches('\n');
    format!("---\n{yaml}\n---\n{body}")
}

#[cfg(test)]
mod tests {
    use super::{join, split};

    #[test]
    fn split_and_join_round_trip() {
        let document = "---\nid: \"0001\"\n---\n\n# Title\n\nBody.\n";
        let (yaml, body) = split(document).expect("frontmatter present");
        assert_eq!(yaml, "id: \"0001\"");
        assert_eq!(body, "\n# Title\n\nBody.\n");
        assert_eq!(join(yaml, body), document);
    }

    #[test]
    fn split_rejects_documents_without_fences() {
        assert!(split("# Title\n").is_none());
        assert!(split("--- not a fence\n").is_none());
    }

    #[test]
    fn split_accepts_frontmatter_only_documents() {
        let (yaml, body) = split("---\nkey: value\n---").expect("frontmatter present");
        assert_eq!(yaml, "key: value");
        assert_eq!(body, "");
    }
}
