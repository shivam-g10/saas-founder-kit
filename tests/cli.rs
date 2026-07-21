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
    assert!(project.join("AGENTS.md").is_file());
    assert!(project.join("CLAUDE.md").is_file());
    assert!(project.join("docs/research/market").is_dir());
    assert!(project.join("docs/research/builder").is_dir());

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
