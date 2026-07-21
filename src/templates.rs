pub const AGENTS: &str = r"# Agent Guidance

Read `.saas-founder-kit/state.yaml`, then `docs/product/alignment.md` before acting.

Rules:

- Support the founder. Do not judge whether the idea is good.
- Keep facts, inferences, unknowns, and decisions separate.
- Ask for domain knowledge in plain language. Record why it matters.
- Treat decisions as open, preliminary, committed, or superseded.
- Keep market research separate from builder research.
- Research provider capabilities from current primary sources before recommending them.
- Use KISS and DRY. Prefer strong types, logical files, and shared contracts.
- Test critical and stable behavior. Avoid test-count targets.
- Run the language's formatter, linter, and tests. For Rust, run Clippy instead of `cargo check`.
- Detect the founder's operating system before creating automation.
- Update relevant diagrams and decisions when a conceptual system changes.
";

pub const CLAUDE: &str = "@AGENTS.md\n";

pub const ALIGNMENT: &str = r"# Product Alignment

## Founder intent

Describe the SaaS in the founder's own words.

## Narrow ICP

Name one specific user, situation, and painful outcome.

## Problem

State the job that needs doing. Do not rate the idea.

## Current evidence

Separate founder knowledge, customer evidence, external facts, and assumptions.

## Current stage

Idea.

## Next milestone

Narrow the ICP with the founder.
";

pub const REQUIREMENTS: &str = r"# Requirements

## Product requirements

Add observable user outcomes. Link each requirement to its evidence and verification method.

## Team requirements

Add only founder-approved operational constraints that help agents make small decisions.
Do not profile the founder's personality.

## Deferred requirements

Keep future ideas visible without pulling them into the current milestone.
";

pub const WORKFLOW: &str = r"# Delivery Workflow

1. Capture founder intent and domain knowledge.
2. Fix a narrow ICP.
3. Research the market and unresolved claims.
4. Build the smallest proof for the riskiest assumption.
5. Commit only the decisions needed for the next milestone.
6. Break the milestone into testable work.
7. Build, evaluate, and report cost versus quality.
8. Research and finalize providers when their decision becomes necessary.
9. Prepare founder portal runbooks after provider confirmation.
10. Release with monitoring, rollback, and a clear next action.
";

pub const DECISIONS: &str = r"# Decisions

One durable decision per file. Use `YYYY-MM-DD-short-title.md`.

Record:

- Status: open, preliminary, committed, or superseded
- Context
- Decision
- Why
- Trade-offs
- Evidence
- Revisit trigger
";

pub const RESEARCH: &str = r"# Research

Keep two lanes:

- `market/`: users, alternatives, demand, pricing, and risks
- `builder/`: current provider features, country limits, costs, setup, and operations

For each note, separate facts, inferences, unknowns, and decision impact. Prefer primary sources.
Date time-sensitive facts. Builder capability notes expire after 30 days or sooner when a relevant event occurs.
Update the canonical note with current facts. Keep only meaningful changes in the note; Git keeps history.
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
