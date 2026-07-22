//! Loading and saving durable frontmatter documents.

use std::fs;
use std::path::{Path, PathBuf};

use crate::domain::decision::{DecisionFrontmatter, DecisionId};
use crate::domain::method::MethodFrontmatter;
use crate::domain::research::ResearchFrontmatter;
use crate::error::{Error, Result};
use crate::fsio;

pub const DECISIONS_DIR: &str = "docs/decisions";
pub const RESEARCH_DIR: &str = "docs/research";
pub const METHODS_DIR: &str = ".saas-founder-kit/guides/methods";

/// Ensures the project has kit state before mutating durable documents.
///
/// # Errors
///
/// Returns [`Error::NotInitialized`] when no state file exists under `root`.
pub fn ensure_initialized(root: &Path) -> Result<()> {
    if root.join(".saas-founder-kit/state.yaml").is_file() {
        Ok(())
    } else {
        Err(Error::NotInitialized(root.to_path_buf()))
    }
}

#[derive(Debug)]
pub struct DecisionDoc {
    pub path: PathBuf,
    pub front: DecisionFrontmatter,
    pub body: String,
}

#[derive(Debug)]
pub struct ResearchDoc {
    pub path: PathBuf,
    pub front: ResearchFrontmatter,
    pub body: String,
}

#[derive(Debug)]
pub struct MethodDoc {
    pub path: PathBuf,
    pub front: MethodFrontmatter,
    pub body: String,
}

/// Loads every method teaching file, sorted by group then in-group order.
///
/// # Errors
///
/// Returns an error when a method file is unreadable or has invalid frontmatter.
pub fn load_methods(root: &Path) -> Result<Vec<MethodDoc>> {
    let mut docs = Vec::new();
    for path in markdown_files(&root.join(METHODS_DIR))? {
        let (front, body) = fsio::read_document(&path)?;
        docs.push(MethodDoc { path, front, body });
    }
    docs.sort_by_key(|doc| (doc.front.group, doc.front.order));
    Ok(docs)
}

/// Loads every decision document, sorted by ID.
///
/// # Errors
///
/// Returns an error when a decision file is unreadable or has invalid frontmatter.
pub fn load_decisions(root: &Path) -> Result<Vec<DecisionDoc>> {
    let mut docs = Vec::new();
    for path in markdown_files(&root.join(DECISIONS_DIR))? {
        let (front, body) = fsio::read_document(&path)?;
        docs.push(DecisionDoc { path, front, body });
    }
    docs.sort_by_key(|doc| doc.front.id);
    Ok(docs)
}

/// Loads every research note, sorted by slug.
///
/// # Errors
///
/// Returns an error when a research note is unreadable or has invalid frontmatter.
pub fn load_research(root: &Path) -> Result<Vec<ResearchDoc>> {
    let mut docs = Vec::new();
    for path in markdown_files(&root.join(RESEARCH_DIR))? {
        let (front, body) = fsio::read_document(&path)?;
        docs.push(ResearchDoc { path, front, body });
    }
    docs.sort_by(|a, b| a.front.slug.cmp(&b.front.slug));
    Ok(docs)
}

/// Finds one decision by ID.
///
/// # Errors
///
/// Returns [`Error::DecisionNotFound`] when no document carries the ID.
pub fn find_decision(docs: Vec<DecisionDoc>, id: DecisionId) -> Result<DecisionDoc> {
    docs.into_iter()
        .find(|doc| doc.front.id == id)
        .ok_or(Error::DecisionNotFound(id))
}

fn markdown_files(directory: &Path) -> Result<Vec<PathBuf>> {
    let entries = match fs::read_dir(directory) {
        Ok(entries) => entries,
        Err(source) if source.kind() == std::io::ErrorKind::NotFound => return Ok(Vec::new()),
        Err(source) => {
            return Err(Error::Io {
                path: directory.to_path_buf(),
                source,
            });
        }
    };
    let mut paths: Vec<PathBuf> = entries
        .filter_map(std::result::Result::ok)
        .map(|entry| entry.path())
        .filter(|path| path.extension().is_some_and(|extension| extension == "md"))
        .filter(|path| path.file_name().is_none_or(|name| name != "README.md"))
        .collect();
    paths.sort();
    Ok(paths)
}
