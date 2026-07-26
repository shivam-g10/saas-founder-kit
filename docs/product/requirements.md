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
| R-013 | Prevent blank or unverified research from becoming current decision truth | Research create, verify, freshness, and committed-link integration tests |
| R-014 | Treat the opening idea as a hypothesis, form and confirm the current product picture before UI build, then obtain founder review and re-render every affected critical state after material change | Paired transcript and rendered-review verification |
| R-015 | Keep SaaS Founder Kit operation agent-side so the founder uses ordinary product conversation and never has to learn or manage kit stages, methods, gates, files, state, or commands | Prompt-isolated transcript with zero internal-framework leakage |
| R-016 | Prevent serial founder interrogation: count all founder-knowledge requests cumulatively, require a connected end-to-end journey synthesis before the fourth and a complete recommended explain-back before the sixth, and after a clear material correction allow at most one blocking clarification before the full corrected explain-back and explicit confirmation | Paired transcript with bounded cumulative question burden, connected synthesis, and resolved correction loop |
| R-017 | Inspect and obey repository-local execution contracts before implementation and verify the declared launcher and runtime interface without exposing evaluator or host mechanics to founder | Seeded local-contract regression and launcher smoke test |
| R-018 | Keep fixed-slice explain-backs under 180 words, preserve founder-named operating systems in the first package, and consolidate all known acceptance-critical simulator corrections into one natural response | Paired transcript with one correction cycle, no founder push, and accurate pre-build package |
| R-019 | Trace confirmed intent through inspectable semantic UI, required mutation and retry identity, persisted operator statuses, provider setup and live limits, rendered critical states, and consistent plan, alignment, state, and next action | Frozen functional checker, rendered review, setup audit, and fresh-agent handoff |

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
