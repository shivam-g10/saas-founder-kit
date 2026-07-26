# Guide: Research lanes and freshness

Kit-owned. Applies whenever a claim, market question, or provider capability needs evidence.

MUST: classify the question as look-up, analyzable, or experiment-only. Run `sfk methods cynefin` only when that classification is unclear. Research only look-up and analyzable questions; experiment-only questions get the cheapest real probe instead.

## Two lanes, never mixed

- `market`: ICP, alternatives, demand, positioning, claims, risks. For founder judgment.
- `builder`: current provider features, regional availability, costs, limits, setup, operations. For implementation.

## Before any external research: the founder

How the founder's domain actually works — the process, the norms, the vocabulary, the edge cases, the constraints — is research, and the founder is the primary source for it. It is faster, more specific, and more current than anything external. Capture what changes the current package first, using `current-state` only when those facts are missing, and record it in `docs/product/alignment.md`. External research fills the gaps the founder cannot answer: regulation, provider facts, competitors, market claims.

Competitor tools are not domain understanding. Knowing what other products exist tells you nothing about how the work happens.

## Rules

- Probe existing project knowledge first, then verify against current primary sources. Date every time-sensitive fact.
- Before the first executable artifact, research only a provider fact that can change that artifact. Defer broader provider notes and future-package research.
- You feel confident about a claim without a dated source → apply `hypothesis`: name what would change if you are wrong, then run the cheapest check.
- Need a number nobody has measured → apply `fermi` before opening a search tab.
- One canonical current note per capability. Update only meaningful changes; Git keeps history.
- A newly created note is unverified. Verify it only after its facts contain primary sources checked on the verification date and every required section contains real content.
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
