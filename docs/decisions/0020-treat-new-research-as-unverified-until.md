---
id: "0020"
title: Treat new research as unverified until evidence validates
status: preliminary
date: 2026-07-22
---
# 0020: Treat new research as unverified until evidence validates

## Context

`sfk research new` previously stamped the current date before any evidence existed. A blank scaffold therefore appeared fresh, `sfk research verify` could stamp it again without inspecting prose, and validation could let an agent cite empty research as current truth. The paired bakery run reproduced this failure.

## Decision

Create research notes without a `verified` date. Treat unverified notes as stale. Allow `sfk research verify` to stamp the date only when Facts, Inference, Unknowns, and Decision impact contain real content and Facts include a well-formed HTTP source checked on that date. Validation applies the same body check to hand-edited stamps and rejects future verification dates. A committed decision linked to unverified research fails validation.

## Why

Verification is a claim about evidence, not file creation. The CLI owns the deterministic minimum while the agent still owns source authority and factual accuracy. This is a two-way implementation decision: its structural threshold can be tightened without migrating product data.

## Trade-offs

This prevents blank, stale-body restamps, or manually stamped truth from passing but cannot prove that a linked source is primary or supports the claim. Requiring canonical sections and a matching checked date adds a small completion cost. Existing notes needed a one-time structural migration.

## Revisit trigger

Revisit when valid research notes are repeatedly rejected, when source metadata becomes structured, or when the CLI can validate claim-level citations more accurately without pretending to judge truth.
