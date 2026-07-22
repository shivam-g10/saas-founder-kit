---
id: "0004"
title: Separate Market and Builder Research
status: committed
date: 2026-07-21
---
# 0004: Separate Market and Builder Research

## Context

Market understanding and implementation-provider facts answer different questions. Mixing them makes both hard to discover. Provider capabilities, prices, country availability, and portal steps change.

## Decision

Use two research lanes:

- Market: ICP, alternatives, demand, positioning, claims, and business risks
- Builder: auth, payments, AI, storage, deployment, and other implementation capabilities

Builder research uses primary sources, records verification date and requirements, expires after 30 days by default, and refreshes earlier after relevant events. Maintain one canonical current note per capability. Store meaningful current changes in the note and history in Git.

Warn about manual founder work when a likely option appears. Create an exact runbook only after provider confirmation and account context confirmation.

## Why

Future agents need current facts without replaying research. The founder needs business evidence without implementation noise.

## Trade-offs

- Freshness checks cost time and tokens.
- Thirty days is a useful default, not a guarantee of correctness.
- Current-note editing removes an easy chronological narrative; Git must supply it.

## Revisit trigger

Dogfood shows capability-specific freshness windows or an automated source-change check is needed.
