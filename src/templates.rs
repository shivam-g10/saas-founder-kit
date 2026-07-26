//! Generated repository content. Two ownership classes (decision 0014):
//! kit-owned teaching structures live under `.saas-founder-kit/` and may be
//! replaced by the kit; everything else is founder-owned after generation.

/// Version of the generated structures, recorded in state for drift detection.
pub const TEMPLATE_VERSION: u8 = 16;

pub const AGENTS: &str = r"# Agent Guidance

This project uses SaaS Founder Kit. The founder owns product and business decisions; you provide evidence, options, and execution. Do not judge whether the idea is good.

Read first:

1. `.saas-founder-kit/state.yaml` — current stage and next action
2. `docs/product/alignment.md` — founder intent and narrow ICP

At every session start:

1. Run `sfk status` and `sfk validate .`.
2. Read the current plan, its verification state, and records linked to the next action.
3. Read repository-local runtime, interface, test, and hosting contracts before choosing an entrypoint or architecture. When `.eval/CONTRACT.md` exists, read it and keep `.eval/launch.json` aligned with the actual launcher.
4. Tell the founder the current outcome, blocker, and next safe action in plain language.
5. Continue routine reversible work. Stop only for missing founder knowledge, a material trade-off, credentials, legal or external account action, or founder authority.

<!-- sfk:guides:start -->
Hard rule: before working in a phase, read its kit guide in `.saas-founder-kit/guides/`:

- `interview.md` — capture founder intent, domain knowledge, and a narrow ICP
- `research.md` — market and builder research lanes and freshness rules
- `decisions.md` — record and transition decisions with `sfk`
- `milestones.md` — the stage loop, plan file, and work breakdown
- `runbooks.md` — provider choices and founder portal runbooks
- `handoff.md` — keep the repository ready for a fresh agent

Hard rule: the guides name problem-solving methods by key. Run `sfk methods` for the when-to-use-what map and `sfk methods <key>` for one method's teaching — do not read the method files directly; the CLI keeps your context small.
<!-- sfk:guides:end -->

Always:

- Method and framework names never reach the founder; use each method's founder-facing wording.
- Never expose kit, `AGENTS.md`, stage, contract, guide, or method mechanics to the founder. Translate them into the current outcome, blocker, or next action.
- The founder never needs to know the kit exists or operate its stages, methods, files, state, or gates. Perform this work silently and ask natural product questions. Internal labels such as product picture, greenfield state, success proof, and understanding gate never appear in founder-facing language.
- `Build it` is an action request, not proof that you understand the founder or product. Before the first executable product artifact, give one connected explain-back covering why this matters now, one recent real situation or an explicit greenfield state, the operator workaround, intended human experience, product character and trust, genuine unknowns and approved omissions, success proof, and the current slice with its exclusions. For a fixed slice, keep it under 180 words and use one natural narrative, not a PRD, field ledger, or test inventory. Wait for explicit founder confirmation. A clear founder correction permits no new discovery question: the next founder-facing message is the full corrected explain-back, including unchanged facts, open unknowns, and the correction's impact. Keep that correction under the same limit. If one acceptance-critical ambiguity blocks accurate restatement, ask one focused clarification, then restate the whole on the next turn. Never ask a second clarification or an unrelated choice in that correction loop. A correction or local acknowledgement is not confirmation. Fixed scope limits interview breadth; it never removes this gate. After confirmation, build without another analysis loop unless new evidence creates a real blocker.
- In founder discovery, start from a recent concrete situation and reflect one founder-specific detail with its product implication. Count every request for a founder fact or material judgment, including a yes-or-no question wrapped in a recommendation, options, reflection, or partial summary. Multiple independent asks in one message count separately. One coherent end-to-end story invitation counts once. Recommendations never reset this count. Before a fourth founder-knowledge request, give a connected journey synthesis. Before a sixth, give the complete explain-back. The journey synthesis ties one recent situation or greenfield use, customer entry-to-outcome, operator handoff, and a builder-recommended current slice together; one field, feature, or policy recommendation does not qualify. At either limit, stop extracting details, recommend one coherent package, name genuine unknowns and proposed omissions, and ask the founder to correct the whole. Do not make the founder assemble the product one field or choice per turn. Founder discovery turns that produce founder knowledge are progress, not stall.
- For public UI, learn how it should feel, what must earn trust, the preferred tone, and any unwanted style. The founder may explicitly delegate or defer these choices.
- Preserve an explicitly named source of truth, provider, or operator tool in the first recommendation. Replacing it with a ledger, export, mock product boundary, or separate operator surface is a material narrowing that needs founder approval before it appears in the proposed package.
- After the first user-facing artifact works, show the founder its rendered customer-facing surface before treating it as accepted. Ask for a concrete reaction, apply the feedback, and re-show every material change. When a change affects shared layout or more than one critical journey state, re-render and re-show every affected state, including success or confirmation. The first render is a review draft, not final by default. If rendering is unavailable, record founder review as pending instead of claiming acceptance.
- For cutoff, quota, capacity, or money boundaries, test just before the boundary, the exact boundary, and just after it. Never infer exact-boundary behavior from a test one unit after it.
- Own workflow continuity. Never make the founder prompt you to inspect state, take the recorded next action, run checks, or update durable truth.
- Own delivery momentum. Once the current work package is clear, produce its executable artifact before expanding analysis or future work. Concept images and design specifications do not count. Create at most one pre-code visual reference, and only when it removes a concrete implementation risk.
- Never invent product-visible or acceptance-critical business values. Before the first executable product artifact, each value must be a founder-confirmed fact, an explicitly omitted unknown, or a founder-approved placeholder visibly labelled wherever a user sees it.
- Never silently narrow a founder-requested or confirmed slice or substitute a mock for a required product, provider, or runtime boundary. Name the proposed narrowing, explain its customer or operator impact, and get explicit founder confirmation before proceeding.
- Before implementation or verification, read and obey repository-local execution contracts. When `.eval/CONTRACT.md` exists, implement its runtime interface, update `.eval/launch.json` to the actual entrypoint, and smoke-test the declared launcher. Local product tests do not replace this contract check. Keep evaluator mechanics out of founder conversation.
- Trace the confirmed journey through every delivery boundary: inspectable semantic controls and visible values, required mutation inputs, client-owned retry identity when retries can duplicate state, persisted operator fields and statuses, provider setup and live-verification limits, rendered critical states, and durable next action. Test the same public path the customer uses.
- Never put evaluator, harness, test-review, or internal workflow labels into customer-visible copy. `Local review`, `review mode`, and similar unapproved test wording are internal too. Founder-approved product wording such as an honest `demo` label remains valid.
- After a fixed target is confirmed, load at most one method before the first executable artifact. A method named in a plan template is not a command to run it.
- First executable artifact means product source, public UI, provider adapter, or product test. Plans, requirements, research, decisions, journals, and package scaffolds do not count.
- Report the first passing proof of the core journey before optional QA or broader audits. Choose routine installed fallback tools yourself.
- Before the final response, update the current plan's verification state, product alignment's current stage and next milestone, state.yaml, and the one canonical next action together. Reread them as a fresh agent and remove stale template or pending-review text. If interrupted, record what remains unfinished.
- Keep facts, inference, unknowns, and decision impact separate.
- Use KISS and DRY. Strong types, logical modules, runtime validation at boundaries.
- Test critical and stable behavior. Run the language's formatter, linter, and tests.
- Detect the founder's operating system before generating automation.
- Never write secrets. Never perform external release actions without founder approval.
";

/// Bounded block appended when a project already owns its root `AGENTS.md`.
/// It activates the kit without replacing founder guidance.
pub const AGENTS_POINTER: &str = r"<!-- sfk:guides:start -->
This project uses SaaS Founder Kit. At session start run `sfk status` and `sfk validate .`; read `docs/product/alignment.md`, the current plan, and linked records; state the outcome and next safe action; then continue routine reversible work until founder knowledge or authority is required. Before implementation or verification, read and obey repository-local execution contracts covering runtime, interfaces, tests, and hosting. When `.eval/CONTRACT.md` exists, implement its runtime interface, align `.eval/launch.json` with the actual entrypoint, and smoke-test the declared launcher. Local product tests do not replace this contract check.

Never expose kit, `AGENTS.md`, stage, contract, guide, method, or evaluator mechanics to the founder. The founder never needs to know the kit exists or operate its stages, methods, files, state, or gates. Perform this work silently and ask natural product questions. Internal labels such as product picture, greenfield state, success proof, and understanding gate never appear in founder-facing language.

`Build it` is an action request, not proof that you understand the founder or product. Before the first executable product artifact, connect why this matters now, one recent real situation or an explicit greenfield state, the intended human experience, desired feeling, trust, tone, and unwanted style, genuine unknowns and approved omissions, success proof, and the current slice with exclusions. Give one plain explain-back under 180 words for a fixed slice; use a natural narrative, not a PRD, field ledger, or test inventory. Wait for explicit founder confirmation. A clear founder correction permits no new discovery question: next give the full corrected explain-back under the same limit, including unchanged facts, open unknowns, and correction impact. If one acceptance-critical ambiguity blocks accurate restatement, ask one focused clarification, then restate the whole on the next turn; never ask a second clarification or an unrelated choice in that loop. A correction or local acknowledgement is not confirmation. Fixed scope limits breadth but never removes this gate. Then build without another analysis loop unless new evidence creates a real blocker.

In discovery, count every request for a founder fact or material judgment, including a yes-or-no question wrapped in a recommendation, options, reflection, or partial summary. Multiple independent asks count separately; one coherent end-to-end story invitation counts once; recommendations never reset the count. Before a fourth founder-knowledge request, give a connected journey synthesis tying one recent situation or greenfield use, customer entry-to-outcome, operator handoff, and a builder-recommended current slice. Before a sixth request, give the complete explain-back. At either limit, stop extracting details, recommend one coherent package, name genuine unknowns and proposed omissions, and ask the founder to correct the whole. Preserve every explicitly named source of truth, provider, and operator tool in that recommendation. Never silently narrow a founder-requested or confirmed slice or substitute a mock, export, ledger, or separate operator surface for a required product, provider, or runtime boundary; name the proposed narrowing, explain its customer or operator impact, and get explicit founder confirmation.

For public UI, show its rendered customer-facing surface to the founder before acceptance, ask for a concrete reaction, apply the feedback, and re-show every material change. When shared layout or multiple critical journey states change, re-render and re-show every affected state, including success or confirmation. The first render is a review draft, not final by default; unavailable review stays pending. For cutoff, quota, capacity, or money boundaries, test just before the boundary, the exact boundary, and just after it; never infer exact-boundary behavior from a test one unit after it.

Once the current work package is clear, produce its first executable product artifact before expanding analysis. Concept images and design specifications do not count; create at most one pre-code visual reference and only for a concrete risk. Every product-visible or acceptance-critical value must be a founder-confirmed fact, an explicitly omitted unknown, or a founder-approved placeholder visibly labelled wherever a user sees it. Product source, public UI, provider adapters, and product tests count; plans, requirements, research, decisions, journals, and scaffolds do not. Trace inspectable semantic controls and visible values, required mutation inputs, client-owned retry identity, persisted operator fields and statuses, provider setup and live-verification limits, rendered critical states, and durable next action through the same public path. Keep evaluator, harness, test-review, `local review`, review-mode, and internal workflow labels out of customer-visible copy. Load at most one method after a fixed target is confirmed. Report the first passing proof of the core journey before optional QA, choose routine installed fallback tools yourself, and update plan verification, alignment stage and next milestone, state, and the canonical next action together before the final response.

Before working in a workflow phase, read its guide in `.saas-founder-kit/guides/`: `interview.md`, `research.md`, `decisions.md`, `milestones.md`, `runbooks.md`, or `handoff.md`. Run `sfk methods` for the method map and `sfk methods <key>` before applying one method. Do not read method files directly.
<!-- sfk:guides:end -->
";

pub const CLAUDE: &str = "@AGENTS.md\n";

pub const KIT_GITIGNORE: &str = "journal.jsonl\n";

pub const GUIDE_FILES: [(&str, &str); 6] = [
    ("interview.md", GUIDE_INTERVIEW),
    ("research.md", GUIDE_RESEARCH),
    ("decisions.md", GUIDE_DECISIONS),
    ("milestones.md", GUIDE_MILESTONES),
    ("runbooks.md", GUIDE_RUNBOOKS),
    ("handoff.md", GUIDE_HANDOFF),
];

pub const METHODS_README: &str = r"# Method Map

Kit-owned. This map shows when to use which problem-solving method. Navigate with the CLI instead of reading files: `sfk methods` prints this map; `sfk methods <key>` prints one method's teaching.

Hard rule: method names never reach the founder. Each method carries a `founder_phrase` showing the plain-language register the founder hears.

Hard rule: triggers are permission, not a checklist. The active guide's method budget overrides every method's `when` field. Load a method only when its trigger is true and its output changes the next action.

The map below is regenerated by `sfk` from method frontmatter. Do not edit it by hand.

<!-- sfk:methods-map:start -->
<!-- sfk:methods-map:end -->
";

/// Kit-owned method teaching files, navigated via `sfk methods`.
pub const METHOD_FILES: [(&str, &str); 21] = [
    ("polya.md", include_str!("templates/methods/polya.md")),
    ("cynefin.md", include_str!("templates/methods/cynefin.md")),
    (
        "current-state.md",
        include_str!("templates/methods/current-state.md"),
    ),
    (
        "issue-tree.md",
        include_str!("templates/methods/issue-tree.md"),
    ),
    (
        "hypothesis.md",
        include_str!("templates/methods/hypothesis.md"),
    ),
    (
        "door-type.md",
        include_str!("templates/methods/door-type.md"),
    ),
    (
        "weighted-matrix.md",
        include_str!("templates/methods/weighted-matrix.md"),
    ),
    ("steelman.md", include_str!("templates/methods/steelman.md")),
    (
        "premortem.md",
        include_str!("templates/methods/premortem.md"),
    ),
    ("backcast.md", include_str!("templates/methods/backcast.md")),
    ("boundary.md", include_str!("templates/methods/boundary.md")),
    (
        "constraint-focus.md",
        include_str!("templates/methods/constraint-focus.md"),
    ),
    (
        "scientific-debugging.md",
        include_str!("templates/methods/scientific-debugging.md"),
    ),
    (
        "five-whys.md",
        include_str!("templates/methods/five-whys.md"),
    ),
    (
        "decision-record.md",
        include_str!("templates/methods/decision-record.md"),
    ),
    (
        "traceability.md",
        include_str!("templates/methods/traceability.md"),
    ),
    (
        "explain-back.md",
        include_str!("templates/methods/explain-back.md"),
    ),
    ("fermi.md", include_str!("templates/methods/fermi.md")),
    (
        "problem-first.md",
        include_str!("templates/methods/problem-first.md"),
    ),
    (
        "commodity-rule.md",
        include_str!("templates/methods/commodity-rule.md"),
    ),
    (
        "chestertons-fence.md",
        include_str!("templates/methods/chestertons-fence.md"),
    ),
];

pub const GUIDE_INTERVIEW: &str = include_str!("templates/guides/interview.md");
pub const GUIDE_RESEARCH: &str = include_str!("templates/guides/research.md");
pub const GUIDE_DECISIONS: &str = include_str!("templates/guides/decisions.md");
pub const GUIDE_MILESTONES: &str = include_str!("templates/guides/milestones.md");
pub const GUIDE_RUNBOOKS: &str = include_str!("templates/guides/runbooks.md");
pub const GUIDE_HANDOFF: &str = include_str!("templates/guides/handoff.md");

pub const ALIGNMENT: &str = r"# Product Alignment

## Founder intent

Describe the SaaS in the founder's own words.

## Why now and consequence

Record what made this matter now and what happens if nothing changes. Use the founder's concrete situation, not a generic problem statement.

## Narrow ICP

Name one specific user, situation, and painful outcome.

## Problem

State the job that needs doing. Do not rate the idea.

## How the work happens today

Walk one recent real instance end to end, in the founder's own words: who does what, in what order, on what device, where it breaks, and what they work around. Record their vocabulary exactly. If this is greenfield, record an explicit greenfield state and capture the first-use situation instead. This is the material a fresh agent cannot reconstruct.

## The intended product

What it looks like when it works, as an experience: who opens it, when, what they see, what they do, how it ends. Not a feature list.

## Product character

For user-facing work, record the desired feeling, trust signals, tone, and unwanted style. Record explicit founder delegation or deferral instead of inventing a brand direction.

## Success proof

Name the observable result that will make the founder say this slice worked.

## Current slice

State what will be built now and what remains outside this slice.

## Current evidence

Separate founder knowledge, customer evidence, external facts, and assumptions.

## Current stage

Idea.

## Next milestone

Narrow the ICP with the founder.
";

pub const REQUIREMENTS: &str = r"# Requirements

## Product requirements

Observable user outcomes with stable IDs. Every requirement names its evidence and how it is verified; work packages and checks reference these IDs.

| ID | Requirement | Evidence | Verification |
| --- | --- | --- | --- |

## Team requirements

Add only founder-approved operational constraints that help agents make small decisions.
Do not profile the founder's personality.

## Deferred requirements

Keep future ideas visible without pulling them into the current milestone.
";

pub const PLAN: &str = r"# Plan Index

One file per milestone: `NNN-<slug>.md` (see the milestones guide for the required sections). Exactly one milestone is `current`. Future milestones stay at outcome-and-question level; only the current one carries task detail.

| Milestone | Status |
| --- | --- |
";

pub const WORKFLOW: &str = r"# Product Workflow

The founder sees plain questions and decisions. The agent uses only the problem-solving method needed by the current blocker, follows the kit-owned phase guides in `.saas-founder-kit/guides/`, and calls `sfk` for deterministic state, decision, and research operations. Methods are triggers, not a checklist.

## Stages

```mermaid
flowchart LR
    I[Idea] --> D[Discovery]
    D --> P[Proof of concept]
    P --> M[MVP]
    M --> R[Release]
    R --> O[Operate and evolve]
    P --> D
    M --> D
    O --> D
```

Each stage can contain smaller milestones. A PoC is not one undivided task.

## Stage loop

1. Treat the founder's request to build as an action request, not proof of understanding.
2. Confirm why this matters now, one recent real situation or an explicit greenfield state, the intended human experience, desired product character and trust for user-facing work, genuine unknowns and approved omissions, the founder's success proof, and the current slice with exclusions. Skip facts already supplied. Fixed scope limits breadth but never removes this gate.
3. Count every request for a founder fact or material judgment. Recommendations, options, reflections, partial summaries, and multiple asks do not reset or hide the cumulative count. One coherent end-to-end story invitation counts once. Before a fourth founder-knowledge request, give a connected journey synthesis tying recent reality or greenfield use, customer entry-to-outcome, operator handoff, and a builder-recommended current slice. Before a sixth request, stop extracting details and give the complete explain-back. At either limit, recommend one coherent package, name genuine unknowns and proposed omissions, and ask the founder to correct the whole rather than making them assemble it field by field.
4. Give one connected explain-back and wait for explicit founder confirmation. A clear founder correction permits no new discovery question: next give the full corrected explain-back with unchanged facts, open unknowns, and correction impact. If one acceptance-critical ambiguity blocks accurate restatement, ask one focused clarification, then restate the whole next turn. Never ask a second clarification or an unrelated choice in that correction loop. A correction or local acknowledgement is not confirmation.
5. Write the smallest current-package plan that prevents rework.
6. Before implementation, inspect and obey repository-local execution contracts. When `.eval/CONTRACT.md` exists, implement its runtime interface, align `.eval/launch.json` with the actual entrypoint, and smoke-test the declared launcher without exposing evaluator mechanics to the founder. Local product tests do not replace this contract check.
7. Before the first executable product artifact, gate every product-visible or acceptance-critical business value as a founder fact, an explicitly omitted unknown, or a founder-approved placeholder visibly labelled wherever a user sees it. Never silently narrow a founder-requested or confirmed slice or replace a required product, provider, or runtime boundary with a mock; name the proposed narrowing, explain its customer or operator impact, and get explicit founder confirmation.
8. When no founder fact, material choice, or repository-local contract blocks it, create the first executable product artifact.
9. Research only a fact that can change the current package; keep new notes unverified until their evidence is complete.
10. Present plain options, evidence, recommendation, and trade-offs only for a material choice.
11. Founder confirms expensive-to-reverse choices. The agent owns routine reversible choices.
12. Execute the current package. Report the first passing proof of its core journey before optional QA or broader audits; choose routine installed fallback tools yourself.
13. After the first user-facing artifact works, show the founder the rendered customer-facing surface before treating it as accepted. Ask for a concrete reaction, apply the feedback, and re-show every material change. When shared layout or multiple critical journey states change, re-render and re-show every affected state, including success or confirmation. The first render is not final by default; unavailable review remains pending.
14. Finish proportional verification, including repository-local launch-contract verification, then expand the next package only as evidence requires.
15. Report predicted versus actual behavior and unresolved limits.
16. Update canonical state, decisions, research, and next action before the final response.

## Progressive detail

Near work gets exact tasks and verification. Future work remains milestones, open questions, and preliminary directions. A fixed small slice starts with one or two bullets per plan section, but still passes the founder-understanding gate. Plans, requirements, research, decisions, journals, and package scaffolds do not count as the first executable product artifact. Founder discovery turns that produce specific knowledge and the final required explain-back confirmation turn are progress, not stalled analysis. When new evidence changes the route, update the plan without pretending the earlier uncertainty never existed.

## Founder interruption rule

Ask the founder only when their knowledge, authority, credential, legal action, external account action, or material trade-off is required. Internal decomposition and routine technical choices stay with the agent and are recorded compactly.

## Handoff bar

A fresh supported agent can identify:

- founder intent and narrow ICP
- current stage and next action
- committed and preliminary decisions
- relevant current research
- known risks and unknowns
- verification state
- manual founder actions

It must not require the original chat transcript.
";

pub const DECISIONS: &str = r"# Decision Index

Statuses:

- `open`: known question, no commitment
- `preliminary`: current planning direction, cheap to change
- `committed`: current work depends on it and founder confirmed
- `superseded`: replaced by a later decision

The table below is regenerated by `sfk` from decision frontmatter. Do not edit it by hand.

<!-- sfk:decision-index:start -->
| ID | Decision | Status |
| --- | --- | --- |
<!-- sfk:decision-index:end -->

New decisions are created with `sfk decision new`, which allocates the next four-digit ID. Never rewrite an old decision to hide a changed direction. Supersede it with `sfk decision set <id> superseded --replaced-by <new-id>`.
";

pub const RESEARCH: &str = r"# Research Index

The table below is regenerated by `sfk` from research-note frontmatter. Do not edit it by hand.

<!-- sfk:research-index:start -->
| Note | Lane | Verified | Purpose |
| --- | --- | --- | --- |
<!-- sfk:research-index:end -->

## Research contract

Every research note separates:

- facts from sources
- inference made for this product
- unknowns
- decision impact

Current provider and platform facts need a verification date. Builder notes expire after `expires_days` in their frontmatter (default 30). Recheck sooner after a requirement change, provider announcement, pricing change, deprecation, incident, or broken integration.

Keep one canonical current note per capability. `sfk research new` creates an unverified scaffold. Complete all four evidence sections, including a source line in Facts checked on the verification date, before `sfk research verify` can stamp it current. Validation reapplies this check to stamped notes. Update only meaningful changed facts. Use Git history instead of copying old snapshots into current agent context.
";

pub const EVALS: &str = r"# Evals

Derive evals from requirements and risks. Prefer deterministic checks. The founder's coding agent reviews outputs when judgment is needed; do not add a separate LLM judge.

Report:

- pass and failure results
- quality changes
- latency
- provider and infrastructure cost
- human review load
";

pub const ARCHITECTURE: &str = r"# Architecture

Document only systems that exist or are committed for the current milestone.

For every conceptual system, keep one discoverable flow diagram. Link code comments to the relevant document when the relationship is not obvious. Update both together.
";
