# Project State Model

## Durable layers

```mermaid
flowchart LR
    C["Founder-chosen challenge"] --> Q["Explicitly focused knowledge need"]
    E["Founder evidence"] --> R["Requirements"]
    X["External research"] --> R
    Q --> R
    R --> D["Decisions"]
    D --> M["Current milestone"]
    M --> V["Verification"]
    V --> N["Recommended continuation"]
    N --> M
```

## Machine state

`.saas-founder-kit/state.yaml` contains only frequently needed routing state:

- schema version
- project name
- current stage
- one agent-recommended next action
- timestamps
- supported agents
- template version that generated the project

Long reasoning belongs in canonical Markdown documents. Machine state should link to durable records when IDs are added later, not duplicate their prose.

`.saas-founder-kit/inquiry.yaml` contains the current founder-chosen challenge and route-changing unknowns: stable need IDs, one explicit focus, kind, status, blocked outcomes, decision impact, completion condition, evidence references, and actual learning. Starting a challenge clears old focus. Closing a need clears focus. Nothing auto-selects another old need. `sfk orient` derives help only inside the current challenge without writing conversational prose. Research modes also receive an executable brief; `sfk status` reads the best-effort journal to expose when orientation last succeeded.

The challenge is active routing, not a session diary. Its result belongs in canonical alignment, research, decisions, plans, code, tests, or renders. Closing it removes the active challenge after those artifacts retain the outcome.

## Kit-owned namespace

`.saas-founder-kit/` is the kit-owned marker: workflow guides in `guides/`, project routing in `state.yaml`, inquiry routing in `inquiry.yaml`, and the local journal. Founder-owned content lives outside it. Root agent files stay thin and point into the namespace.

## Frontmatter machine layer

Decision and research documents carry YAML frontmatter as the single machine-readable source for `id`, `status`, dates, optional `verified`, `expires_days`, and decision-to-research links (decision 0011). A new research note has no verification date. `sfk research verify` stamps one only after the evidence sections contain real content and Facts has a well-formed source checked on that date. Validation reapplies that check to stamped notes and rejects future dates. Unverified research is stale; a committed decision cannot depend on it. The CLI writes frontmatter; the agent writes prose; index tables are regenerated from frontmatter.

## Local journal

Every CLI invocation appends timestamp, command, exit code, and error kind to `.saas-founder-kit/journal.jsonl`. Local only, gitignored, no network, no telemetry (decision 0016).

## Current stages

- `idea`
- `discovery`
- `proof-of-concept`
- `mvp`
- `release`

Operations and later feature work can return to discovery or proof stages. Stage order is a maturity guide, not a conversation sequence. The founder may choose any useful challenge at any stage.

## Evolution rule

Increment `schema_version` only for a breaking state change. Add migration behavior before writing a new schema. Dogfood evidence, not speculative completeness, drives fields.
