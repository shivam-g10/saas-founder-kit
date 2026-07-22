---
id: "0016"
title: Local Journal Instrumentation and Zero-Network Privacy
status: committed
date: 2026-07-21
---
# 0016: Local Journal Instrumentation and Zero-Network Privacy

## Context

Milestone 1 ends in a friction postmortem and an eval and cost report. Evidence must be captured during dogfood, and the privacy stance must be explicit before external founders touch the kit.

## Decision

Every `sfk` invocation appends one line to `.saas-founder-kit/journal.jsonl`: timestamp, command, exit code, and error kind. The journal is local, gitignored by default, inspectable, and deletable. Guidance directs the agent to keep a running friction log in the docs as annoyances happen.

Privacy baseline:

- The CLI makes no network calls, ever. `doctor` runs only local `--version` checks.
- No telemetry of any kind.
- Secrets are never written, echoed, or stored.
- Offline behavior is total by construction.

## Why

The postmortem gets objective usage data for near-zero build cost. A hard zero-network guarantee is simpler to trust and audit than any opt-out.

## Trade-offs

- Command counts are not full session analytics; agent transcripts cover the rest.
- One more local file per project.

## Revisit trigger

A future hosted or shared feature genuinely requires network access; it must arrive as a separate, explicit opt-in decision.
