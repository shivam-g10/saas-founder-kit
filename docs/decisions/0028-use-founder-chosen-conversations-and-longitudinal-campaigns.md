---
id: "0028"
title: Use founder-chosen conversations and longitudinal campaigns
status: superseded
date: 2026-07-29
superseded_by: "0029"
---
# 0028: Use founder-chosen conversations and longitudinal campaigns

## Context

The product and eval treated one chat as a compressed SaaS lifecycle. The bakery r13 pilot moved from recent problem through exact business values, visual taste, implementation, change handling, rendered review, and closeout in about 33 minutes. That rewarded specification gathering and assumed the founder already knew choices such as colour direction. Real founder work moves across separate big-picture, research, GTM, product, build, and review conversations over days or weeks.

## Decision

The founder chooses every conversation challenge. Product stage, open needs, plans, and the agent's recorded next action are context and recommendations only. The agent records the active challenge, focuses one related knowledge need, uses the least-burdensome help, and stops when that challenge has a useful result, blocker, or natural pause.

Canonical alignment, research, decisions, plans, code, tests, renders, and inquiry learning carry continuity. Do not add a session diary to product state. Old open needs remain parked until the founder chooses a related challenge.

Main synthetic evidence becomes a longitudinal campaign with a persistent founder, shared evolving workspace, and a fresh builder context for every session. The founder agent chooses each session challenge. Single-session full-slice cases remain frozen micro-regressions.

## Why

This preserves founder authority over both product decisions and attention. It tests whether agents research, defer unknowns, evolve decisions, and leave useful artifacts for later conversations instead of optimizing for time to code in one chat.

## Trade-offs

- Campaigns cost more model time and are harder to compare because founder choices create path dependence.
- Fresh builders test handoff honestly but increase orchestration work.
- Canonical artifacts need disciplined updates; without a session diary, poor closeout is easier to expose and harder to hide.
- Micro-regressions remain useful for precise behaviors but cannot support the main product claim.
- A compact active challenge adds routing state. It must not become a founder-facing workflow or permanent transcript log.

## Revisit trigger

Revisit after three longitudinal campaigns or one real two-week dogfood journey. Change the model if founder-chosen challenges cannot be reproduced, fresh builders repeatedly need transcripts, canonical artifacts become noisy, or campaign cost exceeds the learning value.
