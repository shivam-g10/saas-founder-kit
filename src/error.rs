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
        source: Box<serde_saphyr::Error>,
    },
    #[error("invalid inquiry state at {path}: {source}")]
    InvalidInquiryState {
        path: PathBuf,
        #[source]
        source: Box<serde_saphyr::Error>,
    },
    #[error("{path} has no YAML frontmatter block")]
    MissingFrontmatter { path: PathBuf },
    #[error("invalid frontmatter in {path}: {source}")]
    InvalidFrontmatter {
        path: PathBuf,
        #[source]
        source: Box<serde_saphyr::Error>,
    },
    #[error("could not serialize YAML: {0}")]
    SerializeYaml(#[source] Box<serde_saphyr::ser::Error>),
    #[error("could not serialize JSON output: {0}")]
    SerializeJson(#[from] serde_json::Error),
    #[error("no decision with ID {0} exists")]
    DecisionNotFound(crate::domain::decision::DecisionId),
    #[error("decision {id} cannot move from {from} to {to}: {reason}")]
    InvalidTransition {
        id: crate::domain::decision::DecisionId,
        from: crate::domain::decision::DecisionStatus,
        to: crate::domain::decision::DecisionStatus,
        reason: String,
    },
    #[error("superseding decision {0} requires --replaced-by <id>")]
    MissingReplacement(crate::domain::decision::DecisionId),
    #[error("--replaced-by is only valid when superseding")]
    UnexpectedReplacement,
    #[error("no research note with slug {0} exists")]
    ResearchNotFound(String),
    #[error("research note {slug} is not ready for verification: {reason}")]
    ResearchNotReady { slug: String, reason: String },
    #[error("no method with key {0}; run `sfk methods` for the map")]
    MethodNotFound(String),
    #[error("no knowledge need with ID {0} exists")]
    NeedNotFound(crate::domain::inquiry::NeedId),
    #[error("invalid knowledge need: {0}")]
    InvalidNeed(String),
    #[error("invalid founder challenge: {0}")]
    InvalidChallenge(String),
    #[error("founder challenge is already active: {0}; close it before starting another")]
    ChallengeAlreadyActive(String),
    #[error("no founder challenge is active")]
    NoActiveChallenge,
    #[error("knowledge need {id} cannot move from {from:?} to {to:?}")]
    InvalidNeedTransition {
        id: crate::domain::inquiry::NeedId,
        from: crate::domain::inquiry::NeedStatus,
        to: crate::domain::inquiry::NeedStatus,
    },
    #[error("knowledge need {id} is not ready for {status:?}: {reason}")]
    NeedNotReady {
        id: crate::domain::inquiry::NeedId,
        status: crate::domain::inquiry::NeedStatus,
        reason: String,
    },
    #[error("knowledge need ID space is exhausted")]
    NeedIdExhausted,
    #[error("research note already exists at {0}")]
    ResearchExists(PathBuf),
    #[error("invalid slug {0}: use lowercase letters, digits, and dashes")]
    InvalidSlug(String),
    #[error("index markers are missing in {path}; restore the sfk index block")]
    IndexMarkersMissing { path: PathBuf },
    #[error("project validation failed")]
    ValidationFailed,
}

pub type Result<T> = std::result::Result<T, Error>;

impl From<serde_saphyr::ser::Error> for Error {
    fn from(source: serde_saphyr::ser::Error) -> Self {
        Self::SerializeYaml(Box::new(source))
    }
}

impl Error {
    /// Stable machine-readable kind for journal entries and JSON output.
    #[must_use]
    pub fn kind(&self) -> &'static str {
        match self {
            Self::AlreadyInitialized(_) => "already-initialized",
            Self::NotInitialized(_) => "not-initialized",
            Self::MissingProjectName(_) => "missing-project-name",
            Self::Io { .. } => "io",
            Self::InvalidState { .. } => "invalid-state",
            Self::InvalidInquiryState { .. } => "invalid-inquiry-state",
            Self::MissingFrontmatter { .. } => "missing-frontmatter",
            Self::InvalidFrontmatter { .. } => "invalid-frontmatter",
            Self::SerializeYaml(_) => "serialize-yaml",
            Self::SerializeJson(_) => "serialize-json",
            Self::DecisionNotFound(_) => "decision-not-found",
            Self::InvalidTransition { .. } => "invalid-transition",
            Self::MissingReplacement(_) => "missing-replacement",
            Self::UnexpectedReplacement => "unexpected-replacement",
            Self::ResearchNotFound(_) => "research-not-found",
            Self::ResearchNotReady { .. } => "research-not-ready",
            Self::MethodNotFound(_) => "method-not-found",
            Self::NeedNotFound(_) => "need-not-found",
            Self::InvalidNeed(_) => "invalid-need",
            Self::InvalidChallenge(_) => "invalid-challenge",
            Self::ChallengeAlreadyActive(_) => "challenge-already-active",
            Self::NoActiveChallenge => "no-active-challenge",
            Self::InvalidNeedTransition { .. } => "invalid-need-transition",
            Self::NeedNotReady { .. } => "need-not-ready",
            Self::NeedIdExhausted => "need-id-exhausted",
            Self::ResearchExists(_) => "research-exists",
            Self::InvalidSlug(_) => "invalid-slug",
            Self::IndexMarkersMissing { .. } => "index-markers-missing",
            Self::ValidationFailed => "validation-failed",
        }
    }
}

pub fn io_error(path: impl Into<PathBuf>) -> impl FnOnce(std::io::Error) -> Error {
    let path = path.into();
    move |source| Error::Io { path, source }
}
