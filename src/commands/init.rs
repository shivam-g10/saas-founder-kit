use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};

use chrono::Utc;

use crate::cli::{AgentChoice, InitArgs};
use crate::domain::project::{Project, ProjectState, Stage};
use crate::error::{Error, Result, io_error};
use crate::templates;

/// Initializes a project without overwriting existing kit documents.
///
/// # Errors
///
/// Returns an error for a collision, missing project name, serialization failure, or I/O failure.
pub fn run(args: &InitArgs, output: &mut impl Write) -> Result<()> {
    let root = &args.path;
    let state_path = root.join(".saas-founder-kit/state.yaml");
    if state_path.exists() {
        return Err(Error::AlreadyInitialized(root.clone()));
    }

    fs::create_dir_all(root).map_err(io_error(root))?;
    let name = args
        .name
        .clone()
        .or_else(|| infer_name(root))
        .ok_or_else(|| Error::MissingProjectName(root.clone()))?;

    let files = [
        ("docs/product/alignment.md", templates::ALIGNMENT),
        ("docs/product/requirements.md", templates::REQUIREMENTS),
        ("docs/product/workflow.md", templates::WORKFLOW),
        ("docs/decisions/README.md", templates::DECISIONS),
        ("docs/research/README.md", templates::RESEARCH),
        ("docs/architecture/README.md", templates::ARCHITECTURE),
        ("docs/evals/README.md", templates::EVALS),
    ];
    if let Some((relative_path, _)) = files
        .iter()
        .find(|(relative_path, _)| root.join(relative_path).exists())
    {
        return Err(Error::AlreadyInitialized(root.join(relative_path)));
    }

    for directory in [
        ".saas-founder-kit",
        "docs/product",
        "docs/decisions",
        "docs/research/market",
        "docs/research/builder",
        "docs/architecture",
        "docs/evals",
    ] {
        let path = root.join(directory);
        fs::create_dir_all(&path).map_err(io_error(path))?;
    }

    let now = Utc::now();
    let state = ProjectState {
        schema_version: 1,
        project: Project {
            name: name.clone(),
            stage: Stage::Idea,
            next_action: "Narrow the ICP with the founder".to_owned(),
            created_at: now,
            updated_at: now,
        },
        agents: agents(args.agent),
    };
    write_new(&state_path, &serde_yaml::to_string(&state)?)?;

    for (relative_path, content) in files {
        write_new(&root.join(relative_path), content)?;
    }

    write_if_missing(&root.join("AGENTS.md"), templates::AGENTS)?;
    if matches!(args.agent, AgentChoice::Claude | AgentChoice::Both) {
        write_if_missing(&root.join("CLAUDE.md"), templates::CLAUDE)?;
    }

    writeln!(output, "Initialized {name} at {}", root.display()).map_err(io_error("<stdout>"))?;
    writeln!(output, "Next: narrow the ICP with the founder").map_err(io_error("<stdout>"))?;
    Ok(())
}

fn infer_name(root: &Path) -> Option<String> {
    root.file_name()
        .and_then(|name| name.to_str())
        .filter(|name| !name.is_empty() && *name != ".")
        .map(ToOwned::to_owned)
}

fn agents(choice: AgentChoice) -> Vec<String> {
    match choice {
        AgentChoice::Claude => vec!["claude".to_owned()],
        AgentChoice::Codex => vec!["codex".to_owned()],
        AgentChoice::Both => vec!["claude".to_owned(), "codex".to_owned()],
    }
}

fn write_new(path: &Path, content: &str) -> Result<()> {
    if path.exists() {
        return Err(Error::AlreadyInitialized(PathBuf::from(path)));
    }
    fs::write(path, content).map_err(io_error(path))
}

fn write_if_missing(path: &Path, content: &str) -> Result<()> {
    if path.exists() {
        return Ok(());
    }
    fs::write(path, content).map_err(io_error(path))
}
