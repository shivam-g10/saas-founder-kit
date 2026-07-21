use std::path::PathBuf;

#[derive(Debug, thiserror::Error)]
pub enum Error {
    #[error("project is already initialized at {0}")]
    AlreadyInitialized(PathBuf),
    #[error("project is not initialized at {0}; run `sfk init {0}` first")]
    NotInitialized(PathBuf),
    #[error("could not infer a project name from {0}; pass --name")]
    MissingProjectName(PathBuf),
    #[error("I/O error at {path}: {source}")]
    Io {
        path: PathBuf,
        #[source]
        source: std::io::Error,
    },
    #[error("invalid project state at {path}: {source}")]
    InvalidState {
        path: PathBuf,
        #[source]
        source: serde_yaml::Error,
    },
    #[error("could not serialize project state: {0}")]
    SerializeState(#[from] serde_yaml::Error),
    #[error("could not serialize JSON output: {0}")]
    SerializeJson(#[from] serde_json::Error),
    #[error("project validation failed")]
    ValidationFailed,
}

pub type Result<T> = std::result::Result<T, Error>;

pub fn io_error(path: impl Into<PathBuf>) -> impl FnOnce(std::io::Error) -> Error {
    let path = path.into();
    move |source| Error::Io { path, source }
}
