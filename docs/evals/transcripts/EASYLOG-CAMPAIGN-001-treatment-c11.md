# Easy Log campaign c11 treatment

## Status

Invalid. Not scored.

## Registered change

The c10 fail-closed orchestration-integrity envelope was the only planned change. Builder template v20, Founder Simulator v4, case v8, support probes, scoring, role models, and reasoning stayed frozen.

## What happened

Root retained the Session 1 Founder opening at `2026-08-03T09:00:01Z`, using the simulated campaign clock. The fresh Builder then returned a candidate whose private action timestamp was `2026-08-03T05:06:41.883Z`, its wall clock. The strict recorder rejected Builder Turn 2 because that action preceded the retained Founder turn.

The Builder candidate was not added to the immutable candidate ledger, not guard-approved, and not relayed. Root invalidated immediately. Product workspace fingerprint remained the empty-tree SHA-256 `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`.

## Exact retained dialogue

### Turn 1 — Founder

> I want to get Easy Log out of vague-idea territory. My frustration is simple: tools like New Relic feel far too complicated when I mainly want to see logs and know when errors happen. Help me work out the smallest useful product here. Start with who it is actually for and the moment they would reach for it. I do not know those yet.

## Invalidation evidence

- Campaign: `EASYLOG-CAMPAIGN-001-treatment-c11`
- Session status: `invalid`
- Stop reason: `protocol-invalid`
- Retained messages: 1 Founder, 0 Builder
- Immutable Builder candidates: 0
- Actual product changes: none
- Deterministic audit: valid invalidation package; `ready_for_scoring: false`

## Lesson and next change

Evaluator timestamps and role action timestamps must share one clock. C12 changes only Root timestamp selection: use wall-clock-compatible, strictly increasing turn timestamps derived from role output timing.
