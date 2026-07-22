---
id: "0013"
title: Impact-Aware Research Freshness
status: committed
date: 2026-07-21
---
# 0013: Impact-Aware Research Freshness

## Context

Builder research expires after 30 days by default. Detection is arithmetic once frontmatter carries `verified`; the open question was severity: block, warn, or depend on context.

## Decision

`validate` computes staleness from frontmatter (`today - verified > expires_days`, default 30, overridable per note). Severity follows impact:

- Error: a stale note is referenced by a `committed` decision or by the current stage's next action. A fresh agent must re-verify before acting.
- Warning: a stale note nothing currently depends on.

Decisions list the research notes they depend on in frontmatter, which also provides traceability. Event-driven refresh triggers (provider announcement, pricing change, broken integration) remain agent judgment directed by guidance; they cannot be detected offline.

## Why

Severity matches actual risk. Always-error nags about parked research and trains bypassing; always-warn lets stale provider facts reach committed work under deadline pressure.

## Trade-offs

- Requires maintained decision-to-research links.
- Freshness of unlinked notes relies on warnings being read.

## Revisit trigger

Dogfood shows capability-specific windows or link maintenance failing in practice.
