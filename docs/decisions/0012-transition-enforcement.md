---
id: "0012"
title: Enforce Explicit Transition Invariants Only
status: committed
date: 2026-07-21
---
# 0012: Enforce Explicit Transition Invariants Only

## Context

`sfk decision set` and `sfk stage set` need rules. The docs state stage order is a guide and committed decisions must never be rewritten, but not what the CLI hard-rejects.

## Decision

Hard-enforced invariants:

- `committed` may only move to `superseded`.
- Superseding requires the replacement decision ID; the link is written in both directions.
- `superseded` is terminal.

Everything else is allowed and recorded: `open`, `preliminary`, and `committed` move freely among themselves, and any stage may follow any stage. Unusual transitions succeed with a non-blocking warning. Timestamps update on every transition so Git history shows the path.

## Why

The one inviolable rule protects decision honesty. Stricter machines would contradict progressive commitment and documented stage flexibility.

## Trade-offs

- Nonsensical transitions succeed with only a warning.
- Discipline for everything outside the invariants rests on guidance and review.

## Revisit trigger

Dogfood shows warned transitions repeatedly hide real process errors.
