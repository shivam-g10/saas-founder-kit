# Eval System

## Read first

- [Eval history](HISTORY.md): every tried version, plain result, next fix, and annotated transcript link
- `transcripts/`: one human-readable file per test with exact dialogue, actions, and notes

Do not start with `reports/`. Reports retain technical evidence and checker detail. History and annotated transcripts are the human entrypoint.

## What tests prove

Two gates serve different claims:

1. Paired-agent regressions improve guidance. Synthetic founder and builder agents run one versioned case. A matched base-agent control measures provisional movement.
2. Real dogfood proves product value. A real founder ships a deployed SaaS and fresh agents resume from repository truth.

Synthetic runs never pass dogfood. Prompt-only pilots never prove causal kit lift.

## Core files

- [protocol.md](protocol.md): roles, isolation, interaction, evidence, and stop rules
- [founder-simulator-v2.md](founder-simulator-v2.md): founder behavior and private evidence contract
- [rubric-v2.md](rubric-v2.md): outcome and conversation metrics
- [rotation.md](rotation.md): stable case and queued concepts
- `cases/`: hidden founder briefs and acceptance criteria
- `contracts/`: neutral builder-visible runtime contracts
- `checkers/`: evaluator-owned executable checks
- `reports/`: technical evidence retained for audit

## Rules

- Exactly two role agents per arm: founder and builder.
- Founder never learns kit or evaluator mechanics.
- Exact transcript and material action log stay raw.
- Each run also gets one annotated transcript under `transcripts/`.
- Update [HISTORY.md](HISTORY.md) before another version or run.
- State evidence validity separately from product result.
- No separate LLM judge. Founder intent resolves product judgment; deterministic checks resolve mechanical behavior.
