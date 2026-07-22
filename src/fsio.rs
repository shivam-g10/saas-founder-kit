//! File I/O with atomic writes and typed frontmatter documents.

use std::fs;
use std::io::Write;
use std::path::Path;

use serde::Serialize;
use serde::de::DeserializeOwned;

use crate::domain::frontmatter;
use crate::error::{Error, Result, io_error};

/// Writes a file atomically: temp file in the destination directory, then rename.
///
/// # Errors
///
/// Returns an error when the temp file cannot be created, written, or persisted.
pub fn write_atomic(path: &Path, content: &str) -> Result<()> {
    let directory = path
        .parent()
        .filter(|parent| !parent.as_os_str().is_empty())
        .unwrap_or(Path::new("."));
    fs::create_dir_all(directory).map_err(io_error(directory))?;
    let mut temp = tempfile::NamedTempFile::new_in(directory).map_err(io_error(path))?;
    temp.write_all(content.as_bytes()).map_err(io_error(path))?;
    temp.persist(path)
        .map_err(|persist| Error::Io {
            path: path.to_path_buf(),
            source: persist.error,
        })
        .map(drop)
}

/// Reads a document and parses its frontmatter into `T`, returning the body too.
///
/// # Errors
///
/// Returns an error when the file is unreadable, has no frontmatter fence, or
/// its frontmatter does not match `T`.
pub fn read_document<T: DeserializeOwned>(path: &Path) -> Result<(T, String)> {
    let content = fs::read_to_string(path).map_err(io_error(path))?;
    let (yaml, body) = frontmatter::split(&content).ok_or_else(|| Error::MissingFrontmatter {
        path: path.to_path_buf(),
    })?;
    let parsed = serde_saphyr::from_str(yaml).map_err(|source| Error::InvalidFrontmatter {
        path: path.to_path_buf(),
        source: Box::new(source),
    })?;
    Ok((parsed, body.to_owned()))
}

/// Serializes frontmatter and writes the whole document atomically.
///
/// # Errors
///
/// Returns an error when serialization or the atomic write fails.
pub fn write_document<T: Serialize>(path: &Path, front: &T, body: &str) -> Result<()> {
    let yaml = serde_saphyr::to_string(front)?;
    write_atomic(path, &frontmatter::join(&yaml, body))
}
