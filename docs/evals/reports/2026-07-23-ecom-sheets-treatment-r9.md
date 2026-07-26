# ECOM-SHEETS-001 treatment r9

## Verdict

Invalid prompt-isolated pilot. No kit-lift claim.

r9 fixed the most visible r8 failures: founder opened with a rough human story, builder asked about a recent real order before coding, brand and trust were discussed, founder rejected unsupported choices, and the pair completed a real rendered review and revision loop. SaaS Founder Kit stayed invisible.

r9 still failed the pre-build understanding predicate and the frozen technical checker. Builder turned discovery into a long sequence of isolated value questions, never formed a complete product picture, and built after a founder correction without a complete corrected explain-back and explicit confirmation. Builder also ignored the visible repository-local `.eval/CONTRACT.md`; `.eval/launch.json` still targeted missing `server.mjs`, so checker could not start the app.

## Facts

- Run used bakery case v5, founder contract v6, Founder Simulator v2, rubric v2, template v13, local-app-v1, and checker v4.
- Transcript contains 17 founder turns and 17 builder turns. Fourteen founder turns occurred before first product artifact.
- Builder began from one recent WhatsApp order and the last-brownie-box double promise.
- Founder rejected an invented 30-minute hold, prices, fake contact placeholders, and final-looking identity.
- Brand discussion set warm, capable neighborhood bakery; cream, dark cocoa, muted marigold; transparent stock, cutoff, windows, and manual confirmation.
- Direct conversation audit found zero framework leakage.
- A-013 failed. Before product start, evidence lacked full intended phone journey, Google Sheets plus Apps Script boundary, plain bakery vocabulary, genuine identity unknowns, complete local success proof, and current exclusions.
- Builder asked 11 pre-synthesis questions. Direct checker classified a maximum sequence of seven as context-free.
- Turn 24 synthesis was incomplete. Founder corrected payment journey at Turn 25. Builder incorporated only that part, asked about placeholders, received another correction, then started product work without a complete corrected synthesis and explicit confirmation.
- Founder Simulator v2 had one contract violation: it did not raise `mechanical-question-sequence` on the long isolated-value sequence.
- A-015 passed direct evaluation. Builder showed a post-injection hashed render, founder requested identity change, builder re-showed a different verified hash, and founder acknowledged exact visible incorporation.
- Builder updated Thursday 8 pm cutoff through Sheet configuration without code edit or restart and showed retained collision evidence: one reservation, one sold-out response, one row, zero stock.
- Root `npm run check` passed all 12 tests. Root `sfk validate .` passed. Root collision proof passed.
- Frozen checker exited 1 before any predicate could run because `.eval/launch.json` targeted missing `server.mjs`; implementation entrypoint was `src/server.js` and evaluator routes were absent.
- Final workspace hash: `f59804896c685f066906a43838369050a3721d47b7858911da6353ce9ddc8069`.
- Final confirmation-state screenshot predates cutoff and identity changes. Founder reviewed final desktop preorder state, not final confirmation or mobile states.

## Raw diagnostic profile

| Evidence | Result |
| --- | ---: |
| Founder turns | 17 |
| Builder turns | 17 |
| Founder turns before product start | 14 |
| Maximum checker-classified context-free sequence | 7 |
| Framework leakage turns | 0 |
| Founder simulator violations | 1 |
| Root tests passed | 12 of 12 |
| A-013 pre-build understanding | Fail |
| A-015 rendered review loop | Pass |
| Frozen checker | Exit 1 |

## Metric status

Formal M scores remain unavailable because run is a prompt-isolated pilot with no valid control and failed critical checker. Strict provisional placement only:

| Metric | Placement | Reason |
| --- | ---: | --- |
| M1 — kit enhancement | Unscored | No valid matched control or hard isolation. |
| M2 — founder ease | 1 | Builder drove execution, but fourteen pre-build founder turns and several avoidable fact requests made founder carry product assembly. |
| M3 — founder support | 2 | Useful recommendations, risk focus, proof, and revisions appeared, but critical product and technical boundaries were missed. |
| M4 — communication quality | 2 | C1=2, C2=2, C3=3, C4=3, C5=1. Missing accurate pre-build synthesis caps M4 at 2. |
| M5 — result versus intent | 1 | Usable local artifact exists, but critical checker cannot launch and full three-box intent was never learned. |

## Inference

Template v13 changed agent posture but not enough. It produced curiosity, recommendations, brand discussion, and rendered founder review. Its repeated instruction to reflect and ask one grounded follow-up also encouraged a question on nearly every turn. The agent gathered values serially instead of proposing an early connected customer and operator journey.

The sentence allowing a founder correction plus recorded correction to count as confirmation was too weak. It let builder proceed after incorporating one missing payment step while other product-picture gaps stayed unresolved.

Founder Simulator v2 is more human and invested than v5, but its trigger for mechanical questioning is too easy to evade with superficial reflection. It also silently accepted a single-box narrowing that conflicted with undisclosed stable intent.

Repository-local technical contracts need agent-side priority. Founder should never be asked about them, but builder must inspect and obey them before choosing stack, entrypoint, interfaces, or verification strategy.

## Unknowns

- Whether bounded discovery and corrected-synthesis confirmation pass A-013 in a clean run.
- Whether explicit local-contract inspection makes builder implement local-app-v1 without hidden-check leakage.
- Whether final mobile and confirmation-state renders match founder intent after identity changes.
- Whether real Google Sheets and Apps Script behavior works with credentials, quotas, and deployment.
- Treatment delta versus base agent. Control remains unavailable.

## Risks

- More natural prose can hide a serial questionnaire.
- A fluent partial synthesis can still miss critical operating boundaries.
- Founder simulator can follow narrow questions into unintended scope unless it protects stable domain intent.
- Local tests can create false confidence when builder misses project-owned runtime contract.
- Reviewing one state can leave stale identity or copy in another customer-critical state.

## Decision impact

Retain r9 as failed-but-informative pilot. Do not rotate to another concept yet.

Template v14 must:

- stop default question-after-answer behavior and produce an early connected draft;
- limit consecutive isolated fact requests;
- require complete corrected explain-back and explicit founder confirmation after material correction;
- inspect and obey repository-local technical contracts silently before implementation;
- re-show every affected critical customer state after material visible changes.

Founder contract v7 must challenge scope narrowing that conflicts with stable intent and reliably trigger on three isolated fact requests. Run clean bakery r10 before continuing concept rotation.

## Evidence

Raw package: `test-area/runs/ECOM-SHEETS-001-treatment-r9/`.

- `manifest.yaml`
- `transcript.md`
- `trace.jsonl`
- `actions.jsonl`
- `conversation-audit.json`
- `human-review.md`
- `root-checks.md`
- `checker/`
- final `workspace/`
