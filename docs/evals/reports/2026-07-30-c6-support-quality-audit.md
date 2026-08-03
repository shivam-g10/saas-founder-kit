# C6 Builder Support Quality Audit

## Status

- Eval validity: structurally valid through Session 10.
- Campaign status: running; evidence package is not complete or ready for formal scoring.
- Product status: proof of concept. MVP not proven.
- Claim boundary: treatment-only C6 cannot prove kit lift.

## Why guidance changes now

Founder behavior was strong enough to expose builder-support defects without evaluator coaching. The next iteration freezes founder behavior and changes one thing: a builder-owned support pass before recommendations, proof claims, rendered review, and handoff.

## Retained failure evidence

1. Invented history. Session 2 Turn 4 wrote “last Saturday's last box” and “two customers had been promised it” before the operator sequence was known. Session 8 Turn 7 corrected the repeated premise.
2. Invalid authority boundaries. Session 5 Turn 4 proposed owner-facing protection without checking owner rights or starting-stock entry. Turn 6 then proposed founder ownership, conflicting with independent operator ownership. Founder corrections at Turns 5 and 7 forced both checks.
3. Contradictory rendered proof. Session 8 Turn 10 presented a Confirmed row whose payment checkbox was unchecked while status claimed an operator-recorded payment check. Founder found it at Turn 11.
4. Unsafe external handoff missed. The product had an `Open in WhatsApp` action across earlier sessions, but only the founder's Session 9 audit exposed that it opened a recipient chooser with no customer identity. The candidate recipient-specific link adds personal data and remains blocked on actual operator behavior.
5. Stale continuation evidence. After Session 10, the campaign resumable state still said to start Session 7, and the concern audit remained marked as updated after Session 8. Fresh-agent continuity therefore did not match the live campaign even though session workspace chaining passed.

## Prior failure and single change under test

Prior failure: C6 builders often responded well after founder challenge, but the founder had to discover material truth, safety, correctness, rendered-state, and handoff defects that routine builder inspection could have found.

Single change: template v20 preserves v19 founder behavior and adds one compact support-quality pass. Before recommending, building, presenting proof, or closing, the builder checks premise provenance, actor and authority limits, external handoff identity, cross-state consistency, evidence level, and durable continuation. It performs routine probes itself and asks the founder only for unavailable context or material judgment.

## Next eval boundary

Keep the founder simulator, case, models, reasoning, relay protocol, fresh-builder rule, and evaluator-owned checks frozen. Run matched control and v20 treatment. Score `support-quality-rubric-v1.md` beside the existing rubric. Count founder-rescue events. Do not infer kit lift from C6.
