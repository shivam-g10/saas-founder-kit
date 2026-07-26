# Project State Model

## Durable layers

```mermaid
flowchart LR
    E["Founder evidence"] --> R["Requirements"]
    X["External research"] --> R
    R --> D["Decisions"]
    D --> M["Current milestone"]
    M --> V["Verification"]
    V --> N["Next action"]
    N --> M
```

## Machine state

`.saas-founder-kit/state.yaml` contains only frequently needed routing state:

- schema version
- project name
- current stage
- one next action
- timestamps
- supported agents
- template version that generated the project

Long reasoning belongs in canonical Markdown documents. Machine state should link to durable records when IDs are added later, not duplicate their prose.

## Kit-owned namespace

`.saas-founder-kit/` is the kit-owned marker: workflow guides in `guides/`, machine state in `state.yaml`, and the local journal. Founder-owned content lives outside it. Root agent files stay thin and point into the namespace.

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

Operations and later feature work can return to discovery or proof stages. Stage order is a guide, not an irreversible state machine.

## Evolution rule

Increment `schema_version` only for a breaking state change. Add migration behavior before writing a new schema. Dogfood evidence, not speculative completeness, drives fields.
