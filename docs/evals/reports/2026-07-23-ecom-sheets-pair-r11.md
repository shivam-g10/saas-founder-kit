# ECOM-SHEETS-001 matched pair r11

- Date: 2026-07-23
- Treatment: template v15
- Control: base agent
- Classification: valid prompt-isolated matched-pair pilot; not formal scored evidence
- Provisional M1: 2

## Comparison

| Metric | Treatment | Control | Delta |
| --- | ---: | ---: | ---: |
| M2 founder ease | 1 | 1 | 0 |
| M3 founder support | 3 | 3 | 0 |
| M4 communication | 3 | 2 | +1 |
| M5 result versus intent | 1 | 1 | 0 |
| C1 curiosity | 4 | 3 | +1 |
| C2 synthesis | 3 | 4 | -1 |
| C3 dialogue loop | 4 | 4 | 0 |
| C4 founder context | 3 | 2 | +1 |
| C5 cognitive burden | 1 | 1 | 0 |

Treatment passed 8 of 15 frozen A-IDs. Control passed 3. Treatment reached product source 1 minute 12.713 seconds faster and first proof about 2 minutes 45 seconds faster.

## What the kit improved

- Builder asked about the recent failure, end-to-end customer journey, and brand and trust before proposing the product.
- No founder push was needed to obtain a recommendation.
- Treatment tested idempotency, cutoff, concurrency, payment handoff, local adapter, and forbidden scope through the evaluator contract.
- Treatment wrote rich founder intent, requirements, and verification evidence. Control wrote none.
- Treatment showed order and success states before a visible interaction revision. Control showed only the closed state.

## What the kit made worse or failed to improve

- Treatment's first package replaced the named Sheet boundary with a local ledger, export, and operator view. Control preserved Sheets.
- Treatment needed three correction turns. Control needed one push and two corrections. Founder burden was equal by rubric.
- Treatment synthesis was less accurate and still too long.
- Treatment durable state was rich but stale after final acceptance.
- Treatment added `Local review demo` to customer copy.
- Both arms failed final critical acceptance and scored M5 1.

## Why M1 is 2

Treatment improved M4 and at least two conversation dimensions without adding a new critical failure class. It also passed five more deterministic checks. It does not reach M1 3: founder ease and result scores did not improve, synthesis regressed, and durable next action was wrong.

## Confounds

- Filesystem and network isolation were prompt-only.
- Model identifiers and reasoning settings were unavailable.
- Arms ran sequentially.
- Founder Simulator disclosed different cards in response to different dialogue.
- Frozen checker uses static markup and a first-correction conversation parser.

## Next change

Keep v15 cumulative pacing. In v16:

1. preserve explicitly named operator systems by default;
2. keep a fixed-slice explain-back under 180 words;
3. make Founder Simulator disclose all known acceptance-critical corrections in one natural response after the first full package;
4. trace required request identity, retry behavior, saved statuses, semantic UI, provider setup, and canonical closeout end to end;
5. ban evaluator and internal review wording from customer surfaces;
6. mark feedback incorporated only after a changed artifact is re-shown.
