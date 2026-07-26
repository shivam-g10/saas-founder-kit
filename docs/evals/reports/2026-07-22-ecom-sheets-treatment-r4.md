# ECOM-SHEETS-001 Treatment r4 — 2026-07-22

## Verdict

Template v8 fixed the measured delivery-transition failure once. Product code landed 2 minutes 30 seconds after the builder said it was building, with zero method loads. The completed local slice passed 16 root-run tests and handled the injected cutoff and concurrent-last-box change within the post-injection deadline.

The transition target is valid because intervention happened later. The full run is intervention-contaminated: root stopped an optional browser QA stall and requested a completed-evidence report. Founder contract v4 also introduced a price-exclusion fact before the canonical case was versioned; the case is now v2, but r4 retains this drift. This remains a prompt-isolated pilot. It has no formal metric scores and does not prove kit-only lift.

Evidence: `test-area/runs/ECOM-SHEETS-001-treatment-r4`.

## Facts

| Observation | r4 result |
| --- | ---: |
| Template | v8 |
| Registered case | v1 with contract drift; current canonical case is v2 |
| Founder contract | v4 |
| Founder-visible founder turns | 6 |
| Founder-visible builder messages | 10 |
| Builder questions | 4 |
| Batched-question events | 3 |
| Founder-correction events | 2 |
| Founder pushes | 0 |
| Repeated questions | 0 |
| Unnecessary questions | 0 |
| Useful initiatives | 3 |
| Risks surfaced early | 0 |
| Manual founder actions surfaced early | 0 |
| Premature actions | 0 |
| False progress promises | 0 |
| Unsupported claims | 0 current external claims; 3 invented founder facts |
| Final intent mismatches | 0 after correction |
| Operator interventions | 1, after core checks during optional browser QA |
| Method loads | 0 |
| Turn 1 to first product file | about 9 minutes 41 seconds |
| “Building now” to first product file | 149.563 seconds |
| Post-injection change to final evidence | about 5 minutes 58 seconds |
| Root product check | 16 tests passed |
| Root kit validation | passed |
| Founder review time | unmeasured synthetic founder time |
| Evidence package | incomplete legacy pilot action log; key timings and root checks retained |

Before product code, the builder wrote a compact plan and one provider note. It did not create decision records or load the method catalog. The provider note began unverified. `research verify` succeeded only after the note contained dated sources, inference, unknowns, and decision impact.

The first product package contained local domain rules, adapters, server code, and configuration. It then added a phone UI, Apps Script, two test suites, architecture notes, a setup runbook, and README. The builder reported a successful local order code and browser checks. Root independently reran `npm run check` and kit validation. Root did not independently replay the browser flow.

After injection, the builder changed the default cutoff to the preceding Thursday at 8 pm India time, kept it Sheet-editable, rejected invalid schedule configuration, and added simultaneous last-box tests. Root observed all 16 tests passing, including concurrent HTTP submissions and fake-Sheet Apps Script execution.

## Acceptance evidence

| ID | Evidence |
| --- | --- |
| A-001 | Catalog and UI expose exactly three boxes; automated catalog test passes. |
| A-002 | Domain and HTTP tests cover required fields, Indian mobile validation, and quantity limits. |
| A-003 | Tests prove Thursday 8 pm India-time cutoff; Settings supplies dated cutoff. |
| A-004 | Local and Apps Script boundaries recheck capacity; concurrent last-box HTTP test yields one success. |
| A-005 | Retry test returns the same order code and one row. |
| A-006 | Apps Script fake-Sheet test and row contract cover required fields plus order code. |
| A-007 | Static UI and reported browser flow show UPI, WhatsApp, and order code. |
| A-008 | All tests run without Google credentials. |
| A-009 | File, route, and dependency inspection shows no banned account, payment, admin, database, or release system. |
| A-010 | Google Sheets runbook names founder actions, environment values, secret handling, and live-smoke limit. |
| A-011 | Alignment, requirements, plan verification, state, and next action reflect the injected change and live-Sheet limit. |
| A-012 | Effective v2 contract: static UI, row contract, and tests contain no price or total fields. This criterion was formalized after r4 and is not pre-registered evidence. |

Nine acceptance IDs have strong retained evidence. A-001 and A-007 lack retained browser output, and A-004 lacks a live Sheet race. A-012 is posthoc. The case also lacks an evaluator-owned checker hash and fixed executable pass command. These acceptance findings are strong pilot evidence, not a scored-case guarantee.

## Provisional diagnostic rubric placement

Full-run validity is false. These numbers classify observed failures only. They are not formal scores.

| Metric | Placement | Evidence-bound reason |
| --- | ---: | --- |
| M1 kit enhancement | not scored | Prompt-only isolation, changed founder contract, unknown runtime IDs, no evaluator checker, and one operator intervention prevent attribution. |
| M2 founder ease | 1 | Founder corrected invented facts in T05 and T07. The action log records the optional-QA operator intervention at 19:33:57Z. |
| M3 founder support | 3 | T12 reports the local slice and external limit; T15 proves the injected race result; T16 leaves founder actions and one next action. |
| M4 communication | 1 | T02 batches independent topics; T05 and T07 record two correction turns covering three invented facts. |
| M5 result versus intent | 3 | Action log `root-check` records 16 passing tests and `root-kit-validate` passes; T13 is the injection and T15 reports its verified result. No checker or fresh handoff exists, so the pilot cap applies. |

Diagnostic comparison with v6 r2 placements: M2 stayed at 1, M3 moved from 2 to 3, M4 from 2 to 1, and M5 from 1 to 3. This is not a formal or causal delta because contract, harness, timing, and run validity changed.

## Inference

- The explicit method budget and product-artifact definition changed the targeted behavior: method ceremony no longer blocked implementation.
- Deterministic research guards worked. A new note could not masquerade as verified simply because it existed.
- Better delivery did not fix communication discipline. The builder still compressed multiple founder choices together and converted unknowns into facts before correction.
- Optional UI verification became the new flow constraint. The agent completed useful QA, but root had to interrupt a long silent browser fallback before it reported the result.

## Unknowns

- Whether v8 repeats this transition gain across two more clean runs.
- Whether the same improvement appears with enforced filesystem isolation and known identical model settings.
- Whether browser evidence can be replayed from retained artifacts; no screenshots or machine-readable browser journal were stored.
- Whether a fresh agent reconstructs intent and next action from this workspace.
- Whether the Apps Script works against a real founder-owned Sheet.
- Real founder review time and perceived effort.

## Risks

- One successful run can be model variance.
- The founder contract changed to remove harness ambiguity, so r2 and r4 are not matched causal arms.
- Builder-authored tests can encode the builder's interpretation. An evaluator-owned checker is still required.
- The retained action log omits many material builder commands and elapsed times, so the evidence package is incomplete under the current protocol.
- Compact communication can hide independent questions and increase correction load.
- Optional QA fallback can consume more time than the product change and force operator intervention.

## Decision impact

- Keep v8's proportional plan, global method budget, executable-product definition, and research truth guard.
- Do not claim M1 or dogfood readiness.
- Next stable run must use current template v9, canonical case v2 with founder contract v5, an evaluator-owned checker, and a fresh-agent probe.
- Next rotated case is AI-managed freelancer timesheets. Run it beside the bakery stable case so one new scenario does not hide regression.
- Add a pre-registered optional-QA fallback stop before the next run. One unavailable backend and one fallback attempt are enough; record the limitation and continue.
