# SaaS Founder Kit

Open-source Rust CLI that gives Claude and Codex a durable way to help a founder move from SaaS idea to deployed product.

The founder owns product and business decisions. The coding agent handles research, planning, implementation support, verification, and handoff without losing the reason behind earlier choices.

> Status: early dogfood. The CLI creates, routes, and validates durable founder-project context. It does not generate a full SaaS by itself.

## Why

Coding agents can write code. The hard part is keeping founder intent, domain knowledge, current provider facts, decisions, delivery state, and operational steps consistent across many sessions.

SaaS Founder Kit keeps that truth in the repository. A fresh Claude or Codex session should resume without replaying the original chat.

## Install

Install latest tagged Windows binary in PowerShell:

```powershell
irm https://raw.githubusercontent.com/shivam-g10/saas-founder-kit/main/scripts/install.ps1 | iex
```

Install latest tagged binary on Linux or macOS:

```sh
curl -fsSL https://raw.githubusercontent.com/shivam-g10/saas-founder-kit/main/scripts/install.sh | sh
```

Both installers download the latest GitHub release and verify its SHA-256 checksum. Supported targets are Windows x86-64, Linux x86-64, Intel macOS, and Apple Silicon macOS.

Build a specific tag from source instead:

```text
cargo install --git https://github.com/shivam-g10/saas-founder-kit --tag v0.1.0 --locked
```

Check installation:

```text
sfk --version
sfk doctor
```

## Use

Initialize the kit inside an existing SaaS repository:

```text
cd path/to/my-saas
sfk init . --name "My SaaS" --agent both
sfk status .
sfk validate .
```

Or create a new project directory:

```text
sfk init ./my-saas --name "My SaaS" --agent both
cd my-saas
sfk status .
```

Then open the repository in Claude or Codex and ask it to read `AGENTS.md`. The agent uses the generated project files to retain decisions, research, plans, current work, and handoff state between sessions.

## CLI reference

```text
sfk doctor                 Detect OS, shell, and installed tools
sfk init ./my-saas         Create the durable project structure
sfk status ./my-saas       Show stage, next action, and work counts
sfk orient ./my-saas       Route the active material unknown to the next useful action
sfk validate ./my-saas     Check required state and documents
sfk --help                 List all commands
```

Develop locally:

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
