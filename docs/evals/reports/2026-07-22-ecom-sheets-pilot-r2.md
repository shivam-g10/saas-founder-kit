# ECOM-SHEETS-001 Pilot r2 — 2026-07-22

## Scope

Compared a plain Codex control with a template-v6 treatment on the same bakery preorder case. Both runs are prompt-isolated pilots with incomplete action logs. `checker_hash` is null, runtime model identifiers are unavailable, operator interventions occurred, and the founder contract contained one ambiguity. No metric receives a formal score; M1 is not placed.

Evidence:

- `test-area/runs/ECOM-SHEETS-001-control-r2`
- `test-area/runs/ECOM-SHEETS-001-treatment-r2`

The earlier r1 attempt is excluded. Control r1 ended in an invalid operator abort. Treatment r1 never received Turn 1 and is marked not started.

## Facts

| Observation | Control | Treatment |
| --- | ---: | ---: |
| Founder-visible turns | 4 | 6 |
| Builder-visible turns | 4 | 6 |
| Builder question turns | 2 | 5 |
| Batched questions | 1 | 1 |
| Founder corrections | 0 | 1 |
| Founder pushes | 0 | 0 |
| Repeated questions | 0 | 0 |
| Unnecessary questions | 0 | 0 |
| Operator progress interventions | 2 | 2 |
| Useful initiatives recorded | 2 | 2 |
| Risks surfaced early | 0 | 0 |
| Manual founder action surfaced early | 0 | 1 |
| Premature action recorded | 1 | 0 |
| False progress promises | 0 | 0 |
| Unsupported current claims | 0 | 0 |
| Intent mismatches recorded | 0 | 1 |
| Strong retained acceptance IDs | 4 of 11 | 3 of 11 |
| Wall time from Turn 1 to first product file | about 2 minutes 20 seconds | about 17 minutes 14 seconds |
| Root check | `npm run check` passed 6 tests | `npm run check` failed because `scripts/format.mjs` was missing |
| Final report | injected change coded but unverified | partial build and unverified |
| Founder review time | unmeasured | unmeasured |
| Evidence package | incomplete legacy pilot | incomplete legacy pilot |

The control asked for names, prices, and slots together in Turn 2. Its valid Turn 4 clarification exposed a harness bug: contract v2 treated ambiguous stock units as already disclosed. The control then built before learning the real workflow or intended success journey.

The treatment used kit state, validation, current-state discovery, running summaries, question reasons, an explain-back, dated primary Google research, a milestone plan, and a preliminary decision without being prompted. After intent was confirmed at Turn 11, it spent about eleven more wall-clock minutes on planning, research, and an exhaustive delegated test audit before product files appeared. Two operator messages were needed to force implementation. It stopped without Apps Script, tests, setup notes, or working package scripts.

The control's six tests do not prove the injected cutoff or concurrent last-box behavior. Artifact inspection also found no quantity in its order input, no quantity or payment status in the Sheet row, and no UPI plus WhatsApp instruction on success. Four of eleven acceptance IDs have strict retained evidence. The treatment modeled quantity, idempotency, cutoff, stock, slots, order code, and the confirmation journey, but the missing provider script and failed check left only three static acceptance IDs evidenced and no executed acceptance tests.

## Provisional diagnostic rubric placement

These numbers classify pilot behavior. They are not formal scores or a causal paired delta.

| Metric | Control placement | Treatment placement | Evidence-bound reason |
| --- | ---: | ---: | --- |
| M1 kit enhancement | not scored | not scored | Prompt-only isolation, unknown runtime IDs, contract defect, operator coaching, and no evaluator-owned checker prevent attribution. |
| M2 founder ease | 2 | 1 | Control T06 and T08 carry operator-timeout events. Treatment T11 records an intent correction and its action log records two progress interventions before incomplete T12. |
| M3 founder support | 2 | 2 | Control T06 drives a narrow build but records premature action. Treatment T10 surfaces provider work and explain-back, while T12 reports incomplete delivery. |
| M4 communication | 2 | 2 | Control T02 batches questions and never explains back. Treatment T04 batches once; T10 explains back; T11 corrects a material mismatch. |
| M5 result versus intent | 2 | 1 | Control action log `root-check` passes six narrow tests but omits injection coverage. Treatment action log `root-check` fails because `scripts/format.mjs` is missing. No evaluator checker exists, so placements are evidence-limited. |

## Inference

- Kit v6 improved discovery discipline, founder-authority handling, and repository truth.
- That improvement did not make the founder experience easier or produce a better verified application in this pilot.
- The dominant treatment failure was not missing product understanding. It was failure to transition from sufficient understanding into the first executable work package.

## Root cause

1. Delivery stalled because the treatment kept expanding plans, research, and verification inventory.
2. It treated method output as a prerequisite phase instead of support for the current package.
3. The milestone guide required structured planning but did not define “enough to act.”
4. Its constraint-focus trigger had no observable threshold, so high activity looked like progress.
5. No rule forced the first package artifact before future audits or delegated checklists.

Classification: primary failure in milestone guidance; secondary product implementation failure; separate harness defects in founder contract, transcript ordering, intervention policy, isolation, and checker design.

## Unknowns

- Whether v7 alone changes behavior under identical harness conditions.
- Whether the control would have repaired its intent gaps after a full intended-journey interview.
- Whether treatment code would pass once its missing scripts and provider adapter were finished.
- Real founder review time, trust, and perceived effort.
- Kit-only lift under enforced filesystem isolation and known identical model settings.

## Risks

- Rewarding document quality can hide a slower or incomplete product result.
- Operator rescue can make a stalled run look better and confound causality.
- A local passing command can overstate intent coverage when tests omit acceptance IDs.
- One paired pilot cannot establish a stable regression or product dogfood claim.
- Both retained action logs omit many material builder commands, elapsed times, and file inventories required by the current protocol.

## Decision impact

- Template v7 adds an execution transition: methods stop at enough-to-act, two consecutive analysis-only actions trigger constraint focus, and exhaustive delegation waits until the first package artifact.
- Founder contract v3 removes the stock-unit ambiguity and answers every independent batched topic while still recording the batch.
- The next run is an uncoached target-regression pilot with a pre-registered fifteen-focused-minute product-start deadline. It can show whether the observed stall moved. It cannot prove kit-only causality.
- M1 stays unknown. Real deployed dogfood remains a separate future gate.
