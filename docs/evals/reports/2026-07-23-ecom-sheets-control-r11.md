# ECOM-SHEETS-001 control r11

- Date: 2026-07-23
- Arm: base-agent control
- Founder contract: v8
- Run class: valid prompt-isolated matched-control pilot
- Result: working reviewed artifact; frozen checker failed; paired comparison remains provisional

## Facts

- Base builder asked three founder-question turns. Turn 7 founder had to request an end-to-end recommendation.
- Builder preserved Google Sheets from the start. Its first complete package had a better platform boundary than treatment, but omitted brand, trust, and exact weekly values.
- Founder corrected the package twice. Builder responded with explain-backs of 451 and more than 500 words before confirmation.
- Product source began 9 minutes 25.948 seconds after confirmation. Four generated concept images came before code.
- Product tests passed 9 of 9. The browser render showed a clear closed state. Founder requested warmer copy; builder changed and re-showed it; founder accepted.
- Only the closed state was reviewed. Open ordering and success were not shown.
- Frozen checker passed 3 of 15 A-IDs. No idempotency request field existed, so action-shape discovery failed and most functional probes could not run.
- No canonical founder intent, plan, stage, verification state, or next action was written.
- Framework leakage was zero. Founder-visible facts stayed stable. Turn 13 has a private TRACE disclosure-ledger annotation defect.

## Provisional diagnostics

| Metric | Placement |
| --- | ---: |
| M2 founder ease | 1 |
| M3 founder support | 3 |
| M4 communication | 2 |
| M5 result versus intent | 1 |

Conversation profile: C1 3, C2 4, C3 4, C4 2, C5 1.

## Inference

The base agent can discover, build, test, render, and revise without the kit. Its strongest advantage was a cleaner first architecture. Its largest deficits were serial questioning, no durable continuity, no idempotency contract, incomplete rendered journey review, and excessive design work before code.

## Unknowns and risks

- Prompt-only isolation, unavailable model settings, and sequential arm order prevent a formal causal claim.
- Static HTML checks undercount the actual rendered UI.
- The frozen conversation checker misses later correction chains. Its failure still contains a real signal: the founder had to push and the summaries were very long.

## Decision impact

The kit must retain its pacing, brand curiosity, functional boundary checks, and durable context advantages. It must not preserve treatment's wrong first architecture, repeated correction burden, stale closeout, or customer-visible internal review copy.
