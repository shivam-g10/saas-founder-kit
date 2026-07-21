# Product Requirements

## Functional

| ID | Requirement | First verification |
| --- | --- | --- |
| R-001 | Initialize a durable SaaS project structure without overwriting existing guidance | CLI integration test |
| R-002 | Detect current OS, shell, and common tools before automation | `sfk doctor` output on Windows and CI Linux |
| R-003 | Preserve project stage and next action in compact machine state | State round-trip and `sfk status` test |
| R-004 | Validate required founder, decision, research, architecture, and eval documents | Missing-file validation test |
| R-005 | Support discoverable guidance for Claude and Codex | Generated `AGENTS.md` and `CLAUDE.md` check |
| R-006 | Keep market and builder research separately discoverable | Generated directory and guide check |
| R-007 | Represent open, preliminary, committed, and superseded decisions | Dogfood decision workflow |
| R-008 | Guide narrow ICP and domain-knowledge capture before architecture | Dogfood transcript and alignment review |
| R-009 | Create current provider comparison and post-decision founder runbook | Dogfood capability decision |
| R-010 | Produce stage-specific milestones and verification | Dogfood work breakdown review |
| R-011 | Report eval quality, failures, latency, cost, and review load | Dogfood eval report |
| R-012 | Enable fresh Claude or Codex continuation without transcript | Blind handoff exercise |

## Quality

- Local-first and inspectable
- Cross-platform CLI behavior
- No secret storage
- Safe default: refuse destructive initialization
- Strong Rust types and explicit state schema version
- Clippy warnings denied
- Critical behavior tested
- Human docs readable; agent state compact
- Current claims dated and source-linked

## Team requirements

- India proprietorship context may affect provider research.
- Solo founder and bootstrap budget.
- First launch follows hackathon dogfood.
- Public GitHub and LinkedIn are first reach channels.
- Claude and Codex are initial platforms.
- TypeScript, JavaScript, and Rust are default build biases. Other languages need a clear reason.

These requirements are operational context. They are not a founder profile.
