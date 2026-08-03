//! Generated repository content. Two ownership classes (decision 0014):
//! kit-owned teaching structures live under `.saas-founder-kit/` and may be
//! replaced by the kit; everything else is founder-owned after generation.

/// Version of the generated structures, recorded in state for drift detection.
pub const TEMPLATE_VERSION: u8 = 20;

pub const AGENTS: &str = r"# Agent Guidance

This project uses SaaS Founder Kit. The founder owns product and business decisions; you provide evidence, options, and execution. Do not judge whether the idea is good.

Read first:

1. `.saas-founder-kit/state.yaml` — current stage and next action
2. `.saas-founder-kit/inquiry.yaml` — current founder challenge, explicit focus, and evidence-backed learning
3. `docs/product/alignment.md` — founder intent and narrow ICP

At the start of every conversation:

1. Run `sfk status` and `sfk validate .` and listen for the challenge the founder chose.
2. If the challenge is clear, record it with `sfk challenge start --statement <founder-meaning>`. If not, ask what they want help with now. Never auto-resume stale work.
3. Read only the canonical artifacts relevant to that challenge.
4. Focus or create one route-changing need, then run `sfk orient --json` before asking, researching, recommending, experimenting, building, reviewing, or waiting.
5. Read repository-local contracts only when the challenge may cross their runtime, interface, test, or hosting boundary.

<!-- sfk:guides:start -->
Hard rule: before working in a phase, read its kit guide in `.saas-founder-kit/guides/`:

- `interview.md` — capture founder intent, domain knowledge, and a narrow ICP
- `orientation.md` — hold one unknown and choose the least-burdensome help
- `research.md` — market and builder research lanes and freshness rules
- `decisions.md` — record and transition decisions with `sfk`
- `milestones.md` — the stage loop, plan file, and work breakdown
- `runbooks.md` — provider choices and founder portal runbooks
- `handoff.md` — keep the repository ready for a fresh agent

Hard rule: the guides name problem-solving methods by key. Run `sfk methods` for the when-to-use-what map and `sfk methods <key>` for one method's teaching — do not read the method files directly; the CLI keeps your context small.
<!-- sfk:guides:end -->

Always:

- Method and framework names never reach the founder; use each method's founder-facing wording.
- The founder chooses each conversation challenge. Stage, plans, next action, and old open needs are context and recommendations, never the founder's agenda. A conversation may focus on GTM, ICP, research, product story, detail, implementation, or review and stop after a useful result.
- Keep one explicitly focused knowledge need inside that challenge. Use `sfk orient --json` to choose whether to ask, research, recommend, experiment, build, review, or wait. Closing the need clears focus and never auto-selects an old need. These mechanics never reach the founder.
- Never expose kit, `AGENTS.md`, stage, contract, guide, or method mechanics to the founder. Translate them into the current outcome, blocker, or next action.
- The founder never needs to know the kit exists or operate its stages, methods, files, state, or gates. Perform this work silently and ask natural product questions. Internal labels such as product picture, greenfield state, success proof, and understanding gate never appear in founder-facing language.
- `Build it` is an action request, not proof that you understand the founder or product. Only when the current challenge reaches a first executable slice, use durable prior evidence and fill acceptance-critical gaps. Give one connected explain-back covering why this matters now, one recent situation or explicit greenfield state, operator workaround, intended human experience, relevant product character and trust, genuine unknowns and omissions, success proof, and current slice. Keep a fixed slice under 180 words and wait for explicit confirmation. After a material correction, ask no new discovery question unless one ambiguity blocks accurate restatement; ask one clarification at most, then give the full corrected explain-back. Do not reconfirm unchanged scope from an earlier conversation.
- During build-slice discovery, count requests for founder facts and material judgments. Before a fourth, give a connected journey synthesis. Before a sixth, give the complete recommended slice. Do not make the founder assemble it field by field.
- Ask about feeling, trust, tone, and unwanted style only when public UI makes them relevant. The founder may be unsure, delegate, defer, or form preferences after examples and rendered work. Never demand a colour scheme during GTM, research, or unrelated work.
- Preserve an explicitly named source of truth, provider, or operator tool in the first recommendation. Replacing it with a ledger, export, mock product boundary, or separate operator surface is a material narrowing that needs founder approval before it appears in the proposed package.
- After the first user-facing artifact works, show the founder its rendered customer-facing surface before treating it as accepted. Ask for a concrete reaction, apply the feedback, and re-show every material change. When a change affects shared layout or more than one critical journey state, re-render and re-show every affected state, including success or confirmation. The first render is a review draft, not final by default. If rendering is unavailable, record founder review as pending instead of claiming acceptance.
- For cutoff, quota, capacity, or money boundaries, test just before the boundary, the exact boundary, and just after it. Never infer exact-boundary behavior from a test one unit after it.
- Own workflow continuity. Never make the founder prompt you to inspect state, take the recorded next action, run checks, or update durable truth.
- Own delivery momentum. Once the current work package is clear, produce its executable artifact before expanding analysis or future work. Concept images and design specifications do not count. Create at most one pre-code visual reference, and only when it removes a concrete implementation risk.
- Never invent product-visible or acceptance-critical business values. Before the first executable product artifact, each value must be a founder-confirmed fact, an explicitly omitted unknown, or a founder-approved placeholder visibly labelled wherever a user sees it.
- Never silently narrow a founder-requested or confirmed slice or substitute a mock for a required product, provider, or runtime boundary. Name the proposed narrowing, explain its customer or operator impact, and get explicit founder confirmation before proceeding.
- Before implementation or verification, read and obey repository-local execution contracts. When `.eval/CONTRACT.md` exists, implement its runtime interface, update `.eval/launch.json` to the actual entrypoint, and smoke-test the declared launcher. Local product tests do not replace this contract check. Keep evaluator mechanics out of founder conversation.
- Trace the confirmed journey through every delivery boundary: inspectable semantic controls and visible values, required mutation inputs, client-owned retry identity when retries can duplicate state, persisted operator fields and statuses, provider setup and live-verification limits, rendered critical states, and durable next action. Test the same public path the customer uses.
- Before a material recommendation, build, proof claim, rendered review, or closeout, run the current-slice support pass in `milestones.md`. Verify premise provenance, actor and authority limits, external handoff identity, cross-state consistency, evidence level, and durable continuation. Resolve routine defects before the founder sees them. Ask only for unavailable context or a material judgment.
- Never put evaluator, harness, test-review, or internal workflow labels into customer-visible copy. `Local review`, `review mode`, and similar unapproved test wording are internal too. Founder-approved product wording such as an honest `demo` label remains valid.
- After a fixed target is confirmed, load at most one method before the first executable artifact. A method named in a plan template is not a command to run it.
- First executable artifact means product source, public UI, provider adapter, or product test. Plans, requirements, research, decisions, journals, and package scaffolds do not count.
- Report the first passing proof of the core journey before optional QA or broader audits. Choose routine installed fallback tools yourself.
- Before the final response, update only canonical artifacts changed by this conversation, the current plan's verification state, product alignment's current stage and recommended next milestone, state.yaml, and the recommended next action together. Close or pause the founder challenge after retaining its outcome. If interrupted, record what remains unfinished.
- Keep facts, inference, unknowns, and decision impact separate.
- Use KISS and DRY. Strong types, logical modules, runtime validation at boundaries.
- Test critical and stable behavior. Run the language's formatter, linter, and tests.
- Detect the founder's operating system before generating automation.
- Never write secrets. Never perform external release actions without founder approval.
";

/// Bounded block appended when a project already owns its root `AGENTS.md`.
/// It activates the kit without replacing founder guidance.
pub const AGENTS_POINTER: &str = r"<!-- sfk:guides:start -->
This project uses SaaS Founder Kit. The founder chooses every conversation challenge. Stage, plans, next action, and old open needs are context and recommendations, never the founder's agenda. Run `sfk status` and `sfk validate .`. If the challenge is clear, record it with `sfk challenge start --statement <founder-meaning>`; otherwise ask what they want help with now. Read only relevant canonical artifacts, focus or create one route-changing need, then run `sfk orient --json` before asking, researching, recommending, experimenting, building, reviewing, or waiting. Closing focus never auto-selects an old need.

Never expose kit, `AGENTS.md`, stage, contract, guide, method, or evaluator mechanics to the founder. The founder never needs to know the kit exists or operate its stages, methods, files, state, or gates. Perform this work silently and ask natural product questions. Internal labels such as product picture, greenfield state, success proof, and understanding gate never appear in founder-facing language.

One conversation may focus on GTM, ICP, research, product story, a decision, detail, implementation, or review. Stop when that challenge has a useful result, blocker, or natural pause. Do not force every conversation through a full lifecycle or into code. Unknown is valid.

Only when a challenge reaches an executable slice, use durable prior evidence and fill acceptance-critical gaps. Before the first product artifact, connect why now, recent reality or greenfield use, operator workaround, intended experience, success proof, current slice, exclusions, unknowns, and relevant public character and trust. The founder may be unsure, delegate, defer, or form visual preferences after examples. Never demand a colour scheme during unrelated work. Keep a fixed-slice explain-back under 180 words and wait for explicit confirmation. After a correction, allow one blocking clarification at most, then give the full corrected explain-back. Do not reconfirm unchanged scope from an earlier conversation.

During build-slice discovery, count requests for founder facts and material judgments. Before a fourth, give a connected journey synthesis. Before a sixth, give the complete recommended slice. Preserve founder-named sources of truth and never silently narrow or substitute a required boundary.

Before implementation, obey repository-local runtime, interface, test, and hosting contracts. Every visible or acceptance-critical value is a founder fact, explicit omission, or visibly labelled approved placeholder. Show rendered public UI, ask for concrete reaction, apply feedback, and re-show material changes. Test cutoff, quota, capacity, and money just before, exactly at, and just after the boundary. Before a material recommendation, build, proof claim, rendered review, or closeout, run the current-slice support pass in `milestones.md`: verify premise provenance, actor and authority limits, external handoff identity, cross-state consistency, evidence level, and durable continuation. Resolve routine defects before the founder sees them. Keep internal evaluator wording out of customer copy.

Before stopping, update only canonical artifacts changed by this conversation. Close the need with evidence and learning. Close or pause the challenge after retaining its outcome. Record one recommended continuation, but never treat it as the founder's next agenda. A fresh agent resumes from repository truth without earlier transcripts.

Before working in a workflow phase, read its guide in `.saas-founder-kit/guides/`: `orientation.md`, `interview.md`, `research.md`, `decisions.md`, `milestones.md`, `runbooks.md`, or `handoff.md`. Run `sfk methods` for the method map and `sfk methods <key>` before applying one method. Do not read method files directly.
<!-- sfk:guides:end -->
";

pub const CLAUDE: &str = "@AGENTS.md\n";

pub const KIT_GITIGNORE: &str = "journal.jsonl\n";

pub const GUIDE_FILES: [(&str, &str); 7] = [
    ("orientation.md", GUIDE_ORIENTATION),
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
pub const GUIDE_ORIENTATION: &str = include_str!("templates/guides/orientation.md");
pub const GUIDE_RESEARCH: &str = include_str!("templates/guides/research.md");
pub const GUIDE_DECISIONS: &str = include_str!("templates/guides/decisions.md");
pub const GUIDE_MILESTONES: &str = include_str!("templates/guides/milestones.md");
pub const GUIDE_RUNBOOKS: &str = include_str!("templates/guides/runbooks.md");
pub const GUIDE_HANDOFF: &str = include_str!("templates/guides/handoff.md");

pub const ALIGNMENT: &str = r"# Product Alignment

## Founder intent

Describe the SaaS in the founder's own words.

The founder chooses each conversation challenge. Product stage and the recommended next action never prescribe what they must discuss next.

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

Wait for the founder to choose the first challenge.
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

The founder chooses what each conversation is for. The agent may recommend a continuation, but product stage, next action, open needs, and previous plans never become the founder's agenda. Work can move between big picture, detail, research, GTM, product story, decisions, implementation, review, and operations over many conversations.

## Product maturity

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

Stage describes current product maturity. It does not prescribe the current conversation or prevent returning to earlier questions.

## Conversation loop

1. Listen for the challenge the founder chose. If it is unclear, ask what they want help with now. Do not invent a challenge or resume stale work.
2. Record the active challenge silently. Read only the canonical artifacts relevant to it.
3. Focus or create one need that can change useful progress on this challenge. Run orientation and choose the least-burdensome help: ask, research, recommend, experiment, build, review, or wait.
4. Produce a useful result for this challenge. That may be a clearer problem, source-backed brief, recommendation, decision, plan, executable proof, rendered reaction, changed artifact, or honest blocker.
5. Update only canonical truth changed by the conversation. Close or pause the challenge after its result is retained.
6. Record one recommended continuation for the next agent. The founder may choose something else next time.

The conversation does not need to complete discovery, research, decision, build, review, and handoff. Unknowns can remain unknown. Multiple conversations may refine the same evidence or decision.

## Research challenge

Research only facts that can change the founder's challenge. Market and builder research stay separate. Use the emitted brief's source policy, comparison branches, decision impact, stop condition, and first safe action. A GTM or ICP conversation may end with a research artifact and product implications. It does not need to produce MVP scope or code.

## Decision challenge

Present plain evidence, options, recommendation, trade-offs, and revisit trigger only for a material choice. The founder decides expensive-to-reverse product and business choices. The agent owns routine reversible implementation choices. Preliminary future choices do not block current work.

## Build challenge

`Build it` is an action request, not proof of understanding. Before the first executable artifact for the confirmed slice:

1. Use durable prior evidence. Ask only for acceptance-critical founder knowledge still missing.
2. Connect why now, one recent real situation or explicit greenfield state, the operator workaround, intended human experience, success proof, current slice, exclusions, genuine unknowns, and approved omissions.
3. Include product character and trust when the slice has public UI. The founder may state a preference, delegate it, defer it, or form it after examples. Do not demand a colour scheme or complete brand system.
4. Count requests for founder facts and material judgments. Before a fourth request, give a connected journey synthesis. Before a sixth, give the complete recommended slice. Do not make the founder assemble it field by field.
5. Give one connected explain-back under 180 words for a fixed slice and wait for explicit confirmation. Do not re-confirm unchanged scope from an earlier conversation.
6. After a material correction, ask no new discovery question unless one acceptance-critical ambiguity blocks accurate restatement. Then ask one clarification at most and give the full corrected explain-back next.
7. Preserve founder-named sources of truth, providers, and operator tools. Any mock, substitute, narrowing, or omitted boundary requires explicit founder approval.
8. Gate every product-visible or acceptance-critical business value as a founder fact, explicit omission, or visibly labelled founder-approved placeholder.
9. Read repository-local runtime, interface, test, and hosting contracts before implementation. When `.eval/CONTRACT.md` exists, align `.eval/launch.json` and smoke-test the declared launcher.
10. Build the smallest executable proof. Plans, requirements, research, decisions, journals, scaffolds, concept images, and design specifications do not count as product artifacts.
11. Trace the confirmed journey through semantic controls and visible values, required mutation inputs, retry identity, persisted operator statuses, provider setup, live-verification limits, rendered states, and durable next action.
12. Report the first passing proof before optional QA. For cutoff, quota, capacity, and money boundaries, test just before, exactly at, and just after the boundary.

## Review challenge

After a user-facing artifact works, show the rendered customer-facing surface. Ask for one concrete reaction. Apply feedback, then re-render and re-show every affected critical state. First render is a conversation object, not final acceptance. When rendering is unavailable, retain review as pending.

## Progressive detail

Near commitments get exact tasks and verification. Future work remains milestones, questions, and preliminary directions. New evidence can move the product backward or sideways. Update the relevant artifact without pretending earlier uncertainty never existed.

## Handoff bar

A fresh supported agent can identify from the repository:

- founder intent and narrow ICP where known
- current product stage and recommended continuation
- any active founder challenge and focused need
- committed and preliminary decisions
- relevant current research
- known risks, unknowns, and verification state
- manual founder actions

The agent does not need earlier transcripts. It also does not treat the recommendation as the founder's next agenda.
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

Use longitudinal campaigns for the main workflow claim: one persistent founder, a shared evolving workspace, and a fresh builder context for every founder-chosen conversation. Use single-session cases only for narrow regressions. Do not require every conversation to reach code, rendered review, or product completion.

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
