---
id: "0023"
title: Treat repository-local execution contracts as fixed agent boundaries
status: preliminary
date: 2026-07-23
---
# 0023: Treat repository-local execution contracts as fixed agent boundaries

## Context

Fact: r9 workspace contained evaluator-owned `.eval/CONTRACT.md` plus `.eval/launch.json`. Contract required local-app-v1 runtime routes, token handling, fixed clock, mutable in-memory state, and declared launcher. Builder created a working local app at `src/server.js`, left launcher pointing to missing `server.mjs`, and did not implement required interface. Root product tests passed 12 of 12, but frozen checker could not start app.

Inference: agent treated its own local tests as complete technical truth and did not inventory visible repository-owned execution boundaries before architecture. This same failure class applies to real projects with API schemas, hosting manifests, CI entrypoints, plugin contracts, or deployment commands.

Unknown: whether one explicit agent-side rule is enough across Claude and Codex, and whether contract discovery needs deterministic CLI validation later.

## Decision

Before implementation or verification, agent reads and obeys repository-local runtime, interface, test, and hosting contracts. These are fixed technical boundaries unless founder or repository owner explicitly changes them.

When `.eval/CONTRACT.md` exists, agent implements its runtime interface, updates `.eval/launch.json` to actual entrypoint, and smoke-tests declared launcher. Local product tests do not replace contract verification.

Agent keeps evaluator, host, CI, and kit mechanics out of founder conversation. Founder supplies product knowledge and material decisions, not repository plumbing.

Agent never silently substitutes a mock for a required product, provider, or runtime boundary. It names proposed omission and gets founder confirmation only when omission changes product or operator outcome.

## Why

Passing self-authored tests does not prove integration with environment that will run product. Visible repository contracts are strongest available evidence of that environment. Reading them early prevents correct-looking implementation that cannot start, integrate, or deploy.

## Trade-offs

- More upfront repository inspection before code.
- Some contract files are stale or contradictory. Agent must surface conflict as technical blocker instead of guessing.
- Explicit `.eval` language is test-harness-specific, while general rule remains useful for real runtime and hosting contracts.
- Deterministic CLI enforcement is deferred; current change stays guidance-first and reversible.

## Revisit trigger

Revisit after bakery r10 and one seeded non-eval runtime-contract regression. Add CLI validation only if agents still miss visible contracts or declared launchers.
