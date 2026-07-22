---
id: "0006"
title: Risk-Based Quality and Agent-Reviewed Evals
status: committed
date: 2026-07-21
---
# 0006: Risk-Based Quality and Agent-Reviewed Evals

## Context

Generated applications often overbuild architecture or tests while leaving critical flows weak. AI evals can also add a second model judge without proving business value.

## Decision

Use KISS, DRY, strong types, runtime boundary validation, formatting, linting, logical modules, clear state ownership, and shared stable contracts. Test stable and critical behavior. Keep end-to-end tests to critical journeys. Document conceptual flows.

Derive evals from requirements and risks. Prefer deterministic checks. The founder's existing coding agent prepares and reviews repeatable evidence when judgment is needed. Do not add a separate LLM judge. Report quality, failures, latency, cost, and founder review load.

## Why

Quality is confidence in important behavior, not file, test, or coverage volume. Cost-quality evidence helps the founder choose providers and billing economics.

## Trade-offs

- Risk selection requires judgment.
- Lower coverage can miss noncritical regressions.
- Agent review can vary between runs and must keep evidence and rubric.

## Revisit trigger

Repeated defects show the risk model misses important behavior, or a product requirement proves a specialized judge is necessary.
