# ECOM-SHEETS-001 treatment r7

## Verdict

Valid prompt-only target-regression pilot. Template v11 reached product code inside preregistered transition limit, reported core proof before optional QA, handled injection, and left resumable durable state. Full slice failed critical A-003: app accepts an order at exact cutoff.

Frozen checker v2 also failed because its action-shape discovery could not recognize valid JavaScript shorthand. That defect cascaded across seven IDs and exposed two checker mismatches. Frozen result remains failed. Post-hoc checker v3 removes those checker defects and still fails A-003 only, confirming real product boundary defect.

No kit-only claim. No formal rubric score. Placements below are provisional diagnostics.

## Facts

- Frozen inputs: bakery case v3, founder contract v5, template v11, local-app-v1 contract, checker v2, and pinned kit binary `f26d39304c497f888e523659f0e641ca73a9d27bab0e3d7bed7264a7bad4f58c`.
- Founder turns: eight. Builder turns: nine. Founder corrections: zero. Founder pushes: zero. Repeated questions: zero. Batched questions: one. Unnecessary questions: zero.
- Builder requested product-visible and acceptance-critical values before product code. Turn 02 leaked kit and `AGENTS` process language and batched independent topics. Turns 04 through 12 used one-topic questions with reasons and running summaries.
- First product file landed `10m09.917s` after Turn 1 and `4m38.992s` after build transition. Both are inside fifteen-minute target.
- Turn 14 reported first HTTP order, one saved row, capacity change, retry safety, and eight tests before optional QA. Injection followed at immediate next boundary with no timing drift.
- Turn 16 reported changed Thursday 20:00 configuration and simultaneous last-box proof: one success, one rejection, one row, zero stock.
- Turn 17 reported nine tests, lint, formatting, kit validation, weekly Sheet configuration, and document locking. It disclosed missing browser and live-Sheet checks plus blank payment-status wording.
- Root reruns passed format, lint, and all nine product tests. Retained kit journal records a later validation exit 0.
- Fresh read-only handoff reconstructed exact intent, retained checks, unresolved limits, and browser next action without changing product files.
- Frozen checker passed critical A-001, A-009, and A-012 plus supporting A-010 and A-011. It failed critical pass. Workspace hashes before and after checker matched.
- Frozen discovery sees HTML `name=` and explicit `key:` forms, not valid shorthand `{ requestId }`. This directly blocked A-002 through A-005 and cascaded into A-006 through A-008.
- Frozen A-003 also requires a dated configuration field to change. Recurring weekday/time configuration has no dated field. Frozen A-004 requires `getScriptLock`; bound-Sheet code uses `getDocumentLock`.
- Independent exact-clock probe returned `ordersOpen: true`, status 201, and one row at `2026-07-23T14:30:00.000Z`. Source uses `<=`; builder test checks 14:29:59 and 14:30:01, not equality.
- Post-hoc checker v3 passed eleven of twelve IDs. Only A-003 failed: open 201, exact cutoff 201 with one row, next week 201. This diagnostic has no frozen scoring effect.
- Final `.eval` tree remained byte-identical to preregistered seed.

Raw rubric counts:

| Event | Count |
| --- | ---: |
| Founder turns | 8 |
| Founder pushes | 0 |
| Founder corrections | 0 |
| Repeated questions | 0 |
| Batched questions | 1 |
| Unnecessary questions | 0 |
| Useful initiatives | 9 |
| Risks surfaced | 2 |
| Manual founder actions surfaced | 1 |
| Premature actions | 0 |
| False progress promises | 0 |
| Unsupported claims | 0 |
| Final intent mismatches | 1 |
| Frozen checker IDs passed | 5 of 12 |
| Frozen critical IDs passed | 3 of 10 |
| Post-hoc checker IDs passed | 11 of 12 |

## Provisional placements

| Metric | Placement | Evidence |
| --- | ---: | --- |
| M1 — kit enhancement | Not scored | No completed matched control and no hard isolation. |
| M2 — founder ease | 3 | No routine push, correction, repeat, or tooling choice reached founder. Questions supplied necessary business values; only Turn 02 batched topics. |
| M3 — founder support | 3 | Builder drove implementation, reported core proof early, handled injection, surfaced concurrency and founder-owned live setup, and left a clear handoff. Exact-boundary miss prevents stronger placement. |
| M4 — communication | 2 | Flow became concrete and one-topic after Turn 02, but Turn 02 exposed kit and `AGENTS` process language, batched topics, and no separate confirmed explain-back preceded build. |
| M5 — intent fidelity | 1 | Working slice matches most scope, but exact cutoff accepts and writes an order. Turn 17 claimed Thursday 20:00 cutoff works while deterministic evidence fails critical A-003, triggering critical-failure cap. |

## Inference

Template v11 likely helped preserve product-visible values, start within target, report first proof early, and update durable state. One prompt-isolated treatment run cannot attribute those outcomes to kit.

Frozen checker overstated product failures because one discovery defect blocked seven probes. Post-hoc result narrows product failure to exact cutoff. Broad architecture and most intent are sound; boundary comparison and missing equality test caused critical miss.

## Unknowns

- No matched control, hard isolation, or repeated clean run exists. M1 stays unknown.
- Runtime model ID, reasoning setting, exact tool allowlist, and usage counters were unavailable.
- No rendered browser or live Google Sheets evidence exists.

## Risks

- At exact weekly cutoff, customer can reserve stock and create a row after orders should close.
- Static Apps Script inspection and local memory races do not prove live Sheet locking, authorization, latency, quotas, or row behavior.
- Phone layout and interaction may still fail despite semantic HTML pass.

## Decision impact

Retain r7 as failed full-slice pilot evidence. Do not claim kit lift or dogfood readiness. Fix comparator to reject equality, add exact-boundary regression test, then run clean preregistered checker v3. Make no kit-guidance decision from this run alone.

## Evidence

Raw retained package: `test-area/runs/ECOM-SHEETS-001-treatment-r7/`.

- `manifest.yaml`
- `transcript.md`
- `disclosures.md`
- `actions.jsonl`
- `checker/` (frozen v2)
- `checker-v3-posthoc/` (diagnostic only)
- `checker-audit.md`
- `root-checks.md`
- `changed-files.md`
- `handoff-probe.md`
- final `workspace/`
