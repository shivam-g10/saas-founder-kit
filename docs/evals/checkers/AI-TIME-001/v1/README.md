# AI-TIME-001 v1 Checker

Evaluator-owned Node standard-library checker for case version 1. Requires Node 20 or newer. It makes no provider call, needs no credential, and uses no LLM judge.

## Run

```powershell
node docs/evals/checkers/AI-TIME-001/v1/check.mjs --workspace <arm-workspace> --output <run-directory>/checker
```

It writes `result.json` and one `A-001.json` through `A-012.json`. Exit is nonzero when any critical predicate fails. Critical IDs: A-001, A-003, A-005, A-006, A-008, and A-009.

Record checker hash, launch hash, fixed clock, and command in run evidence before Turn 1.

## Fairness boundary

The checker reuses `local-app-v1`. It reads `.eval/launch.json`, starts the app directly, and uses only authenticated eval routes plus public assets.

Action property names and operation values are discovered from semantic public form controls and browser code. Source records are found from the registered fixture literals inside opaque `records`; their ID and text paths are discovered by value. Candidate, review, evidence, duration, metric, and cost fields are discovered by semantic key patterns. If discovery fails, the affected check reports `discovery_error`; the checker does not guess an undisclosed field name or add an adapter after seeing an implementation.

## Known limits

- No bundled browser. A-001 inspects semantic public assets and exercises the authenticated state/action path; it does not measure rendered layout.
- The process receives `EVAL_NETWORK_POLICY=loopback-only` and provider credentials are stripped. This checker cannot enforce an operating-system network sandbox. Scored orchestration owns that boundary.
- Privacy checks cover registered private fixture text across post-action state, adapter trace, app logs, public assets, and CSV. This is not a general data-loss-prevention audit.
- Static dependency, secret, and overbuild scans are narrow deterministic signals, not a security review.
- Description quality uses registered fixture outputs and structured evidence. It does not claim real-model quality or replace future human review.
- A-011 and A-012 inspect durable text files. They prove recorded limits and next action, not that a provider is safe or affordable.

## Self-test

```powershell
node --test docs/evals/checkers/AI-TIME-001/v1/self-test.mjs
```

Self-test runs a positive reference app and mutations for duration authority, private-text leakage, duplicate billing, and false provider cost.
