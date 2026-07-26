# ECOM-SHEETS-001 Treatment r3 — Invalid timing run

## Verdict

Do not score or compare this run. Root stopped at fifteen wall-clock minutes from Turn 1, while the pre-registered rule said fifteen focused builder minutes. The platform exposed no retained active-time counter.

Evidence: `test-area/runs/ECOM-SHEETS-001-treatment-r3`.

## Facts before the invalid stop

- Template: v7.
- Isolation: prompt-only pilot.
- Evidence package: incomplete legacy action log under the current protocol.
- Founder contract: v3.
- Founder turns: 7. Builder turns: 6. No builder completion turn.
- Founder corrections: 3. Batched builder questions: 3.
- One founder-simulator response omitted a canonical delivery-window sentence. The next builder question recovered it; root logged the harness error.
- The final target correction arrived in Turn 13 at `2026-07-22T18:47:06Z`.
- Before any product file, the builder loaded fifteen method teachings, created a six-section plan, created a blank research note marked verified, created two decision records, changed stage, hit one invalid decision transition, repaired it, and validated the kit.
- No file under product source, public UI, provider adapter, or tests existed when root interrupted at `2026-07-22T18:54:58Z`.

## Inference

The stop cannot prove v7 would never start implementation. It does prove v7 failed its narrower observable target before interruption: the agent expanded method work, research, decisions, and plan detail after the fixed target was clear and before the first executable artifact.

## Root cause

The v7 execution-transition rule conflicted with stronger surrounding language:

- every plan section still named a method;
- the guide said writing the plan was the thinking;
- research required a method call before any lookup;
- decisions required a method call at every decision point;
- no explicit method budget distinguished a fixed reversible slice from a broad uncertain milestone.

The agent followed the heavier path. A late “do not over-plan” rule did not override repeated earlier triggers.

## Harness correction

- Replace unmeasurable focused-time deadlines with wall-clock time starting after target confirmation and no unresolved founder blocker.
- Keep operator intervention policy at none.
- Record the transition timestamp and first product-file timestamp.
- Mark this run invalid in its manifest and retain it only as process evidence.

## Guidance impact

Template v8 makes planning proportional, removes automatic method calls from plan headings, caps pre-artifact method use at one after fixed-target confirmation, defers non-blocking research and decision prose, and defines short plan sections for a fixed small slice.

The blank verified research note also exposed a deterministic CLI truth bug. That requires validation, not more prose.
