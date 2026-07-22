---
id: "0018"
title: Understanding Depth Enforced by Guides, Not the CLI
status: committed
date: 2026-07-21
---
# 0018: Understanding Depth Enforced by Guides, Not the CLI

## Context

A two-agent dry run (2026-07-22) exposed a sequencing failure: after four founder messages the agent had written three decisions, two research notes, a full plan, and chosen a stack, while its own alignment document recorded "customer evidence: none" and "external facts: none". Its plan listed guesses — a lead's percentage, a role weighting — next to the note "cheapest test: ask the founder directly (asked; awaiting reply)", and planned around the guesses anyway. Three causes: the interview guide's exit bar (one user, one painful moment) was clearable in two questions; no method or lane covered how the work actually happens today; and nothing said the founder's own knowledge is the primary research source.

## Decision

Understanding depth is enforced by guidance and agent discipline, not by CLI gates. `validate` does not block planning on interview completeness, and no new required artifact is introduced.

The guides carry the weight instead: a new `current-state` method (walk one recent real instance end to end, in the founder's vocabulary, including breakdowns and situational constraints); a rewritten understanding guide whose exit checks require describing both the current process and the intended experience from the artifact alone, plus a confirmed explain-back to the founder; a no-guessing rule stated in the understanding guide, the hypothesis method, and the plan section — anything the founder could answer in one message must be asked, never defaulted; and the research guide naming the founder as the primary domain source, distinct from competitor research.

## Why

The CLI is subordinate deterministic support, never the workflow driver (decision 0010, and the agent-orchestrates principle). A validate gate on understanding would make the binary police conversation quality, which it cannot judge, and would invite gaming the artifact rather than doing the work.

## Trade-offs

- Nothing blocks a rushing agent; discipline rests entirely on guidance being followed.
- Under hackathon pressure the understanding step is the most tempting to skip, and now nothing stops that but the guide's own checks.
- Domain knowledge lands in `alignment.md` sections rather than a dedicated document, keeping file count down at some cost to prominence.

## Revisit trigger

A clean dry run or the dogfood shows an agent still planning before understanding, or writing assumptions the founder could have answered.
