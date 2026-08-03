# SaaS Founder Kit

[![CI](https://github.com/shivam-g10/saas-founder-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/shivam-g10/saas-founder-kit/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/shivam-g10/saas-founder-kit)](https://github.com/shivam-g10/saas-founder-kit/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-3fe0a4.svg)](LICENSE)

Open-source Rust CLI that gives Codex and Claude durable founder context from GTM and product decisions through design, MVP delivery, release, and operation.

The founder chooses the challenge and owns product and business decisions. The coding agent handles research, synthesis, implementation support, verification, and handoff without losing why earlier choices exist.

> Current status: public v0.1.0 proof of concept. The CLI creates, routes, and validates repository-owned founder context. It augments a coding agent; it does not generate a SaaS or replace founder judgment.

## Hackathon project

- Event: BlockseBlock ChatGPT Codex Hackathon 2026
- Track: Agentic Coding
- Product: a support layer that helps Codex act as a continuing SaaS engineering partner instead of a stateless code generator
- Deployed application: [latest public CLI release](https://github.com/shivam-g10/saas-founder-kit/releases/latest)
- Demo video: [watch the 2:48 public demo](https://youtu.be/ULCe9GZ0z1U)
- Project description: [read the public Google Doc](https://docs.google.com/document/d/14ziv2e2IuD0iFQ_2IJTE7PBEEjXSuEeIDwwiTl8sCBw/edit?usp=sharing)
- Proof: the kit was used with Codex to turn the Easy Log founder direction into a working local MVP and narrated product demo

## Problem

Coding agents can write code quickly. SaaS delivery still breaks when founder intent, customer evidence, product character, current provider facts, decisions, exclusions, delivery proof, and operating steps fragment across chats.

A fresh agent then needs a manual context dump, repeats settled questions, or starts building from an outdated assumption.

## What it does

SaaS Founder Kit keeps the useful product truth in plain Markdown and YAML inside the repository. It guides the coding agent to:

- let the founder choose the current challenge
- research current claims when evidence can change the answer
- keep market research separate from implementation research
- apply decision methods only when they reduce uncertainty
- preserve reasons, trade-offs, exclusions, and revisit triggers
- confirm a small product story before user-facing implementation
- verify the same public journey the customer uses
- retain enough evidence for a fresh agent to continue accurately

The included method map covers problem framing, hypothesis tests, reversible and one-way decisions, weighted comparisons, premortems, delivery boundaries, debugging, traceability, and explain-backs. It is a trigger map, not a mandatory checklist.

## Why a CLI instead of only a skill

A skill can teach an agent how to work, but guidance alone leaves important checks to model interpretation. The Rust CLI makes repeatable parts deterministic: state transitions, active-challenge routing, research freshness, decision lifecycle rules, required-file checks, link integrity, and cross-session consistency.

This lets the agent check whether repository truth is coherent and deterministically surfaces the correct flow when a known condition applies. Readable guidance still handles judgment and conversation. The CLI handles repeatable checks.

## Easy Log proof

The founder rejected complex logging dashboards and asked for three steps:

1. Name the app.
2. Point an OpenTelemetry collector at one endpoint with an API key.
3. Read logs in a simple live stream.

Codex used the retained product direction to keep the MVP to one app, one key, one OTLP HTTP endpoint, filters, and structured log detail. Dashboards, metrics, traces, alerts, billing, and teams stayed outside the slice.

The working local proof includes:

- real OTLP JSON ingestion through `POST /v1/logs`
- one-time API-key display with only a SHA-256 hash stored
- persistent logs, level and service filters, and structured detail
- idempotent retry handling
- desktop and mobile browser verification
- passing format, test, build, launcher, and public-path checks

Easy Log is dogfood evidence for the kit. It is not bundled into the `sfk` binary.

## Install

Install the latest tagged Windows binary in PowerShell:

```powershell
irm https://raw.githubusercontent.com/shivam-g10/saas-founder-kit/main/scripts/install.ps1 | iex
```

Install the latest tagged binary on Linux or macOS:

```sh
curl -fsSL https://raw.githubusercontent.com/shivam-g10/saas-founder-kit/main/scripts/install.sh | sh
```

Both installers download the latest GitHub release and verify its SHA-256 checksum. Supported targets are Windows x86-64, Linux x86-64, Intel macOS, and Apple Silicon macOS.

Install v0.1.0 from source instead:

```text
cargo install --git https://github.com/shivam-g10/saas-founder-kit --tag v0.1.0 --locked
```

Verify the installation:

```text
sfk --version
sfk doctor
```

## Use with Codex

Initialize the kit inside an existing SaaS repository:

```text
cd path/to/my-saas
sfk init . --name "My SaaS" --agent codex
sfk status .
sfk validate .
```

Or create a new project directory:

```text
sfk init ./my-saas --name "My SaaS" --agent codex
cd my-saas
sfk status .
```

Open the repository in Codex and ask it to read `AGENTS.md`. Continue with a normal founder request, for example:

```text
Our onboarding loses users before the first useful result. Help me work out why before we build more.
```

The generated guidance lets Codex read the retained product context, work the founder's chosen challenge, update durable evidence, and leave a clean continuation for the next session.

Use `--agent claude` or `--agent both` when needed.

## CLI reference

```text
sfk doctor                 Detect OS, shell, and installed tools
sfk init ./my-saas         Create the durable project structure
sfk status ./my-saas       Show stage, next action, and work counts
sfk orient ./my-saas       Route the active material unknown
sfk challenge --help       Manage the founder's current challenge
sfk need --help            Manage one material unknown
sfk decision --help        Record material decisions and trade-offs
sfk research --help        Record source-backed market or builder research
sfk methods                Show the decision-method trigger map
sfk validate ./my-saas     Validate connected repository truth
```

## How it works

```mermaid
flowchart LR
    F["Founder chooses a challenge"] --> A["Codex reads repository truth"]
    A --> H["Research, recommend, build, or review"]
    H --> P["Working product evidence"]
    P --> R["Decisions, proof, and next action retained"]
    R --> A
```

The Rust CLI is deterministic. Markdown and YAML remain readable by the founder, Git, and a fresh coding-agent session. The coding agent remains the implementation engine.

## Custom evaluation system

The repository includes a custom long-horizon evaluation system. One persistent Founder Simulator carries product intent across conversations while each session receives a fresh Builder agent. Founder and Builder messages are relayed exactly, and candidate, relay, transcript, runtime, workspace, and seal provenance are retained. Frozen founder-behavior cases, evaluator-owned product checks, and support-quality probes stay separate from builder-authored tests. Each iteration registers one change under test. Protocol validity, founder realism, product correctness, and avoidable founder rescue are reported separately. Invalid runs remain annotated lessons, never proof.

The canonical [evaluation history](docs/evals/HISTORY.md) records **44 executed evaluation attempts**. Across those runs, the harness matured from small pilots into valid frozen checks and structurally valid longitudinal campaigns.

Late-stage results were strong: Founder Simulator v4's frozen c4 preflight passed all 12 evaluator-owned behavior cases. Campaign c6 retained ten substantive sessions with zero structural audit failures and 13 passing product tests. In the strongest usable matched comparison, r11 treatment passed 8 of 15 frozen checks versus control's 3 of 15, with better curiosity, brand discussion, rendered review, and durable context.

Failed runs were retained as annotated evidence and used to harden relay provenance, founder realism, workspace sealing, authority checks, and handoff consistency.

## Technical implementation

- Rust 2024 CLI with Clap
- strongly typed state and boundary validation with Serde
- YAML and JSON project records
- decision, research, challenge, need, stage, method, and validation commands
- fail-closed state and link validation
- GitHub Actions CI for format, Clippy, and tests
- tagged multi-platform release workflow with SHA-256 checksums and artifact attestations
- no unsafe Rust

## Verification

Run the local quality gate:

```text
cargo fmt --all -- --check
cargo clippy --locked --all-targets --all-features -- -D warnings
cargo test --locked --all-targets --all-features
cargo run --quiet -- validate .
```

The latest release publishes native archives for four targets. CI smoke-tests every binary before release and publishes checksums and provenance attestations.

## Current limits

- The full promise is still under dogfood evaluation.
- Easy Log is currently local proof, not a hosted public application.
- SaaS Founder Kit supports the agent; it does not make founder or business decisions.
- Current value evidence comes from internal dogfood and controlled evaluations, not external adoption.

## Project documentation

- [Product vision](docs/product/vision.md)
- [Product alignment](docs/product/alignment.md)
- [Architecture](docs/architecture/README.md)
- [Decisions](docs/decisions/README.md)
- [Research](docs/research/README.md)
- [Hackathon submission notes](docs/submission/blockseblock.md)

## License

[MIT](LICENSE)
