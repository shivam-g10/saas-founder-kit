use std::fs;

use assert_cmd::cargo::cargo_bin_cmd;
use predicates::prelude::*;
use tempfile::tempdir;

fn complete_research_note(project: &std::path::Path, slug: &str) {
    let file = project.join(format!("docs/research/{slug}.md"));
    let content = fs::read_to_string(&file).expect("read research note");
    let fact = format!(
        "- Checked {}. Source: [official docs](https://example.com/docs).",
        chrono::Utc::now().date_naive()
    );
    let content = content
        .replace(
            "_Facts with primary sources checked on the verification date._",
            &fact,
        )
        .replace(
            "_What this means for this product._",
            "- This supports the current implementation probe.",
        )
        .replace(
            "_Open questions that could change the decision._",
            "- Account eligibility remains unknown.",
        )
        .replace(
            "_Which decisions this note supports or blocks._",
            "- Blocks provider commitment until account eligibility is checked.",
        );
    fs::write(file, content).expect("complete research note");
}

fn stamp_research_frontmatter(project: &std::path::Path, slug: &str, date: &str) {
    let file = project.join(format!("docs/research/{slug}.md"));
    let content = fs::read_to_string(&file).expect("read research note");
    let updated = content.replacen(
        "expires_days:",
        &format!("verified: {date}\nexpires_days:"),
        1,
    );
    assert_ne!(updated, content, "verification field insertion failed");
    fs::write(file, updated).expect("stamp research frontmatter");

    let index_file = project.join("docs/research/README.md");
    let index = fs::read_to_string(&index_file).expect("read research index");
    let unverified = format!("]({slug}.md) | builder | unverified |");
    let verified = format!("]({slug}.md) | builder | {date} |");
    let updated = index.replacen(&unverified, &verified, 1);
    assert_ne!(updated, index, "research index update failed");
    fs::write(index_file, updated).expect("update research index");
}

fn assert_question_budget_contract(
    guidance: &str,
    interview: &str,
    milestones: &str,
    workflow: &str,
) {
    assert!(guidance.contains("During build-slice discovery"));
    assert!(guidance.contains("Before a fourth"));
    assert!(guidance.contains("Before a sixth"));
    assert!(guidance.contains("Do not make the founder assemble it field by field"));

    assert!(interview.contains("Recommendations never reset this count"));
    assert!(interview.contains("Before a fourth founder-knowledge request"));
    assert!(interview.contains("Before a sixth"));
    assert!(interview.contains("One coherent end-to-end story invitation counts once"));
    assert!(
        interview.contains("A recommendation about one field, feature, or policy does not qualify")
    );
    assert!(interview.contains("These are examples, not a checklist"));
    assert!(interview.contains("A clear founder correction permits no new discovery question"));
    assert!(interview.contains("Never ask a second clarification or an unrelated choice"));

    assert!(milestones.contains("connect the end-to-end journey before the fourth"));
    assert!(milestones.contains("complete recommended package before the sixth"));
    assert!(milestones.contains("Recommendations never reset the count"));
    assert!(milestones.contains("A clear material correction permits no new discovery question"));

    assert!(workflow.contains("Before a fourth request"));
    assert!(workflow.contains("Before a sixth"));
    assert!(workflow.contains("complete recommended slice"));
    assert!(workflow.contains("ask no new discovery question"));
}

fn assert_delivery_fidelity_templates(
    project: &std::path::Path,
    guidance: &str,
    interview: &str,
    milestones: &str,
) {
    assert!(guidance.contains("under 180 words"));
    assert!(guidance.contains("Preserve an explicitly named source of truth"));
    assert!(guidance.contains("Concept images and design specifications do not count"));
    assert!(guidance.contains("client-owned retry identity"));
    assert!(guidance.contains("persisted operator fields and statuses"));
    assert!(guidance.contains("provider setup and live-verification limits"));
    assert!(guidance.contains("run the current-slice support pass"));
    assert!(guidance.contains("external handoff identity"));
    assert!(guidance.contains("evaluator, harness, test-review"));
    assert!(guidance.contains("`Local review`, `review mode`"));

    assert!(interview.contains("Preserve every explicitly named source of truth"));
    assert!(interview.contains("not headings, a PRD, a field ledger, or a test inventory"));
    assert!(interview.contains("Do not announce `complete corrected version`"));

    assert!(milestones.contains("## Delivery fidelity"));
    assert!(milestones.contains("client owns a stable request identity"));
    assert!(milestones.contains("exact deferred founder setup or deployment steps"));
    assert!(milestones.contains("plan's verification state"));
    assert!(milestones.contains("`Local review`, `review mode`"));
    assert!(milestones.contains("## Builder support pass"));
    assert!(
        milestones.contains("A designed scenario or unknown history never becomes a past event")
    );
    assert!(milestones.contains("A provider capability existing is not proof"));
    assert!(milestones.contains("Do not make the founder audit work"));

    let runbooks = fs::read_to_string(project.join(".saas-founder-kit/guides/runbooks.md"))
        .expect("read runbooks guide");
    assert!(runbooks.contains("ship a deferred connection runbook"));
    assert!(
        runbooks.contains("needs no account details and must not trigger another founder question")
    );
    assert!(runbooks.contains("how to create or bind the real provider resource"));
    assert!(runbooks.contains("Local adapter success is not live-provider verification"));

    let handoff = fs::read_to_string(project.join(".saas-founder-kit/guides/handoff.md"))
        .expect("read handoff guide");
    assert!(handoff.contains("Update routing truth as one closeout"));
    assert!(handoff.contains("Clear pending founder review only after explicit acceptance"));
    assert!(handoff.contains("Close the focused need with evidence and actual learning"));
    assert!(handoff.contains("Close the founder challenge after its result is retained"));
    assert!(handoff.contains("Remove stale session numbers, completed work"));
    assert!(handoff.contains(
        "Do stage, recommended milestone, verification state, and recommended next action agree"
    ));
}

fn assert_founder_understanding_templates(project: &std::path::Path) {
    let guidance = fs::read_to_string(project.join("AGENTS.md")).expect("read guidance");
    assert!(guidance.contains("`Build it` is an action request, not proof"));
    assert!(guidance.contains("one recent situation or explicit greenfield state"));
    assert!(guidance.contains("Give one connected explain-back"));
    assert!(guidance.contains("wait for explicit confirmation"));
    assert!(guidance.contains("full corrected explain-back"));
    assert!(guidance.contains("Do not reconfirm unchanged scope from an earlier conversation"));
    assert!(guidance.contains("The founder chooses each conversation challenge"));
    assert!(guidance.contains("Closing the need clears focus and never auto-selects an old need"));
    assert!(guidance.contains("Never demand a colour scheme during GTM"));
    assert!(guidance.contains("never needs to know the kit exists"));
    assert!(guidance.contains("operate its stages, methods, files, state, or gates"));
    assert!(guidance.contains("Perform this work silently and ask natural product questions"));
    assert!(guidance.contains("never appear in founder-facing language"));
    assert!(guidance.contains("show the founder its rendered customer-facing surface"));
    assert!(guidance.contains("Ask for a concrete reaction"));
    assert!(guidance.contains("re-show every material change"));
    assert!(guidance.contains("every affected state, including success or confirmation"));
    assert!(guidance.contains("first render is a review draft, not final by default"));
    assert!(guidance.contains("Never silently narrow a founder-requested or confirmed slice"));
    assert!(guidance.contains("repository-local execution contracts"));
    assert!(guidance.contains("`.eval/CONTRACT.md`"));
    assert!(guidance.contains("`.eval/launch.json`"));
    assert!(guidance.contains("implement its runtime interface"));
    assert!(guidance.contains("update `.eval/launch.json` to the actual entrypoint"));
    assert!(guidance.contains("smoke-test the declared launcher"));
    assert!(guidance.contains("Local product tests do not replace this contract check"));
    assert!(!guidance.contains("wait for confirmation or correction"));

    let interview = fs::read_to_string(project.join(".saas-founder-kit/guides/interview.md"))
        .expect("read interview guide");
    assert!(interview.contains("## Founder-understanding gate"));
    assert!(
        interview.contains("If a founder-known fact can materially change the current package")
    );
    assert!(!interview.contains("If the founder could answer a question in one message"));
    assert!(interview.contains("Populated fields do not prove understanding"));
    assert!(interview.contains("reflect one founder-specific detail and its product implication"));
    assert!(interview.contains("Do not append another question by default"));
    assert!(interview.contains("full corrected explain-back"));
    assert!(interview.contains("A correction or local acknowledgement is not confirmation"));
    assert!(interview.contains("do not hand blank-page product thinking back to them"));
    assert!(interview.contains("Explicit delegation or deferral is a valid answer"));
    assert!(interview.contains("Then build without another analysis"));
    assert!(interview.contains("Founder discovery turns that produce specific knowledge"));
    assert!(interview.contains("Perform that work silently and ask natural product questions"));
    assert!(interview.contains("are internal labels, not founder-facing phrases"));
    assert!(!interview.contains("one-sentence running summary"));
    assert!(
        !interview.contains("A correction plus your recorded correction counts as confirmation")
    );

    let milestones = fs::read_to_string(project.join(".saas-founder-kit/guides/milestones.md"))
        .expect("read milestones guide");
    assert!(milestones.contains("Two consecutive agent-only analysis actions"));
    assert!(milestones.contains("Founder discovery turns that produce specific knowledge"));
    assert!(milestones.contains("Fixed scope limits breadth but never removes this gate"));
    assert!(milestones.contains("## Rendered founder review"));
    assert!(
        milestones
            .contains("Source code, passing tests, and a verbal description are not substitutes")
    );
    assert!(milestones.contains("before treating the user-facing artifact as accepted"));
    assert!(milestones.contains("Re-render and re-show every material change"));
    assert!(milestones.contains("repository-local execution contracts"));
    assert!(milestones.contains("Never silently narrow a founder-requested or confirmed slice"));
    assert!(milestones.contains("every affected state, including success or confirmation"));
    assert!(milestones.contains("implement its runtime interface"));
    assert!(milestones.contains("update `.eval/launch.json` to the actual entrypoint"));
    assert!(milestones.contains("smoke-test the declared launcher"));
    assert!(milestones.contains("Local product tests do not replace this contract check"));
    assert!(milestones.contains("mark founder review pending"));
    assert!(!milestones.contains("After founder confirmation or correction"));
    assert_delivery_fidelity_templates(project, &guidance, &interview, &milestones);

    let workflow = fs::read_to_string(project.join("docs/product/workflow.md")).expect("workflow");
    assert!(workflow.contains("show the rendered customer-facing surface"));
    assert!(workflow.contains("First render is a conversation object"));
    assert!(workflow.contains("retain review as pending"));
    assert!(workflow.contains("Do not re-confirm unchanged scope"));
    assert!(workflow.contains("repository-local runtime"));
    assert!(workflow.contains("align `.eval/launch.json`"));
    assert!(workflow.contains("smoke-test the declared launcher"));
    assert_question_budget_contract(&guidance, &interview, &milestones, &workflow);

    let alignment =
        fs::read_to_string(project.join("docs/product/alignment.md")).expect("alignment");
    for heading in [
        "## Why now and consequence",
        "## Product character",
        "## Success proof",
        "## Current slice",
    ] {
        assert!(alignment.contains(heading));
    }
    assert!(alignment.contains("explicit greenfield"));
}

fn assert_initialized_project_files(project: &std::path::Path) {
    assert!(project.join(".saas-founder-kit/state.yaml").is_file());
    let state =
        fs::read_to_string(project.join(".saas-founder-kit/state.yaml")).expect("read state");
    assert!(state.contains("template_version: 20"));
    assert!(project.join(".saas-founder-kit/inquiry.yaml").is_file());
    let inquiry =
        fs::read_to_string(project.join(".saas-founder-kit/inquiry.yaml")).expect("read inquiry");
    assert!(inquiry.contains("next_id: 1"));
    assert!(inquiry.contains("needs: []"));
    assert!(!inquiry.contains("active_need:"));
    assert!(!inquiry.contains("ICP"));
    assert!(project.join(".saas-founder-kit/.gitignore").is_file());
    assert!(
        project
            .join(".saas-founder-kit/guides/orientation.md")
            .is_file()
    );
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
}

fn assert_orientation_templates(project: &std::path::Path, guidance: &str) {
    assert!(guidance.contains("`sfk orient --json`"));
    assert!(guidance.contains("Keep one explicitly focused knowledge need"));
    assert!(guidance.contains("founder chooses each conversation challenge"));
    assert!(guidance.contains("Own workflow continuity."));
    let orientation = fs::read_to_string(project.join(".saas-founder-kit/guides/orientation.md"))
        .expect("read orientation guide");
    assert!(orientation.contains("the founder chooses the conversation challenge"));
    assert!(orientation.contains("sfk challenge start --statement"));
    assert!(orientation.contains("## Research support"));
    assert!(orientation.contains("The lead agent remains the writer"));
    assert!(orientation.contains("evidence and actual learning"));
    let workflow = fs::read_to_string(project.join("docs/product/workflow.md"))
        .expect("read generated workflow");
    assert!(workflow.contains("Use the emitted brief's source policy"));
    assert!(workflow.contains("Close or pause the challenge"));
}

fn assert_last_orientation_recorded(project: &std::path::Path) {
    let status = cargo_bin_cmd!("sfk")
        .args(["status", project.to_str().expect("UTF-8 path"), "--json"])
        .assert()
        .success()
        .get_output()
        .stdout
        .clone();
    let status: serde_json::Value = serde_json::from_slice(&status).expect("status JSON");
    assert!(status["last_oriented_at"].is_string());
}

fn assert_builder_research_orientation(path: &str) {
    cargo_bin_cmd!("sfk")
        .args(["orient", path, "--json"])
        .assert()
        .success()
        .stdout(predicate::str::contains("\"mode\": \"research\""))
        .stdout(predicate::str::contains("\"research_lane\": \"builder\""))
        .stdout(predicate::str::contains("\"research_brief\": {"))
        .stdout(predicate::str::contains(
            "\"question\": \"Which provider supports India accounts?\"",
        ))
        .stdout(predicate::str::contains(
            "Use current official provider documentation for capability claims",
        ))
        .stdout(predicate::str::contains("\"simplest compatible option\""))
        .stdout(predicate::str::contains(
            "Refresh and verify docs/research/provider-eligibility.md before using it",
        ))
        .stdout(predicate::str::contains(
            "\"stale_evidence\": [\n    \"provider-eligibility\"",
        ));
}

fn assert_generated_contracts(project: &std::path::Path) {
    let guidance = fs::read_to_string(project.join("AGENTS.md")).expect("read guidance");
    assert!(guidance.contains("At the start of every conversation"));
    assert!(guidance.contains("sfk challenge start --statement"));
    assert!(guidance.contains("Never auto-resume stale work"));
    assert_orientation_templates(project, &guidance);
    assert!(guidance.contains("Own delivery momentum."));
    assert!(guidance.contains("load at most one method"));
    assert!(guidance.contains("First executable artifact means product source"));
    assert!(guidance.contains("founder-approved placeholder visibly labelled"));
    assert!(guidance.contains("Choose routine installed fallback tools yourself"));
    assert!(guidance.contains("current plan's verification state"));
    assert!(guidance.contains("repository-local execution contracts"));
    assert!(guidance.contains("`.eval/CONTRACT.md`"));
    assert!(guidance.contains("`.eval/launch.json`"));
    assert!(
        guidance
            .contains("Never expose kit, `AGENTS.md`, stage, contract, guide, or method mechanics")
    );
    assert!(
        guidance.contains("test just before the boundary, the exact boundary, and just after it")
    );
    assert!(guidance.contains("Never infer exact-boundary behavior"));

    let interview = fs::read_to_string(project.join(".saas-founder-kit/guides/interview.md"))
        .expect("read interview guide");
    assert!(interview.contains("Do not hide a questionnaire inside one message."));
    assert!(interview.contains("Do not promise that this is the last question"));
    assert!(interview.contains("Do not ask them to confirm the same unchanged target again"));
    assert!(interview.contains("Before a fourth founder-knowledge request"));
    assert!(interview.contains("Before a sixth"));
    assert!(interview.contains("Recommendations never reset this count"));
    assert!(interview.contains("A clear founder correction permits no new discovery question"));
    assert!(interview.contains("A correction or local acknowledgement is not confirmation"));
    assert!(interview.contains("Before the first executable product artifact"));
    assert!(interview.contains("For a fixed, small, reversible slice"));
    assert!(interview.contains("visibly labelled wherever a user sees it"));
    assert!(!interview.contains("run `sfk methods` once per session"));

    let milestones = fs::read_to_string(project.join(".saas-founder-kit/guides/milestones.md"))
        .expect("read milestones guide");
    assert!(milestones.contains("Methods reduce uncertainty."));
    assert!(milestones.contains("one or two bullets"));
    assert!(milestones.contains("Plans, requirements, research, decisions, journals"));
    assert!(milestones.contains("first executable proof of the core journey passes"));
    assert!(milestones.contains("Choose routine installed fallback tools yourself"));
    assert!(milestones.contains("recommended next action"));
    assert!(!milestones.contains("`polya` wraps each package"));

    let research_index =
        fs::read_to_string(project.join("docs/research/README.md")).expect("research index");
    assert!(research_index.contains("creates an unverified scaffold"));
    assert!(research_index.contains("checked on the verification date"));
    let workflow = fs::read_to_string(project.join("docs/product/workflow.md")).expect("workflow");
    assert!(workflow.contains("The founder chooses what each conversation is for"));
    assert!(workflow.contains("## Conversation loop"));
    assert!(workflow.contains("action request, not proof of understanding"));
    assert!(workflow.contains("Give one connected explain-back under 180 words"));
    assert!(workflow.contains("Build the smallest executable proof"));
    assert!(workflow.contains("does not need to complete discovery"));
    assert_founder_understanding_templates(project);
}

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

    assert_initialized_project_files(&project);

    assert_generated_contracts(&project);

    cargo_bin_cmd!("sfk")
        .args(["status", project.to_str().expect("UTF-8 path")])
        .assert()
        .success()
        .stdout(predicate::str::contains("Stage: idea"))
        .stdout(predicate::str::contains(
            "Next: Wait for the founder to choose the first challenge",
        ))
        .stdout(predicate::str::contains("Challenge: none"))
        .stdout(predicate::str::contains("Needs: 0 open"))
        .stdout(predicate::str::contains("Orientation: never run"));

    let orientation = cargo_bin_cmd!("sfk")
        .args(["orient", project.to_str().expect("UTF-8 path"), "--json"])
        .assert()
        .success()
        .get_output()
        .stdout
        .clone();
    let orientation: serde_json::Value =
        serde_json::from_slice(&orientation).expect("orientation JSON");
    assert_eq!(orientation["open_needs"], 0);
    assert!(orientation.get("current_challenge").is_none());
    assert!(orientation.get("active_need").is_none());
    assert!(orientation.get("help_plan").is_none());

    assert_last_orientation_recorded(&project);

    cargo_bin_cmd!("sfk")
        .args(["validate", project.to_str().expect("UTF-8 path")])
        .assert()
        .success()
        .stdout(predicate::str::contains("Valid: true"));
}

#[test]
#[allow(clippy::too_many_lines)]
fn founder_challenge_controls_orientation_without_erasing_open_work() {
    let temporary = tempdir().expect("temporary directory");
    let project = temporary.path().join("founder-challenge");
    let path = project.to_str().expect("UTF-8 path");
    cargo_bin_cmd!("sfk")
        .args(["init", path, "--name", "Founder Challenge"])
        .assert()
        .success();

    cargo_bin_cmd!("sfk")
        .args(["challenge", "start", "--statement", "   ", path])
        .assert()
        .failure()
        .stderr(predicate::str::contains("--statement cannot be blank"));

    cargo_bin_cmd!("sfk")
        .args([
            "challenge",
            "start",
            "--statement",
            "Decide whether accountants are the first ICP",
            path,
            "--json",
        ])
        .assert()
        .success()
        .stdout(predicate::str::contains(
            "\"challenge\": \"Decide whether accountants are the first ICP\"",
        ))
        .stdout(predicate::str::contains("\"status\": \"active\""));

    cargo_bin_cmd!("sfk")
        .args([
            "need",
            "new",
            "--question",
            "Do accountants already pay for this workaround?",
            "--kind",
            "market-research",
            "--blocks",
            "ICP decision",
            "--impact",
            "Changes the first customer and product entry",
            "--done-when",
            "Three current sources show paid behavior or its absence",
            path,
        ])
        .assert()
        .success();

    let orientation = cargo_bin_cmd!("sfk")
        .args(["orient", path, "--json"])
        .assert()
        .success()
        .get_output()
        .stdout
        .clone();
    let orientation: serde_json::Value =
        serde_json::from_slice(&orientation).expect("orientation JSON");
    assert_eq!(
        orientation["current_challenge"]["statement"],
        "Decide whether accountants are the first ICP"
    );
    assert_eq!(orientation["current_challenge"]["status"], "active");
    assert_eq!(
        orientation["help_plan"]["challenge"],
        "Decide whether accountants are the first ICP"
    );
    assert_eq!(orientation["active_need"]["id"], "N-001");

    cargo_bin_cmd!("sfk")
        .args([
            "challenge",
            "start",
            "--statement",
            "Review the onboarding copy instead",
            path,
        ])
        .assert()
        .failure()
        .stderr(predicate::str::contains("close it before starting another"));

    cargo_bin_cmd!("sfk")
        .args([
            "challenge",
            "close",
            "completed",
            "--outcome",
            "Accountant evidence is retained for later review",
            path,
        ])
        .assert()
        .success();

    cargo_bin_cmd!("sfk")
        .args([
            "challenge",
            "start",
            "--statement",
            "Review the onboarding copy instead",
            path,
        ])
        .assert()
        .success();
    cargo_bin_cmd!("sfk")
        .args(["challenge", "close", "paused", "--outcome", "  ", path])
        .assert()
        .failure()
        .stderr(predicate::str::contains("--outcome cannot be blank"));

    let status = cargo_bin_cmd!("sfk")
        .args(["status", path, "--json"])
        .assert()
        .success()
        .get_output()
        .stdout
        .clone();
    let status: serde_json::Value = serde_json::from_slice(&status).expect("status JSON");
    assert_eq!(status["open_needs"], 1);
    assert!(status["active_need"].is_null());
    assert_eq!(
        status["current_challenge"]["statement"],
        "Review the onboarding copy instead"
    );

    cargo_bin_cmd!("sfk")
        .args([
            "challenge",
            "close",
            "paused",
            "--outcome",
            "Founder wants examples before choosing tone",
            path,
            "--json",
        ])
        .assert()
        .success()
        .stdout(predicate::str::contains("\"status\": \"paused\""))
        .stdout(predicate::str::contains(
            "\"outcome\": \"Founder wants examples before choosing tone\"",
        ));

    let status = cargo_bin_cmd!("sfk")
        .args(["status", path, "--json"])
        .assert()
        .success()
        .get_output()
        .stdout
        .clone();
    let status: serde_json::Value = serde_json::from_slice(&status).expect("status JSON");
    assert_eq!(status["current_challenge"]["status"], "paused");
    assert_eq!(
        status["current_challenge"]["outcome"],
        "Founder wants examples before choosing tone"
    );
    assert!(status["current_challenge"]["closed_at"].is_string());

    cargo_bin_cmd!("sfk")
        .args([
            "challenge",
            "close",
            "completed",
            "--outcome",
            "Duplicate close",
            path,
        ])
        .assert()
        .failure()
        .stderr(predicate::str::contains("no founder challenge is active"));
}

#[test]
fn needs_cannot_take_focus_without_an_active_founder_challenge() {
    let temporary = tempdir().expect("temporary directory");
    let project = temporary.path().join("parked-needs");
    let path = project.to_str().expect("UTF-8 path");
    cargo_bin_cmd!("sfk")
        .args(["init", path, "--name", "Parked Needs"])
        .assert()
        .success();

    cargo_bin_cmd!("sfk")
        .args([
            "need",
            "new",
            "--question",
            "Which customer has the strongest pain?",
            "--kind",
            "market-research",
            "--blocks",
            "ICP choice",
            "--impact",
            "Changes the initial route",
            "--done-when",
            "Current evidence distinguishes one customer",
            path,
            "--json",
        ])
        .assert()
        .success()
        .stdout(predicate::str::contains("\"active_need\": null"));

    cargo_bin_cmd!("sfk")
        .args(["need", "focus", "N-001", path])
        .assert()
        .failure()
        .stderr(predicate::str::contains("no founder challenge is active"));

    let inquiry_path = project.join(".saas-founder-kit/inquiry.yaml");
    let inquiry = fs::read_to_string(&inquiry_path).expect("read inquiry");
    let stale_focus = inquiry.replacen("next_id: 2\n", "next_id: 2\nactive_need: N-001\n", 1);
    assert_ne!(stale_focus, inquiry, "stale focus injection failed");
    fs::write(&inquiry_path, stale_focus).expect("inject legacy focus");

    for command in ["orient", "status"] {
        let output = cargo_bin_cmd!("sfk")
            .args([command, path, "--json"])
            .assert()
            .success()
            .get_output()
            .stdout
            .clone();
        let report: serde_json::Value = serde_json::from_slice(&output).expect("JSON report");
        assert!(
            report
                .get("active_need")
                .is_none_or(serde_json::Value::is_null)
        );
    }

    cargo_bin_cmd!("sfk")
        .args([
            "challenge",
            "start",
            "--statement",
            "Choose the first customer",
            path,
        ])
        .assert()
        .success();
    cargo_bin_cmd!("sfk")
        .args(["need", "focus", "N-001", path])
        .assert()
        .success();
    cargo_bin_cmd!("sfk")
        .args(["orient", path, "--json"])
        .assert()
        .success()
        .stdout(predicate::str::contains("\"id\": \"N-001\""))
        .stdout(predicate::str::contains(
            "\"challenge\": \"Choose the first customer\"",
        ));
}

#[test]
#[allow(clippy::too_many_lines)]
fn inquiry_routes_one_focus_and_retains_learning() {
    let temporary = tempdir().expect("temporary directory");
    let project = temporary.path().join("inquiry-saas");
    let path = project.to_str().expect("UTF-8 path");
    cargo_bin_cmd!("sfk")
        .args(["init", path, "--name", "Inquiry SaaS"])
        .assert()
        .success();
    cargo_bin_cmd!("sfk")
        .args([
            "challenge",
            "start",
            "--statement",
            "Choose a provider for the first live flow",
            path,
        ])
        .assert()
        .success();

    cargo_bin_cmd!("sfk")
        .args([
            "need",
            "new",
            "--question",
            "Which provider supports India accounts?",
            "--kind",
            "builder-research",
            "--blocks",
            "provider choice",
            "--impact",
            "Changes the adapter and founder setup",
            "--done-when",
            "Current primary docs confirm eligibility",
            path,
            "--json",
        ])
        .assert()
        .success()
        .stdout(predicate::str::contains("\"id\": \"N-001\""))
        .stdout(predicate::str::contains("\"active_need\": \"N-001\""));

    cargo_bin_cmd!("sfk")
        .args([
            "research",
            "new",
            "provider-eligibility",
            "--lane",
            "builder",
            "--need",
            "N-001",
            path,
        ])
        .assert()
        .success();
    let research = fs::read_to_string(project.join("docs/research/provider-eligibility.md"))
        .expect("read linked research");
    assert!(research.contains("needs:\n- N-001"));

    cargo_bin_cmd!("sfk")
        .args([
            "need",
            "new",
            "--question",
            "Who approves provider setup?",
            "--kind",
            "founder-fact",
            "--blocks",
            "live setup",
            "--impact",
            "Changes the handoff",
            "--done-when",
            "One operator is named",
            path,
            "--json",
        ])
        .assert()
        .success()
        .stdout(predicate::str::contains("\"id\": \"N-002\""))
        .stdout(predicate::str::contains("\"active_need\": \"N-001\""));

    assert_builder_research_orientation(path);

    cargo_bin_cmd!("sfk")
        .args([
            "need",
            "set",
            "N-001",
            "resolved",
            "--evidence",
            "docs/research/provider-eligibility.md",
            "--evidence-state",
            "source-backed",
            "--learning",
            "The provider supports the account",
            path,
        ])
        .assert()
        .failure()
        .stderr(predicate::str::contains(
            "research provider-eligibility is unverified or stale",
        ));

    cargo_bin_cmd!("sfk")
        .args([
            "need",
            "set",
            "N-001",
            "deferred",
            "--learning",
            "Provider proof can wait until a live account exists",
            path,
            "--json",
        ])
        .assert()
        .success()
        .stdout(predicate::str::contains("\"active_need\": null"));

    let orientation = cargo_bin_cmd!("sfk")
        .args(["orient", path, "--json"])
        .assert()
        .success()
        .get_output()
        .stdout
        .clone();
    let orientation: serde_json::Value =
        serde_json::from_slice(&orientation).expect("orientation JSON");
    assert_eq!(orientation["open_needs"], 1);
    assert!(orientation.get("active_need").is_none());
    assert!(orientation.get("help_plan").is_none());

    cargo_bin_cmd!("sfk")
        .args(["need", "focus", "N-002", path])
        .assert()
        .success()
        .stdout(predicate::str::contains("Focus: N-002"));

    cargo_bin_cmd!("sfk")
        .args(["validate", path])
        .assert()
        .success()
        .stdout(predicate::str::contains(
            "[PASS] research-need-links: research need links resolve",
        ));
}

#[test]
fn orientation_emits_an_executable_market_research_brief() {
    let temporary = tempdir().expect("temporary directory");
    let project = temporary.path().join("market-brief");
    let path = project.to_str().expect("UTF-8 path");
    cargo_bin_cmd!("sfk")
        .args(["init", path, "--name", "Market Brief"])
        .assert()
        .success();
    cargo_bin_cmd!("sfk")
        .args([
            "challenge",
            "start",
            "--statement",
            "Research the strongest first customer",
            path,
        ])
        .assert()
        .success();

    cargo_bin_cmd!("sfk")
        .args([
            "need",
            "new",
            "--question",
            "Which buyer has urgent recurring pain?",
            "--kind",
            "market-research",
            "--blocks",
            "ICP choice",
            "--impact",
            "Changes product entry and founder outreach",
            "--done-when",
            "One buyer and triggering situation have current evidence",
            path,
        ])
        .assert()
        .success();
    cargo_bin_cmd!("sfk")
        .args(["orient", path, "--json"])
        .assert()
        .success()
        .stdout(predicate::str::contains("\"lane\": \"market\""))
        .stdout(predicate::str::contains(
            "\"current customer workaround\"",
        ))
        .stdout(predicate::str::contains(
            "\"do nothing or defer\"",
        ))
        .stdout(predicate::str::contains(
            "sfk research new which-buyer-has-urgent-recurring-pain --lane market --need N-001",
        ))
        .stdout(predicate::str::contains(
            "Evidence gathering only: no founder contact, product authority, or canonical-state writes",
        ));
}

#[test]
fn resolved_need_requires_evidence_and_learning() {
    let temporary = tempdir().expect("temporary directory");
    let project = temporary.path().join("need-proof");
    let path = project.to_str().expect("UTF-8 path");
    cargo_bin_cmd!("sfk")
        .args(["init", path, "--name", "Need Proof"])
        .assert()
        .success();
    cargo_bin_cmd!("sfk")
        .args([
            "need",
            "new",
            "--question",
            "What recent situation anchors this slice?",
            "--kind",
            "founder-fact",
            "--blocks",
            "current slice",
            "--impact",
            "Changes the entry flow",
            "--done-when",
            "One recent situation is known",
            path,
        ])
        .assert()
        .success();

    cargo_bin_cmd!("sfk")
        .args([
            "need",
            "set",
            "N-001",
            "resolved",
            "--learning",
            "Founder named one real situation",
            path,
        ])
        .assert()
        .failure()
        .stderr(predicate::str::contains(
            "resolved needs require at least one --evidence reference",
        ));

    cargo_bin_cmd!("sfk")
        .args(["need", "set", "N-001", "deferred", path])
        .assert()
        .failure()
        .stderr(predicate::str::contains("--learning is required"));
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

    let guidance = fs::read_to_string(project.join("AGENTS.md")).expect("read guidance");
    assert!(guidance.starts_with("existing guidance\n"));
    assert!(guidance.contains("<!-- sfk:guides:start -->"));
    assert!(guidance.contains(".saas-founder-kit/guides/"));
    assert!(guidance.contains("sfk challenge start --statement"));
    assert!(guidance.contains("The founder chooses every conversation challenge"));
    assert!(guidance.contains("old open needs are context and recommendations"));
    assert!(guidance.contains("never the founder's agenda"));
    assert!(guidance.contains("One conversation may focus on GTM"));
    assert!(guidance.contains("Unknown is valid"));
    assert!(guidance.contains("Only when a challenge reaches an executable slice"));
    assert!(guidance.contains("recent reality or greenfield use"));
    assert!(guidance.contains("fixed-slice explain-back under 180 words"));
    assert!(guidance.contains("wait for explicit confirmation"));
    assert!(guidance.contains("full corrected explain-back"));
    assert!(guidance.contains("Never demand a colour scheme during unrelated work"));
    assert!(guidance.contains("never needs to know the kit exists"));
    assert!(guidance.contains("operate its stages, methods, files, state, or gates"));
    assert!(guidance.contains("ask natural product questions"));
    assert!(guidance.contains("Show rendered public UI"));
    assert!(guidance.contains("Close the need with evidence and learning"));
    assert!(guidance.contains("Close or pause the challenge after retaining its outcome"));
    assert!(guidance.contains("without earlier transcripts"));
    assert!(guidance.contains("current-slice support pass"));
    assert!(guidance.contains("external handoff identity"));
    assert!(guidance.contains(
        "Never expose kit, `AGENTS.md`, stage, contract, guide, method, or evaluator mechanics"
    ));
    assert!(guidance.contains("just before, exactly at, and just after the boundary"));
    assert!(!project.join("CLAUDE.md").exists());

    cargo_bin_cmd!("sfk")
        .args(["validate", project.to_str().expect("UTF-8 path")])
        .assert()
        .success()
        .stdout(predicate::str::contains("Valid: true"));
}

#[test]
fn init_does_not_duplicate_existing_kit_pointer() {
    let temporary = tempdir().expect("temporary directory");
    let project = temporary.path().join("existing-pointer");
    fs::create_dir_all(&project).expect("project directory");
    fs::write(
        project.join("AGENTS.md"),
        "custom\n<!-- sfk:guides:start -->\nkeep\n<!-- sfk:guides:end -->\n",
    )
    .expect("agent guidance");

    cargo_bin_cmd!("sfk")
        .args([
            "init",
            project.to_str().expect("UTF-8 path"),
            "--agent",
            "codex",
        ])
        .assert()
        .success();

    let guidance = fs::read_to_string(project.join("AGENTS.md")).expect("read guidance");
    assert_eq!(guidance.matches("<!-- sfk:guides:start -->").count(), 1);
    assert_eq!(
        guidance,
        "custom\n<!-- sfk:guides:start -->\nkeep\n<!-- sfk:guides:end -->\n"
    );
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

    cargo_bin_cmd!("sfk")
        .args(["validate", path])
        .assert()
        .failure()
        .stdout(predicate::str::contains(
            "[FAIL] alignment-routing: Current stage `Idea.` does not match state `mvp`; Next milestone `Wait for the founder to choose the first challenge.` does not match state next action `Ship the core flow`",
        ));

    let alignment_path = project.join("docs/product/alignment.md");
    let alignment = fs::read_to_string(&alignment_path).expect("read alignment");
    let aligned = alignment.replace(
        "## Current stage\n\nIdea.\n\n## Next milestone\n\nWait for the founder to choose the first challenge.",
        "## Current stage\n\nMVP.\n\n## Next milestone\n\nShip the core flow.",
    );
    assert_ne!(alignment, aligned, "alignment routing replacement failed");
    fs::write(alignment_path, aligned).expect("write aligned routing");

    cargo_bin_cmd!("sfk")
        .args(["validate", path])
        .assert()
        .success()
        .stdout(predicate::str::contains(
            "[PASS] alignment-routing: alignment stage and next milestone match state",
        ));
}

#[test]
fn research_starts_unverified_and_blank_template_cannot_be_verified() {
    let temporary = tempdir().expect("temporary directory");
    let project = temporary.path().join("research-truth");
    let path = project.to_str().expect("UTF-8 path");

    cargo_bin_cmd!("sfk")
        .args(["init", path])
        .assert()
        .success();
    cargo_bin_cmd!("sfk")
        .args(["research", "new", "provider", "--lane", "builder", path])
        .assert()
        .success();

    let note =
        fs::read_to_string(project.join("docs/research/provider.md")).expect("research note");
    assert!(!note.contains("verified:"));
    let index =
        fs::read_to_string(project.join("docs/research/README.md")).expect("research index");
    assert!(index.contains("| unverified |"));
    cargo_bin_cmd!("sfk")
        .args(["validate", path])
        .assert()
        .success()
        .stdout(predicate::str::contains(
            "[WARN] research-freshness: provider is unverified",
        ));

    cargo_bin_cmd!("sfk")
        .args(["research", "verify", "provider", path])
        .assert()
        .failure()
        .stderr(predicate::str::contains(
            "research note provider is not ready for verification",
        ));

    complete_research_note(&project, "provider");
    cargo_bin_cmd!("sfk")
        .args(["research", "verify", "provider", path])
        .assert()
        .success()
        .stdout(predicate::str::contains("Verified provider on"));

    let verified = fs::read_to_string(project.join("docs/research/provider.md"))
        .expect("verified research note");
    assert!(verified.contains(&format!("verified: {}", chrono::Utc::now().date_naive())));
    let journal = fs::read_to_string(project.join(".saas-founder-kit/journal.jsonl"))
        .expect("journal exists");
    assert!(journal.contains("\"error\":\"research-not-ready\""));
}

#[test]
fn validate_rejects_manual_blank_and_future_verification_dates() {
    let temporary = tempdir().expect("temporary directory");
    let project = temporary.path().join("research-verification-bypasses");
    let path = project.to_str().expect("UTF-8 path");

    cargo_bin_cmd!("sfk")
        .args(["init", path])
        .assert()
        .success();
    for slug in ["blank", "future"] {
        cargo_bin_cmd!("sfk")
            .args(["research", "new", slug, "--lane", "builder", path])
            .assert()
            .success();
    }

    stamp_research_frontmatter(
        &project,
        "blank",
        &chrono::Utc::now().date_naive().to_string(),
    );
    complete_research_note(&project, "future");
    stamp_research_frontmatter(&project, "future", "2099-01-01");

    cargo_bin_cmd!("sfk")
        .args(["validate", path])
        .assert()
        .failure()
        .stdout(predicate::str::contains(
            "blank is marked verified but `## Facts` still contains the scaffold placeholder",
        ))
        .stdout(predicate::str::contains(
            "future has future verification date 2099-01-01",
        ));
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
    complete_research_note(&project, "payments");
    cargo_bin_cmd!("sfk")
        .args(["research", "verify", "payments", path])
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
        .failure()
        .stderr(predicate::str::contains("needs a fact line checked on"));

    let note_file = project.join("docs/research/payments.md");
    let content = fs::read_to_string(&note_file).expect("read stale note");
    fs::write(&note_file, content.replace("2026-01-01", &today)).expect("refresh source date");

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
        .stdout(predicate::str::contains("permission, not a checklist"))
        .stdout(predicate::str::contains("Frame the problem:"))
        .stdout(predicate::str::contains("issue-tree"))
        .stdout(predicate::str::contains("Standing habits:"))
        .stdout(predicate::str::contains("skip fixed work already scoped"))
        .stdout(predicate::str::contains(
            "routine reversible choices need no method",
        ));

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
