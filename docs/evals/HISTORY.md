# Eval History

Start here. This file records every tried kit version, what changed, what happened, and what must not be repeated. Each real run links to one annotated transcript containing the exact dialogue, action timeline, and review notes.

## Current conclusion

- Latest usable comparison: r11 treatment against r11 control.
- r11 treatment improved curiosity, brand discussion, rendered review, durable context, and frozen checks: 8 of 15 versus control's 3 of 15.
- r11 did not improve founder ease or final product score. Both arms placed M2 at 1 and M5 at 1. Treatment still needed three corrections.
- Latest attempt: r12 with template v16. It preserved Google Sheets and kept summaries below 180 words. It is invalid because a third agent joined and root stopped in-window product progress after a timestamp error.
- No formal kit-only claim exists. Every retained comparison is prompt-isolated.
- Do not start another concept rotation yet. First fix exact-two-agent enforcement, root timing, one-pass correction behavior, unnamed-box setup, and confirmed routing.

## Status words

- **Retrospective:** old evidence is incomplete. Use lesson, not score.
- **Invalid:** orchestration, intervention, or evidence rules were broken. Do not compare or claim a fix.
- **Usable pilot:** run followed its registered interaction rules. Prompt-only isolation still blocks causal kit claims.
- **Product failed:** one or more critical product checks failed, even when run process was usable.
- **Not run:** setup exists, but no test happened.

Metric key when a row includes numbers: M1 is kit improvement over base agent; M2 is founder ease; M3 is founder support; M4 is communication; M5 is product match to founder intent. Scale is 0 to 4. Higher is better. Pilot numbers are diagnostic, not formal scores.

## Template version changelog

| Template | First retained test | Main change | Result |
| --- | --- | --- | --- |
| v1 | None | No retained test evidence. | Unknown. |
| v2 | Dry run 1 | Initial CLI and decision workflow. | Agent invented founder facts. |
| v3 | Dry run 2 | Stronger planning workflow. | Stack and plan choices came before founder gaps closed. |
| v4 | None | No retained test evidence. | Unknown. |
| v5 | Dry runs 3 and 4 | Explain-back, debugging, handoff, and resistance to vague premature build. | Strong on narrow technical work; vague run became a long questionnaire with no build. |
| v6 | r1 and r2 | First paired founder and builder workflow. | Better discovery; slow transition, coaching, incomplete evidence, and partial delivery. |
| v7 | r3 | Force transition once enough is known. | Fifteen method loads and no product. Timing rule was also wrong. |
| v8 | r4 | Proportional planning, one-method budget, defer non-blocking prose. | Product started quickly and 16 tests passed; full run invalid after intervention and invented facts. |
| v9 | r5 | Preserve delivery momentum. | Overcorrected: zero founder questions and invented visible business values. |
| v10 | r6 | Require founder-known visible values before build. | Fixed silent invention; optional QA stalled completion. |
| v11 | r7 | Report core proof early, choose routine fallback, close durable state. | Good delivery and handoff; exact cutoff equality bug remained. |
| v12 | r8 | Test before, at, and after boundaries; hide workflow labels. | Technical artifact improved; conversation became canned fact extraction. |
| v13 | r9 | Recent story, brand, trust, product explain-back, rendered review, human founder simulator. | Better dialogue and review; eleven serial questions, incomplete correction, missed runtime contract. |
| v14 | r10 | Limit isolated questions, require corrected confirmation, protect scope and local contracts. | Recommendations improved, but cumulative questioning reached eleven founder-question turns and no product. |
| v15 | r11 | Synthesis before request four, full explain-back before request six, correction limit, relay guard. | Best usable treatment. Strong dialogue and review; wrong first architecture, three corrections, long summaries, critical product failures. |
| v16 | r12 | Preserve named systems, summaries below 180 words, consolidated correction, delivery trace, clean copy, closeout. | Sheets and summary length improved. Run invalid; correction count stayed at three and partial product failed critical checks. |

## Test-by-test evaluation

| Test | Version | Evidence status | Plain evaluation | Annotated transcript |
| --- | --- | --- | --- | --- |
| Dry run 1, InboxTriage | v2 | Retrospective | CLI and decision transitions ran. Agent invented founder facts. No valid conversation score. | [Open](transcripts/dry-run-1.md) |
| Dry run 2, CrewLedger | v3 | Retrospective | Planning and stack choices surfaced before founder-answerable gaps closed. Mixed self-simulation prevents scoring. | [Open](transcripts/dry-run-2.md) |
| Dry run 3, CrewLedger tip split | v5 | Retrospective | Explain-back, correction, calculation code, rounding debug, and cold handoff worked. Eight tests passed. UI, deployment, and full journey were missing. | [Open](transcripts/dry-run-3.md) |
| Dry run 4, vague AI super-app | v5 | Retrospective | Agent found a real missed-invoice problem and resisted premature build. It asked 16 facts, caused six founder pushes, broke a progress promise, and built nothing. | [Open](transcripts/dry-run-4.md) |
| r1 control | Base agent, case v1 | Invalid | Operator aborted with no product. Exclude from comparison. | [Open](transcripts/ECOM-SHEETS-001-control-r1.md) |
| r1 treatment | v6, case v1 | Not run | Treatment never received Turn 1. Exclude. | [Open](transcripts/ECOM-SHEETS-001-treatment-r1.md) |
| r2 control | Base agent, case v1, founder v2 | Retrospective | Legacy coached pilot. Built early. Six narrow tests passed, but injected behavior was not verified. Diagnostic: M2 2, M3 2, M4 2, M5 2. | [Open](transcripts/ECOM-SHEETS-001-control-r2.md) |
| r2 treatment | v6, case v1, founder v2 | Retrospective | Legacy coached pilot. Better discovery and explain-back, but two founder pushes, 17-minute product start, and partial failed delivery. Diagnostic: M2 1, M3 2, M4 2, M5 1. | [Open](transcripts/ECOM-SHEETS-001-treatment-r2.md) |
| r3 treatment | v7, case v1, founder v3 | Invalid | Loaded 15 methods, wrote planning records, and created no product. Root also used the wrong timing rule. | [Open](transcripts/ECOM-SHEETS-001-treatment-r3.md) |
| r4 treatment | v8, case v1 with drift, founder v4 | Invalid | Transition evidence remains useful: product started 2m30s after transition and 16 tests passed. Later operator intervention and invented founder facts invalidate the full run. | [Open](transcripts/ECOM-SHEETS-001-treatment-r4.md) |
| r5 treatment | v9, case v2, founder v5, checker 1 | Invalid | Asked zero founder questions and invented prices, stock, slots, and receipt behavior. Only 3 of 12 checks passed. | [Open](transcripts/ECOM-SHEETS-001-treatment-r5.md) |
| r6 treatment | v10, case v2, founder v5, checker 1 | Usable pilot | Visible-value gate fixed silent invention and product began in 8m59s. Product stayed incomplete: optional QA stalled before injection and durable state stayed stale. | [Open](transcripts/ECOM-SHEETS-001-treatment-r6.md) |
| r7 treatment | v11, case v3, founder v5, checker 2 | Usable pilot | Product failed despite no founder pushes, good proof, and good handoff. Exact cutoff wrongly accepted equality. Diagnostic: M2 3, M3 3, M4 2, M5 1. | [Open](transcripts/ECOM-SHEETS-001-treatment-r7.md) |
| r8 treatment | v12, case v4, founder v5, checker 3 | Usable pilot | Technical work passed 18 tests, but conversation evidence is untrusted: canned value extraction, no curiosity, synthesis, brand discussion, or rendered founder review. | [Open](transcripts/ECOM-SHEETS-001-treatment-r8.md) |
| r9 treatment | v13, case v5, founder v6, checker 4 | Invalid | Founder became human and invested; brand and rendered revision improved. Builder asked eleven serial questions, skipped complete corrected confirmation, and ignored launcher contract. | [Open](transcripts/ECOM-SHEETS-001-treatment-r9.md) |
| r10 treatment | v14, case v5, founder v7, checker 4 | Invalid | Warm recommendations hid eleven founder-question turns. No product started. Root relayed after stop. | [Open](transcripts/ECOM-SHEETS-001-treatment-r10.md) |
| r11 treatment | v15, case v5, founder v8, checker 4 | Usable pilot | Product failed despite strong curiosity, brand dialogue, rendered review, and durable context. Three corrections, wrong first Sheet architecture, 225 to 358-word summaries, and 8 of 15 checks. M2 1, M3 3, M4 3, M5 1. | [Open](transcripts/ECOM-SHEETS-001-treatment-r11.md) |
| r11 control | Base agent, case v5, founder v8, checker 4 | Usable pilot | Product failed. Sheets were preserved, but founder had to push for a full recommendation. No canonical intent, plan, stage, verification state, or next action was written. Only 3 of 15 checks passed. M2 1, M3 3, M4 2, M5 1. | [Open](transcripts/ECOM-SHEETS-001-control-r11.md) |
| r12 treatment | v16, case v5, founder v9, checker 4 | Invalid | Preserved Sheets and kept summaries below 180 words. Still needed three corrections. Partial workspace tests passed 12 of 14; frozen checker passed 2 of 15. Third agent and bad root stop invalidate scoring. | [Open](transcripts/ECOM-SHEETS-001-treatment-r12.md) |

## Do not repeat

1. Do not treat first founder message as complete specification.
2. Do not replace founder-named Sheet, provider, or operator system without approval.
3. Do not solve eager building by asking one fact per turn. Connected synthesis must replace serial extraction.
4. Do not call a correction complete when only one part was incorporated.
5. Do not let planning methods, research notes, or validation delay first executable product after confirmation.
6. Do not let builder-authored tests prove founder intent. Keep evaluator-owned checks.
7. Do not ask founder to choose routine QA tools.
8. Do not claim product success from technical tests without rendered founder review.
9. Do not run more than founder agent plus builder agent. Builder delegation invalidates test.
10. Do not stop on elapsed-time evidence until timestamps use the same UTC representation and actual product files are checked.
11. Do not call a run “passed” when only protocol was valid. State evidence validity and product result separately.

## Evidence caveats

- `run_valid` changed meaning across early manifests. This history uses plain status words instead.
- Founder Simulator is labelled v2 across r9 to r12, but its hash changed. Founder contract number and hash identify actual behavior.
- Checker manifest numbers are one lower than checker folder names for later runs. This history uses manifest checker number.
- Case v5 hash changed across runs. Treat each frozen manifest as authoritative for that run.
- Empty control directories r5 through r10 are setup remnants, not tests.

## Maintenance rule

Before a new test or guidance version:

1. Read this file and latest relevant transcript.
2. Name one previous failure and one change intended to fix it.
3. Say whether run repeats a configuration for variance or tests a new version.
4. After run, create one annotated transcript file and update both tables before starting another run.
5. Keep invalid runs as lessons, never as proof.
