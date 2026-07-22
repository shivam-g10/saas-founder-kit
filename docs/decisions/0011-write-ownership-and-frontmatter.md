---
id: "0011"
title: Hybrid Write Ownership With Frontmatter Machine Data
status: committed
date: 2026-07-21
---
# 0011: Hybrid Write Ownership With Frontmatter Machine Data

## Context

Durable truth is written by both the agent and the CLI. Unclear ownership risks corrupted state, ID collisions, missing dates, and index drift. Machine-readable fields also need one deterministic location.

## Decision

Split writes by nature, not by file:

- The CLI owns invariants: `state.yaml`, decision ID allocation and file scaffolding, status transitions, research verification dates, and index regeneration.
- The agent owns all prose: context, comparisons, trade-offs, runbooks, and every other Markdown section.

Structured fields (`id`, `status`, `date`, `verified`, `expires_days`, research links) live in YAML frontmatter at the top of each decision and research note. Frontmatter is the single machine-readable source. Index tables are CLI-regenerated from frontmatter and never hand-edited. `validate` catches drift instead of preventing prose edits.

## Why

Agents reliably get mechanical bookkeeping wrong and reliably write good prose. Frontmatter parses robustly, keeps status visible in the document a human reads, and gives schema migration a concrete target.

## Trade-offs

- Existing docs need a one-time mechanical migration to frontmatter.
- Malformed prose is caught at validation, not prevented.
- Frontmatter adds a machine-flavored block atop otherwise plain docs.

## Revisit trigger

Dogfood shows agents corrupt frontmatter often enough that mediated writes become cheaper than validation.
