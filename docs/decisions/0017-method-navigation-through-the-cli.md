---
id: "0017"
title: Method Navigation Through the CLI
status: preliminary
date: 2026-07-21
research:
- problem-solving-methods
- agent-guidance-design
---
# 0017: Method Navigation Through the CLI

## Context

The kit must teach the founder's agent repeatable problem-solving methods it applies while thinking, without blowing up agent context or leaking consulting vocabulary to the founder. Research: [problem-solving-methods](../research/problem-solving-methods.md) (the 20-entry catalog), [agent-guidance-design](../research/agent-guidance-design.md) (teaching evidence).

## Decision

Methods live as kit-owned files in `.saas-founder-kit/guides/methods/`, one per method, frontmatter carrying `key`, `kind`, `group`, `use_for`, `when` (the trigger), and `founder_phrase` (the plain-language register). Agents navigate via the CLI, never by reading files directly: `sfk methods` prints the grouped when-to-use-what map; `sfk methods <key>` prints one method's teaching (apply steps, one worked example, external-referent checks). Phase guides invoke methods by key at trigger moments. The map README is rendered from frontmatter at init and drift-checked by `validate`. Milestone plans live in `docs/plan/` as Markdown whose sections force the reasoning; no CLI modeling of milestones yet.

This is a one-way door for template_version 3 projects but cheap to extend; recorded preliminary until the dry run verifies agents actually use it.

## Why

Progressive disclosure matches the position-effect and context-rot evidence: the map costs a few hundred tokens, one method a few hundred more, loaded exactly at the trigger moment. Frontmatter reuses the established machine-data pattern (decision 0011), and founder_phrase makes the no-jargon contract enforceable per method.

## Trade-offs

- Twenty small files instead of one thinking guide; navigation depends on agents following the pointer rule.
- Method teaching is duplicated into every initialized project; improvements require re-init until an upgrade path exists (decision 0014).
- Plan files have no CLI invariants yet; drift between plan status and state.yaml is caught only by guide discipline.

## Revisit trigger

The dry run or dogfood shows agents skipping `sfk methods` or dumping whole method files into context, or milestone drift appears twice — then milestones get CLI modeling.
