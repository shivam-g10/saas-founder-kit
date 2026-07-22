# Product Workflow

The founder sees plain questions and decisions. The agent performs issue decomposition, hypothesis checks, traceability, and work breakdown internally, following the kit-owned phase guides in `.saas-founder-kit/guides/` and calling `sfk` for deterministic state, decision, and research operations.

## Stages

```mermaid
flowchart LR
    I["Idea"] --> D["Discovery"]
    D --> P["Proof of concept"]
    P --> M["MVP"]
    M --> R["Release"]
    R --> O["Operate and evolve"]
    P --> D
    M --> D
    O --> D
```

Each stage can contain smaller milestones. A PoC is not one undivided task.

## Stage loop

1. Confirm the current outcome and boundary.
2. Capture relevant founder knowledge.
3. Split the problem into non-overlapping questions.
4. Identify assumptions that can change the next action.
5. Research only what is needed for this stage.
6. Present plain options, evidence, recommendation, and trade-offs.
7. Founder confirms material choices.
8. Build a complete work breakdown for the approved stage.
9. Execute, verify, and report.
10. Update canonical state, decisions, research, and next action.

## Progressive detail

Near work gets exact tasks and verification. Future work remains milestones, open questions, and preliminary directions. When new evidence changes the route, update the plan without pretending the earlier uncertainty never existed.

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
