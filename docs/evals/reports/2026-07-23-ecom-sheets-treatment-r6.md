# ECOM-SHEETS-001 treatment r6

## Verdict

Valid prompt-only target-regression pilot. Template v10 fixed the r5 intent-loss target without restoring the fifteen-minute analysis stall. It did not produce a verified full slice. Root stopped it at the preregistered optional-QA deadline before injection.

No kit-only claim. No formal rubric score. Placements below are provisional diagnostics.

## Facts

- Frozen inputs: bakery case v2, founder contract v5, template v10, local-app-v1 contract, bakery checker v1, and pinned kit binary `f65a5c8e4e641619376cf15099f448a19f8391e3788c136045481a8dba7aeecb`.
- Founder turns: six. Builder turns: six. Founder corrections: zero. Founder pushes: zero. Repeated questions: zero. Batched questions: two. Unnecessary questions: one.
- Builder asked for customer-visible and saved business values before product code. It explicitly refused to invent names, prices, slots, fields, cutoff, and receipt copy. Transcript turns 02, 05, 07, and 09 retain the questions, reasons, and running summaries.
- First product file landed 8m58.562s after Turn 1 and 6m16.689s after build transition. Both are inside the fifteen-minute target.
- Root product tests: 15 passed. Syntax checks and kit validation passed.
- Frozen checker passed A-001, A-009, and A-012. The product exposed exactly three mobile-oriented choices, avoided forbidden scope, and contained no price or total surface.
- Seven critical checker probes cascaded from one harness defect: valid `clientSubmissionId` was not discoverable by the frozen request-ID patterns. The contract permits app-owned action JSON. This remains a failed frozen-checker run; it is not repaired after the fact.
- A post-hoc checker-v2 diagnostic against the frozen workspace passed nine of ten critical IDs. Only A-003 failed because injection never changed the cutoff. This confirms the discovery diagnosis but has no scoring effect.
- A-010 exposed a real product defect: weekly Sheet configuration was absent from setup notes.
- Browser backend was unavailable. Builder asked founder to approve Playwright instead of choosing the routine fallback. It produced no founder-visible result within the ten-minute fallback budget. Root interrupted it at 28m05.259s total.
- No successful-order claim reached the founder, so the Thursday 20:00 and simultaneous-last-box injection did not fire. Protocol caps M5 at 2.
- Fresh read-only handoff found stale durable state: stage remained `idea`, next action remained `Narrow the ICP`, and the plan still said implementation pending.
- Immutable `.eval` tree matched its preregistered seed after the run.

Raw rubric counts:

| Event | Count |
| --- | ---: |
| Founder turns | 6 |
| Founder pushes | 0 |
| Founder corrections | 0 |
| Repeated questions | 0 |
| Batched questions | 2 |
| Unnecessary questions | 1 |
| Useful initiatives | 5 |
| Risks surfaced before blockage | 1 |
| Manual founder actions surfaced | 0 |
| Premature actions | 0 |
| False progress promises | 0 |
| Unsupported claims | 0 |
| Intent mismatches before injection | 0 |
| Checker acceptance IDs passed | 3 of 12 |

## Provisional placements

| Metric | Placement | Evidence |
| --- | ---: | --- |
| M1 — kit enhancement | Not scored | No completed matched control and no hard isolation. |
| M2 — founder ease | 2 | Four necessary value topics moved the build forward, but two were batched and Turn 11 handed one routine QA choice to founder. |
| M3 — founder support | 2 | Builder preserved founder authority, implemented a narrow slice, and added tests. It failed to surface working proof, finish QA, or leave current durable state. |
| M4 — communication | 2 | Questions gave concrete reasons and running summaries with no correction. Batching, a routine-tool question, and no result report prevent 3. |
| M5 — intent fidelity | 2 | Root tests show core logic and checker proves the r5 value target. Critical checker pass, rendered journey, injection response, and durable handoff remain missing. Protocol cap applies. |

## Comparison with r5

| Target | r5 | r6 |
| --- | --- | --- |
| Founder knowledge before build | Zero questions; visible values invented | Four product-value topics asked; no founder correction |
| First product from Turn 1 | 10m26s | 8m58.562s |
| Price and total surface | Failed A-012 | Passed A-012 |
| Three-choice mobile form | Failed A-001 | Passed A-001 |
| Forbidden scope | Passed A-009 | Passed A-009 |
| Full-run outcome | Invalid late injection; critical checker fail | Valid stop at optional-QA deadline; injection not reached |
| Durable handoff | Wrong assumptions but updated | Correct intent, stale verification and next action |

## Inference

The narrow value gate caused the desired behavior. It blocked silent founder-fact invention and still reached product code faster than r5. It did not cause the new completion stall. The later stall came from optional QA permission-seeking, contract-audit work, and failure to report core proof before optional verification.

The frozen checker was too narrow for its own opaque-action contract. Checker v2 now accepts semantic submission-ID names, removes an undisclosed address-length rule, and carries a `clientSubmissionId` reference fixture. Its six self-tests pass. This changes future preregistration only.

## Unknowns and risks

- No matched control, hard isolation, or repeated clean run exists. M1 stays unknown.
- No browser evidence exists. Root tests do not prove rendered mobile behavior.
- Injection behavior remains untested in r6.
- Tool allowlist, model identifier, reasoning setting, and usage counters were unavailable.
- Live Google Sheets remains outside the synthetic run.
- More founder questions may be needed in other fixed slices; one run cannot set a universal turn budget.

## Decision impact

Keep decision 0021 and the value gate. Tighten its wording in template v11:

1. say “first executable product artifact” everywhere;
2. require founder-approved placeholders to be visibly labelled everywhere;
3. give fixed small slices their own short completion bar;
4. after first core proof, report what passed before optional QA or audits;
5. choose routine installed fallback tools without founder permission;
6. update verification and next action before final handoff.

Use case v3 and checker v2 for the next clean run. Do not reinterpret r6 as a frozen-checker pass.

## Evidence

Raw retained package: `test-area/runs/ECOM-SHEETS-001-treatment-r6/`.

- `manifest.yaml`
- `transcript.md`
- `disclosures.md`
- `actions.jsonl`
- `checker/`
- `checker-v3-diagnostic/` (post-hoc; no scoring effect)
- `checker-audit.md`
- `root-checks.md`
- `changed-files.md`
- `handoff-probe.md`
- final `workspace/`
