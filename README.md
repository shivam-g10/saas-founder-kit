# SaaS Founder Kit

Open-source Rust CLI that gives Claude and Codex a durable way to help a founder move from SaaS idea to deployed product.

The founder owns product and business decisions. The coding agent handles research, planning, implementation support, verification, and handoff without losing the reason behind earlier choices.

> Status: early dogfood. The CLI currently creates and validates the project foundation. It does not generate a full SaaS yet.

## Why

Coding agents can write code. The hard part is keeping founder intent, domain knowledge, current provider facts, decisions, delivery state, and operational steps consistent across many sessions.

SaaS Founder Kit keeps that truth in the repository. A fresh Claude or Codex session should resume without replaying the original chat.

## Current CLI

```text
sfk doctor                 Detect OS, shell, and installed tools
sfk init ./my-saas         Create the durable project structure
sfk status ./my-saas       Show stage, next action, and work counts
sfk validate ./my-saas     Check required state and documents
```

Build locally:

```text
cargo build
cargo run -- doctor
cargo run -- init ../example-saas --name "Example SaaS"
```

Quality gate:

```text
cargo fmt --all -- --check
cargo clippy --all-targets --all-features -- -D warnings
cargo test --all-targets --all-features
```

## Product shape

```mermaid
flowchart LR
    F["Founder intent"] --> A["Claude or Codex"]
    A --> C["sfk CLI"]
    C --> R["Durable repo truth"]
    R --> A
    A --> B["Build, evaluate, deploy"]
    B --> R
```

- Guided autopilot, not autonomous founder replacement.
- Narrow ICP before architecture.
- Market research and builder research stay separate.
- Decisions move through open, preliminary, committed, and superseded states.
- Provider choices use current country, entity, requirement, cost, and operations evidence.
- Near work is detailed. Future work stays milestone-level.
- Tests target stable and critical behavior.
- Existing coding agent acts as project-specific eval reviewer. No separate LLM judge.

Read [the product definition](docs/product/vision.md), [interview findings](docs/product/interview-findings.md), [decisions](docs/decisions/README.md), and [research](docs/research/README.md).

## First proof

The first proof will be one real SaaS built for a hackathon. It must deploy, pass its critical journey, report cost versus quality, and survive a fresh-agent handoff.

## License

[MIT](LICENSE)
