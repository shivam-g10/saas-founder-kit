---
id: "0029"
title: Evaluate concern depth, not tidy sessions
status: preliminary
date: 2026-07-29
supersedes: "0028"
---
# 0029: Evaluate concern depth, not tidy sessions

## Context

Campaign c4 kept one founder identity and fresh builders, but still sounded fake. Founder Simulator v3 forced one challenge per session, one-to-four-sentence replies, smallest-card disclosure, and closure after first useful progress. Case v2 required five sessions, three challenge IDs, a seven-day span, and a chained artifact list. That turned one real working arc into polished checkpoint chats.

The founder's retained Planning and Prospector tasks show another shape: one conversation may contain dozens of messages, several related concerns, objections, recap requests, and later implementation authorization. Founder may also send one-word choices, consecutive additions, or a next-day `Continue`. Some conversations remain legitimately short.

## Decision

Keep the founder agent's full dialogue memory across sessions. Keep every builder fresh with workspace artifacts and no prior transcript.

Treat conversation, concern, and product stage as different things. Founder owns conversation opening and every direction change. One conversation may carry several concerns; one concern may cross conversations.

Evaluate each material concern through opening, work, explicit disposition, durable result, and later reuse or revision. Record asks, objections, corrections, and scope additions in evaluator-owned concern lineage. Open or dropped material concerns block scoring.

Allow consecutive founder messages and uneven message length. Stop only on actual resolution, pause, changed focus, external blocker, timebox, or campaign closure. Intermediate useful progress does not close a session.

Use two sessions only as the minimum needed to test one fresh-builder boundary. A twelve-session maximum limits cost. Session count, time span, turn count, and message shape remain diagnostics, not quality targets. Do not require a fixed sequence or artifact shopping list.

## Why

This tests retained understanding and causal depth. It removes incentives to split work, recite fixtures, or manufacture closes while preserving deterministic isolation and evidence checks.

## Trade-offs

- Concern classification needs root judgment and human audit for missed asks.
- Organic paths reduce direct run-to-run comparability.
- Full founder memory increases context use.
- A two-session minimum proves continuity mechanics but not a week of product value.
- Shape diagnostics can reveal uniformity but cannot prove human realism alone.

## Revisit trigger

Revisit after one valid v2 campaign and one real multi-day founder dogfood journey. Change if root concern classification is unreliable, fresh builders still require founder reconstruction, founder context cost becomes excessive, or organic campaigns cannot be compared usefully.
