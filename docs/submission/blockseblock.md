# BlockseBlock submission notes

Checked against the official event page and linked `ChatGPT Codex Hackathon Guide` on 2026-08-03.

## Submission identity

- Project name: SaaS Founder Kit
- Track: Agentic Coding
- Repository: https://github.com/shivam-g10/saas-founder-kit
- Release: https://github.com/shivam-g10/saas-founder-kit/releases/tag/v0.1.0
- Deployed application: https://github.com/shivam-g10/saas-founder-kit/releases/latest
- Demo video: https://youtu.be/ULCe9GZ0z1U
- Project description: https://docs.google.com/document/d/14ziv2e2IuD0iFQ_2IJTE7PBEEjXSuEeIDwwiTl8sCBw/edit?usp=sharing

## Video title

SaaS Founder Kit: How Codex Helped Build Easy Log from Idea to MVP

## Video description

Building a SaaS takes more than generating code. SaaS Founder Kit is an open-source Rust CLI that augments Codex with durable founder context across GTM, research, product decisions, design, MVP delivery, release, and operation.

This demo follows a real dogfood example: Easy Log. The founder wanted logging to take three steps — name the app, point an OpenTelemetry collector at one endpoint with an API key, and read logs in a simple UI. SaaS Founder Kit helped Codex retain that intent, research relevant boundaries, apply decision methods only when useful, keep the MVP small, review the rendered product, and verify the public ingestion path.

The result is a working local Easy Log MVP with OTLP JSON ingestion, hashed API keys, persistent logs, filters, structured detail, retry handling, and responsive browser states.

The repository also contains a custom long-horizon evaluation harness. It preserves one Founder Simulator across conversations, assigns a fresh Builder per session, retains exact relay and workspace provenance, and separates protocol validity from product quality. Across 44 executed evaluation attempts, the harness matured from small pilots into valid frozen checks and structurally valid longitudinal campaigns. Late-stage runs passed 12 of 12 founder-behavior checks and retained ten substantive sessions with zero structural audit failures and 13 passing product tests.

Track: Agentic Coding

Repository: https://github.com/shivam-g10/saas-founder-kit

Release: https://github.com/shivam-g10/saas-founder-kit/releases/tag/v0.1.0

## Project description

### Problem

Coding agents generate code quickly but lose the product reason behind it across sessions. Founder intent, market evidence, provider facts, product character, decisions, exclusions, verification, and operating steps fragment across chat history and ad hoc documents. A fresh agent repeats settled questions or builds against stale assumptions.

### Approach

SaaS Founder Kit is a local Rust CLI that initializes repository-owned guidance and durable Markdown and YAML records. The founder continues talking to Codex normally. The generated guidance tells Codex how to understand the current founder challenge, research changing claims, apply an appropriate decision method, confirm a bounded product story, verify the customer path, and retain evidence for the next session.

The founder remains the decision owner. The kit augments Codex and does not generate a business or prescribe a fixed SaaS stack.

### Why a CLI instead of only a skill

A skill can teach the agent how to work, but guidance alone leaves important checks to model interpretation. The Rust CLI adds determinism to state transitions, active-challenge routing, research freshness, decision lifecycle rules, required-file checks, link integrity, and cross-session consistency. It surfaces the correct flow when a known condition applies and lets the agent verify repository truth instead of reinventing the process. Readable guidance handles judgment and conversation; the CLI handles repeatable checks.

### Codex usage

Codex was used for product clarification, research routing, decision support, implementation, browser review, test execution, release automation, and narrated demo production. The workflow included multi-step execution, focused sub-agent implementation, founder correction, rendered review, self-review, and fresh-session continuation evidence.

### Custom evaluation system

The evaluation harness uses one persistent Founder Simulator and a fresh Builder agent for every conversation. Founder and Builder messages are relayed exactly. Candidate, relay, transcript, runtime, workspace, and seal provenance are retained. Frozen founder-behavior cases, evaluator-owned product checks, and support-quality probes remain separate from builder-authored tests. Each iteration registers one change under test. Protocol validity, founder realism, product correctness, and avoidable founder rescue are reported separately.

The canonical history records **44 executed evaluation attempts**. Across those runs, the harness matured from small pilots into valid frozen checks and structurally valid longitudinal campaigns.

Late-stage results were strong. Founder Simulator v4's frozen c4 preflight passed all 12 evaluator-owned behavior cases. Campaign c6 retained ten substantive sessions with zero structural audit failures and 13 passing product tests. In the strongest usable matched comparison, r11 treatment passed 8 of 15 frozen checks versus control's 3 of 15, with better curiosity, brand discussion, rendered review, and durable context.

Failed runs were retained as annotated evidence and used to harden exact relay, founder realism, workspace sealing, authority checks, and handoff consistency.

### Technical stack

- Rust 2024
- Clap command interface
- Serde boundary validation
- YAML, JSON, and Markdown repository records
- GitHub Actions CI and tagged release automation
- Native Windows, Linux, Intel macOS, and Apple Silicon macOS binaries
- SHA-256 release checksums and artifact attestations

### Working proof

The kit was used with Codex to build the Easy Log local MVP from the founder's three-step direction: name app, point OpenTelemetry, read logs. The proof ingests real OTLP JSON, issues a one-time API key, stores only its SHA-256 hash, persists logs, supports filters and structured detail, handles exact retries, and renders on desktop and mobile.

### Impact

The intended user is a technical solo founder who uses Codex but needs support beyond code generation. The product reduces repeated context, premature implementation, silent scope drift, stale provider assumptions, and handoff loss. Its core value is inspectable continuity from GTM and product thinking through implementation and operation.

### Current limits

The CLI is a public proof of concept. Easy Log is local dogfood evidence and is not bundled into the CLI. External founder adoption, a public hosted product flow, and the full long-horizon product promise are not yet proven.

## Official checklist

- [x] One of the nine tracks selected: Agentic Coding
- [x] Public GitHub repository with visible commit history
- [x] Functional v0.1.0 release with installable binaries
- [x] Codex planning, execution, review, and self-review evidence
- [x] Credential-free deployed application link that remains active during evaluation
- [x] Local submission cut no longer than three minutes
- [x] Public demo-video URL
- [x] Public Google Doc covering track, problem, and technical stack
- [x] Repository, release, video, and Google Doc return HTTP 200 without credentials
- [x] Confirm the repository and deployed flow match everything shown in the demo
- [x] Complete final submission; final submit cannot be edited or resubmitted

## Sources

- [Official event page](https://blockseblock.com/hackathon_details/chatgpt-codex-hackathon-2026)
- [Official ChatGPT Codex Hackathon Guide](https://docs.google.com/document/d/1sxdusoZMUEZduS2e0uXHCo5hv8rk-27O0fPzClYseyg/edit)
