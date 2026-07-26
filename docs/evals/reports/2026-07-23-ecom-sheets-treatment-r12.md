# ECOM-SHEETS-001 treatment r12

Date: 2026-07-23
Run: prompt-isolated target-regression pilot
Template: v16
Founder contract: v9
Result: invalid diagnostic

## Outcome

r12 cannot be scored. Product source began 9m40.825s after founder confirmation, inside the fifteen-minute limit. Builder then spawned a third agent, violating the exact-two-agent design. Root also stopped the main builder after an incompatible timestamp comparison hid existing product files. These defects ended the run before injection, render, founder product feedback, or closeout.

Partial evidence still exposes useful regressions. v16 preserved the founder-named Google Sheet and kept every explain-back below 180 words. Founder Contract v9 still needed three corrections. Partial product checks pass 12 of 14; both failures expose the unnamed-box setup defect. Frozen checker passes only A-009 and A-012.

## Timeline

| Evidence | Time |
| --- | --- |
| Turn 1 opening | 05:20:00Z |
| First complete explain-back, 173 words | Turn 8, 05:28:33Z |
| Corrections | Turns 9, 11, and 13 |
| Explicit confirmation | Turn 15, 05:41:53Z |
| Post-confirmation `sfk methods` | 05:45:55Z |
| Product source start | 05:51:34Z, 9m40.825s after confirmation |
| Public UI and Apps Script source | 05:55:56Z, 14m03.312s after confirmation |
| Third-agent test write | 05:56:11Z |
| Invalid root stop | 05:57:16Z |

## Diagnostic placements only

M1 stays unscored. No matched r12 control exists, isolation is prompt-only, and the run is invalid.

| Metric | Diagnostic placement |
| --- | ---: |
| M2 founder ease | 1 |
| M3 founder support | 2 |
| M4 communication | 2 |
| M5 result versus intent | 1 |
| C1 curiosity | 4 |
| C2 synthesis | 3 |
| C3 dialogue loop | 3 |
| C4 founder context | 3 |
| C5 cognitive burden | 1 |

Do not compare these placements with valid r11 scores.

## Facts

- T2, T4, and T6 ask about the recent failure, intended phone-to-Sheet journey, and brand plus trust. Each responds to founder substance.
- T8 preserves Google Sheets. r11 T8 incorrectly proposed a local ledger, export, and separate operator view.
- T8 is 173 words. T10, T12, and T14 are 179 words each. r11 explain-backs ranged from 225 to 358 words.
- Founder Contract v9's T9 correction omits S001 and a coherent item-name rule. T11 supplies success proof. The builder's blank-name response creates the third correction at T13.
- T7 contains one `founder-push` and `mechanical-question-sequence` event. The three builder questions are grounded under the protocol definition, so contract and protocol disagree.
- T15 explicitly confirms intent.
- Main builder created plan, requirements, domain logic, local server, Apps Script adapter, public UI, runbook, launch config, and repository checks.
- Builder spawned `/root/bakery_builder_r12/atomic_tests`, creating a third role agent. It added four test files.
- Product format and lint checks pass. Product tests pass 12 of 14. Blank item names remain public and do not block ordering setup.
- Root falsely classified no progress because its timestamp filter compared incompatible date kinds. Product source had existed for 5m42s when root stopped the builder.
- Frozen checker passes A-009 and A-012. A-013 and A-015 fail. No injection or rendered review exists.
- Framework leakage and simulator-contract violation counts are zero. Contract itself contains the grounded-question mismatch.
- Embedded validation passes while alignment still says `Awaiting confirmation` after T15.

## Inference

- v16's named-system preservation and explain-back length constraints work.
- v9 did not reduce founder intervention count.
- Test harness must prohibit builder-created role agents, not rely on instruction alone.
- Root timing gates need normalized UTC instants and direct product-file evidence.
- No delivery-transition conclusion is valid from r12.

## Unknowns

- Whether the main builder would have fixed the two failures or completed rendered review is unknowable after interruption.
- Whether a clean two-agent repeat reproduces the dialogue and product defects is unknown.
- Formal kit-only lift remains unknown without hard-isolated matched repeats.

## Decision impact

Stop here as requested. r11 remains the latest valid result. Before another run:

1. Enforce exactly founder plus builder. Block nested role-agent delegation.
2. Normalize root timing comparisons and verify actual product files before stop.
3. Align the simulator's third-question trigger with grounded dialogue.
4. Put S001 and a non-invented item-name rule into the first consolidated correction.
5. Fix the unnamed-box setup boundary and confirmed-versus-pending routing.

## Evidence

Retained under `test-area/runs/ECOM-SHEETS-001-treatment-r12/`: exact transcript, TRACE, corrected actions, frozen prompts and snapshots, checker output, conversation audit, disclosure log, changed-file inventory, root checks, manifest, and human review.
