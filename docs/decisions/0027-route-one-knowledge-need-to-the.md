---
id: "0027"
title: Route one knowledge need to the least-burdensome help
status: preliminary
date: 2026-07-28
---
# 0027: Route one knowledge need to the least-burdensome help

## Context

The founder wants active help from idea to MVP, including help deciding what the agent must learn and how to learn it. Static personas only rename cognitive load. Current state stores a stage, documents, and one next action, but cannot say which unknown blocks that action, what evidence would close it, or whether the least-burdensome response is a founder question, research, recommendation, experiment, build, review, or wait.

## Decision

Add a durable inquiry queue beside project state. Each material knowledge need records one question, kind, blocked outcome, decision impact, completion condition, evidence strength, and actual learning. Exactly one open need may be the active focus.

`sfk orient` deterministically maps the active need to one help mode. For market and builder research it emits an executable brief: exact question, decision impact, source policy, comparison branches, stop condition, expected evidence, linked-note state, first safe action, and worker boundary. `sfk need` captures, focuses, and closes needs. Research notes can link to needs, but remain unverified until their existing evidence checks pass.

Specialists are functional and bounded, not founder-visible characters. When delegation is allowed, a research worker receives one brief and cannot speak to the founder, decide product direction, or write canonical state. The lead agent is the sole canonical writer. Repository and eval contracts may forbid delegation.

## Why

This makes the system answer three separate questions: what must be learned, why it matters now, and who can resolve it with least founder effort. It keeps deterministic routing in Rust while conversation and judgment stay with the supported agent.

## Trade-offs

- Structured needs add bookkeeping. Guidance must prevent trivial unknowns from entering the queue.
- Kind-to-help mapping is intentionally simple. Agents still judge whether the need itself is correctly framed.
- Evidence references prove retention, not truth. Research verification and product tests remain separate controls.
- One focus reduces switching but can delay unrelated useful work; queued needs remain visible for deliberate refocus.
- Generated briefs use generic comparison branches. The lead agent may narrow them from evidence, but may not widen the active question without recording a new need.

## Revisit trigger

Revisit after three clean concept runs. Change the model when orientation repeatedly selects the wrong help, founder burden rises, workers fork canonical truth, or one-focus routing blocks safe parallel research.
