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

Long reasoning belongs in canonical Markdown documents. Machine state should link to durable records when IDs are added later, not duplicate their prose.

## Current stages

- `idea`
- `discovery`
- `proof-of-concept`
- `mvp`
- `release`

Operations and later feature work can return to discovery or proof stages. Stage order is a guide, not an irreversible state machine.

## Evolution rule

Increment `schema_version` only for a breaking state change. Add migration behavior before writing a new schema. Dogfood evidence, not speculative completeness, drives fields.
