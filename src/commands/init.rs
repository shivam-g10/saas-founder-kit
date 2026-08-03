use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};

use chrono::Utc;

use crate::cli::{AgentChoice, InitArgs};
use crate::domain::inquiry::InquiryState;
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
        ("docs/plan/README.md", templates::PLAN),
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
        ".saas-founder-kit/guides",
        "docs/product",
        "docs/plan",
        "docs/decisions",
        "docs/research",
        "docs/architecture",
        "docs/evals",
    ] {
        let path = root.join(directory);
        fs::create_dir_all(&path).map_err(io_error(path))?;
    }

    let now = Utc::now();
    let state = ProjectState {
        schema_version: 1,
        template_version: templates::TEMPLATE_VERSION,
        project: Project {
            name: name.clone(),
            stage: Stage::Idea,
            next_action: "Wait for the founder to choose the first challenge".to_owned(),
            created_at: now,
            updated_at: now,
        },
        agents: agents(args.agent),
    };
    write_new(&state_path, &serde_saphyr::to_string(&state)?)?;
    write_new(
        &root.join(crate::store::INQUIRY_FILE),
        &serde_saphyr::to_string(&InquiryState::default())?,
    )?;
    write_new(
        &root.join(".saas-founder-kit/.gitignore"),
        templates::KIT_GITIGNORE,
    )?;
    for (guide_name, content) in templates::GUIDE_FILES {
        write_new(
            &root.join(".saas-founder-kit/guides").join(guide_name),
            content,
        )?;
    }
    let methods_dir = root.join(crate::store::METHODS_DIR);
    fs::create_dir_all(&methods_dir).map_err(io_error(&methods_dir))?;
    for (method_name, content) in templates::METHOD_FILES {
        write_new(&methods_dir.join(method_name), content)?;
    }
    write_new(&methods_dir.join("README.md"), templates::METHODS_README)?;
    // Render the when-to-use-what map from the files just written, so the
    // map can never disagree with the frontmatter.
    let methods = crate::store::load_methods(root)?;
    crate::index::write_block(
        &methods_dir.join("README.md"),
        crate::index::METHODS_START,
        crate::index::METHODS_END,
        &crate::index::methods_map(&methods),
    )?;

    for (relative_path, content) in files {
        write_new(&root.join(relative_path), content)?;
    }

    ensure_agent_guidance(&root.join("AGENTS.md"))?;
    if matches!(args.agent, AgentChoice::Claude | AgentChoice::Both) {
        write_if_missing(&root.join("CLAUDE.md"), templates::CLAUDE)?;
    }

    writeln!(output, "Initialized {name} at {}", root.display()).map_err(io_error("<stdout>"))?;
    writeln!(
        output,
        "Next: wait for the founder to choose the first challenge"
    )
    .map_err(io_error("<stdout>"))?;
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

fn ensure_agent_guidance(path: &Path) -> Result<()> {
    if !path.exists() {
        return fs::write(path, templates::AGENTS).map_err(io_error(path));
    }

    let content = fs::read_to_string(path).map_err(io_error(path))?;
    if content.contains("<!-- sfk:guides:start -->") {
        return Ok(());
    }

    let separator = if content.ends_with('\n') {
        "\n"
    } else {
        "\n\n"
    };
    let mut file = fs::OpenOptions::new()
        .append(true)
        .open(path)
        .map_err(io_error(path))?;
    write!(file, "{separator}{}", templates::AGENTS_POINTER).map_err(io_error(path))
}
