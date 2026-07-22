# Guide: Research lanes and freshness

Kit-owned. Applies whenever a claim, market question, or provider capability needs evidence.

MUST: before researching anything, apply `sfk methods cynefin` — classify the question as look-up, analyzable, or experiment-only. Research only look-up and analyzable questions; experiment-only questions get the cheapest real probe instead.

## Two lanes, never mixed

- `market`: ICP, alternatives, demand, positioning, claims, risks. For founder judgment.
- `builder`: current provider features, regional availability, costs, limits, setup, operations. For implementation.

## Before any external research: the founder

How the founder's domain actually works — the process, the norms, the vocabulary, the edge cases, the constraints — is research, and the founder is the primary source for it. It is faster, more specific, and more current than anything external. Exhaust it first (`sfk methods current-state`, and the interview guide), and record it in `docs/product/alignment.md`. External research fills the gaps the founder cannot answer: regulation, provider facts, competitors, market claims.

Competitor tools are not domain understanding. Knowing what other products exist tells you nothing about how the work happens.

## Rules

- Probe existing project knowledge first, then verify against current primary sources. Date every time-sensitive fact.
- You feel confident about a claim without a dated source → apply `hypothesis`: name what would change if you are wrong, then run the cheapest check.
- Need a number nobody has measured → apply `fermi` before opening a search tab.
- One canonical current note per capability. Update only meaningful changes; Git keeps history.
- Every note separates facts, inference, unknowns, and decision impact.
- Warn the founder early when a likely option creates manual work (accounts, keys, verification, legal). Write the exact runbook only after the founder confirms provider and account context (see `runbooks.md`).

## CLI

- Create: `sfk research new <slug> --lane market|builder --purpose <one-line>`
- After re-verifying facts: `sfk research verify <slug> [--expires-days <n>]`
- `sfk validate .` flags stale notes. A stale note that a committed decision depends on is an error: re-verify before acting on it.

## Done when — check against the artifact

- The note's facts all carry dates and sources; inference and unknowns are separated.
- `sfk validate .` reports the note fresh.
- Experiment-only questions from the classification appear as probes in the plan, not as research tasks.
