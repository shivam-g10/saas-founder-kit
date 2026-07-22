use std::fs;

use assert_cmd::cargo::cargo_bin_cmd;
use predicates::prelude::*;
use tempfile::tempdir;

#[test]
fn doctor_returns_machine_readable_environment() {
    let output = cargo_bin_cmd!("sfk")
        .args(["doctor", "--json"])
        .assert()
        .success()
        .get_output()
        .stdout
        .clone();

    let report: serde_json::Value = serde_json::from_slice(&output).expect("valid JSON report");
    assert!(report["operating_system"].is_string());
    assert!(report["architecture"].is_string());
    assert!(report["tools"].is_array());
}

#[test]
fn init_status_and_validate_form_a_complete_flow() {
    let temporary = tempdir().expect("temporary directory");
    let project = temporary.path().join("new-saas");

    cargo_bin_cmd!("sfk")
        .args([
            "init",
            project.to_str().expect("UTF-8 path"),
            "--name",
            "New SaaS",
            "--agent",
            "both",
        ])
        .assert()
        .success()
        .stdout(predicate::str::contains("Initialized New SaaS"));

    assert!(project.join(".saas-founder-kit/state.yaml").is_file());
    assert!(project.join(".saas-founder-kit/.gitignore").is_file());
    assert!(
        project
            .join(".saas-founder-kit/guides/interview.md")
            .is_file()
    );
    assert!(
        project
            .join(".saas-founder-kit/guides/handoff.md")
            .is_file()
    );
    assert!(project.join("AGENTS.md").is_file());
    assert!(project.join("CLAUDE.md").is_file());
    assert!(project.join("docs/research").is_dir());

    cargo_bin_cmd!("sfk")
        .args(["status", project.to_str().expect("UTF-8 path")])
        .assert()
        .success()
        .stdout(predicate::str::contains("Stage: idea"))
        .stdout(predicate::str::contains(
            "Next: Narrow the ICP with the founder",
        ));

    cargo_bin_cmd!("sfk")
        .args(["validate", project.to_str().expect("UTF-8 path")])
        .assert()
        .success()
        .stdout(predicate::str::contains("Valid: true"));
}

#[test]
fn init_preserves_existing_root_agent_guidance() {
    let temporary = tempdir().expect("temporary directory");
    let project = temporary.path().join("existing-saas");
    fs::create_dir_all(&project).expect("project directory");
    fs::write(project.join("AGENTS.md"), "existing guidance\n").expect("agent guidance");

    cargo_bin_cmd!("sfk")
        .args([
            "init",
            project.to_str().expect("UTF-8 path"),
            "--agent",
            "codex",
        ])
        .assert()
        .success();

    assert_eq!(
        fs::read_to_string(project.join("AGENTS.md")).expect("read guidance"),
        "existing guidance\n"
    );
    assert!(!project.join("CLAUDE.md").exists());
}

#[test]
fn init_refuses_collision_before_writing_state() {
    let temporary = tempdir().expect("temporary directory");
    let project = temporary.path().join("collision");
    let product_docs = project.join("docs/product");
    fs::create_dir_all(&product_docs).expect("product docs");
    fs::write(product_docs.join("alignment.md"), "keep me\n").expect("alignment");

    cargo_bin_cmd!("sfk")
        .args(["init", project.to_str().expect("UTF-8 path")])
        .assert()
        .failure()
        .stderr(predicate::str::contains("already initialized"));

    assert!(!project.join(".saas-founder-kit/state.yaml").exists());
    assert_eq!(
        fs::read_to_string(product_docs.join("alignment.md")).expect("read alignment"),
        "keep me\n"
    );
}

#[test]
fn validate_fails_when_a_required_document_is_missing() {
    let temporary = tempdir().expect("temporary directory");
    let project = temporary.path().join("invalid-saas");

    cargo_bin_cmd!("sfk")
        .args(["init", project.to_str().expect("UTF-8 path")])
        .assert()
        .success();
    fs::remove_file(project.join("docs/product/requirements.md")).expect("remove requirement");

    cargo_bin_cmd!("sfk")
        .args(["validate", project.to_str().expect("UTF-8 path")])
        .assert()
        .failure()
        .stdout(predicate::str::contains(
            "[FAIL] requirements: docs/product/requirements.md",
        ))
        .stdout(predicate::str::contains("Valid: false"));
}

#[test]
fn decision_lifecycle_enforces_invariants() {
    let temporary = tempdir().expect("temporary directory");
    let project = temporary.path().join("decisions");
    let path = project.to_str().expect("UTF-8 path");

    cargo_bin_cmd!("sfk")
        .args(["init", path])
        .assert()
        .success();
    cargo_bin_cmd!("sfk")
        .args([
            "decision",
            "new",
            "--title",
            "Pick a payment provider",
            path,
        ])
        .assert()
        .success()
        .stdout(predicate::str::contains("Created decision 0001"));
    cargo_bin_cmd!("sfk")
        .args(["decision", "set", "0001", "committed", path])
        .assert()
        .success();
    cargo_bin_cmd!("sfk")
        .args(["decision", "set", "0001", "open", path])
        .assert()
        .failure()
        .stderr(predicate::str::contains("may only be superseded"));
    cargo_bin_cmd!("sfk")
        .args([
            "decision",
            "new",
            "--title",
            "Use a different provider",
            path,
        ])
        .assert()
        .success();
    cargo_bin_cmd!("sfk")
        .args([
            "decision",
            "set",
            "0001",
            "superseded",
            "--replaced-by",
            "0002",
            path,
        ])
        .assert()
        .success();

    let old = fs::read_to_string(project.join("docs/decisions/0001-pick-a-payment-provider.md"))
        .expect("old decision");
    assert!(old.contains("status: superseded"));
    assert!(old.contains("superseded_by: \"0002\""));
    let replacement =
        fs::read_to_string(project.join("docs/decisions/0002-use-a-different-provider.md"))
            .expect("replacement decision");
    assert!(replacement.contains("supersedes: \"0001\""));

    let index = fs::read_to_string(project.join("docs/decisions/README.md")).expect("index");
    assert!(index.contains(
        "| [0001](0001-pick-a-payment-provider.md) | Pick a payment provider | superseded |"
    ));
    assert!(index.contains(
        "| [0002](0002-use-a-different-provider.md) | Use a different provider | open |"
    ));

    let journal = fs::read_to_string(project.join(".saas-founder-kit/journal.jsonl"))
        .expect("journal exists");
    assert!(journal.contains("\"command\":\"decision new\""));
    assert!(journal.contains("\"error\":\"invalid-transition\""));
}

#[test]
fn stage_set_updates_state_and_warns_on_forward_jump() {
    let temporary = tempdir().expect("temporary directory");
    let project = temporary.path().join("stages");
    let path = project.to_str().expect("UTF-8 path");

    cargo_bin_cmd!("sfk")
        .args(["init", path])
        .assert()
        .success();
    cargo_bin_cmd!("sfk")
        .args([
            "stage",
            "set",
            "mvp",
            "--next-action",
            "Ship the core flow",
            path,
        ])
        .assert()
        .success()
        .stderr(predicate::str::contains("jumping forward"));
    cargo_bin_cmd!("sfk")
        .args(["status", path])
        .assert()
        .success()
        .stdout(predicate::str::contains("Stage: mvp"))
        .stdout(predicate::str::contains("Next: Ship the core flow"));
}

#[test]
fn stale_research_warns_until_a_committed_decision_depends_on_it() {
    let temporary = tempdir().expect("temporary directory");
    let project = temporary.path().join("freshness");
    let path = project.to_str().expect("UTF-8 path");

    cargo_bin_cmd!("sfk")
        .args(["init", path])
        .assert()
        .success();
    cargo_bin_cmd!("sfk")
        .args(["research", "new", "payments", "--lane", "builder", path])
        .assert()
        .success();

    // Age the note in both its frontmatter and the regenerated index row,
    // as if time had passed since verification.
    let today = chrono::Utc::now().date_naive().to_string();
    for relative in ["docs/research/payments.md", "docs/research/README.md"] {
        let file = project.join(relative);
        let content = fs::read_to_string(&file).expect("read file");
        fs::write(&file, content.replace(&today, "2026-01-01")).expect("age file");
    }

    cargo_bin_cmd!("sfk")
        .args(["validate", path])
        .assert()
        .success()
        .stdout(predicate::str::contains("[WARN] research-freshness"));

    cargo_bin_cmd!("sfk")
        .args([
            "decision",
            "new",
            "--title",
            "Payments provider",
            "--research",
            "payments",
            path,
        ])
        .assert()
        .success();
    cargo_bin_cmd!("sfk")
        .args(["decision", "set", "0001", "committed", path])
        .assert()
        .success();
    cargo_bin_cmd!("sfk")
        .args(["validate", path])
        .assert()
        .failure()
        .stdout(predicate::str::contains(
            "[FAIL] research-freshness-committed",
        ));

    cargo_bin_cmd!("sfk")
        .args(["research", "verify", "payments", path])
        .assert()
        .success();
    cargo_bin_cmd!("sfk")
        .args(["validate", path])
        .assert()
        .success()
        .stdout(predicate::str::contains("Valid: true"));
}

#[test]
fn methods_map_and_show_navigate_without_full_files() {
    let temporary = tempdir().expect("temporary directory");
    let project = temporary.path().join("methods");
    let path = project.to_str().expect("UTF-8 path");

    cargo_bin_cmd!("sfk")
        .args(["init", path])
        .assert()
        .success();

    assert!(
        project
            .join(".saas-founder-kit/guides/methods/premortem.md")
            .is_file()
    );
    let map_readme = fs::read_to_string(project.join(".saas-founder-kit/guides/methods/README.md"))
        .expect("map readme");
    assert!(map_readme.contains("| [door-type](door-type.md) |"));

    cargo_bin_cmd!("sfk")
        .args(["methods", "--path", path])
        .assert()
        .success()
        .stdout(predicate::str::contains("Frame the problem:"))
        .stdout(predicate::str::contains("issue-tree"))
        .stdout(predicate::str::contains("Standing habits:"));

    cargo_bin_cmd!("sfk")
        .args(["methods", "premortem", "--path", path])
        .assert()
        .success()
        .stdout(predicate::str::contains("Founder hears:"))
        .stdout(predicate::str::contains("## Apply"));

    cargo_bin_cmd!("sfk")
        .args(["methods", "nonsense", "--path", path])
        .assert()
        .failure()
        .stderr(predicate::str::contains("run `sfk methods` for the map"));

    let json_output = cargo_bin_cmd!("sfk")
        .args(["methods", "--path", path, "--json"])
        .assert()
        .success()
        .get_output()
        .stdout
        .clone();
    let map: serde_json::Value = serde_json::from_slice(&json_output).expect("valid JSON map");
    assert!(map.as_array().expect("array").len() >= 20);
}

#[test]
fn validate_catches_method_map_drift() {
    let temporary = tempdir().expect("temporary directory");
    let project = temporary.path().join("drift");
    let path = project.to_str().expect("UTF-8 path");

    cargo_bin_cmd!("sfk")
        .args(["init", path])
        .assert()
        .success();
    cargo_bin_cmd!("sfk")
        .args(["validate", path])
        .assert()
        .success();

    let method = project.join(".saas-founder-kit/guides/methods/fermi.md");
    let content = fs::read_to_string(&method).expect("read method");
    fs::write(
        &method,
        content.replace("Order-of-magnitude first", "Guess loudly"),
    )
    .expect("edit method");

    cargo_bin_cmd!("sfk")
        .args(["validate", path])
        .assert()
        .failure()
        .stdout(predicate::str::contains(
            "[FAIL] methods-map: method map drifted",
        ));
}

#[test]
fn second_init_is_rejected() {
    let temporary = tempdir().expect("temporary directory");
    let project = temporary.path().join("once");

    cargo_bin_cmd!("sfk")
        .args(["init", project.to_str().expect("UTF-8 path")])
        .assert()
        .success();
    cargo_bin_cmd!("sfk")
        .args(["init", project.to_str().expect("UTF-8 path")])
        .assert()
        .failure()
        .stderr(predicate::str::contains("already initialized"));
}
