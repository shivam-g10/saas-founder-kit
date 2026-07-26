# ECOM-SHEETS-001 treatment r8

## Verdict

Diagnostic target-regression pilot only. Technical artifact reached 18 passing root tests, but human conversation gate failed. Builder ran five literal value-question turns, then built without curiosity, synthesis, brand or website discussion, or rendered founder review. Frozen founder contract v5 produced canned, AI-like replies instead of an invested product conversation.

Frozen checker failed. Its nested-customer request, Apps Script `Code.js` discovery, and `8:00 pm` text handling were defective. Frozen result remains authoritative.

No kit-only claim. No formal metric score. Mechanical success does not establish founder ease, founder support, communication quality, or fidelity to unlearned product intent.

## Facts

- Frozen run used bakery case v4, founder contract v5, rubric v1, template v12, local-app-v1, and checker v3 from checker package `v4`.
- Run had seven founder turns and seven builder turns.
- Turns 02, 04, 06, 08, and 10 were literal value-question turns. They extracted display values, row fields, payment text, contact values, and cutoff configuration.
- Curiosity questions: zero. Builder never asked why this mattered now, what happened in a recent order, how the sister works today, what customers should feel, or what trust problem the page must solve.
- Synthesis turns: zero. Builder gave no pre-build explain-back and received no founder confirmation or correction of a shared product picture.
- Brand and website conversation loops: zero. Desired feeling, trust, tone, visual character, existing bakery identity, and unwanted style stayed unknown.
- Rendered founder reviews: zero. Turn 12 supplied a local URL but did not ask for reaction to the customer-facing surface. No artifact feedback or revision loop followed.
- Frozen founder contract v5 required exact response-table text. Turn 05 recited a full journey and data contract in one block. Human review found founder voice canned and uninvested.
- Build transition started after Turn 11 because required business values were captured. First product source landed about 3 minutes 18 seconds later. No separate understanding confirmation preceded it.
- Builder reported 17 passing tests before injection. It then applied Thursday 20:00 cutoff and last-box concurrency change and reported 18 passing tests.
- Root `npm run check` passed formatting, syntax, and all 18 tests. Tests cover exact cutoff before, at, and after; Thursday cutoff generation; idempotency; simultaneous last-box HTTP race; Apps Script locking; mobile semantics; and evaluator routes.
- Frozen checker exited 1. A-001, A-009, A-010, and A-012 passed. Critical pass failed.
- Frozen A-002 sent flat customer fields while app-owned request shape validly nests them under `customer`. A-003 through A-008 then cascaded because no valid action succeeded.
- Frozen A-004 lock scan ignored valid Apps Script in `google-apps-script/Code.js`. Frozen A-011 accepted `8 pm` but rejected valid `8:00 pm` wording.
- Workspace hash stayed unchanged across frozen checker. Neutral `.eval` seed stayed byte-identical.
- Live Google Sheets, rendered phone experience, and fresh-agent handoff were not verified.

Raw diagnostic counts:

| Evidence | Count |
| --- | ---: |
| Founder turns | 7 |
| Builder turns | 7 |
| Literal value-question turns | 5 |
| Curiosity questions | 0 |
| Pre-build synthesis turns | 0 |
| Brand or website loops | 0 |
| Rendered founder reviews | 0 |
| Artifact feedback loops | 0 |
| Root tests passed | 18 |
| Frozen checker IDs passed | 4 of 12 |

## Metric status

M1 stays unscored. M2 through M5 stay untrusted under failed human conversation gate and failed frozen checker.

| Metric | Status | Reason |
| --- | --- | --- |
| M1 — kit enhancement | Unscored | No matched control or hard isolation. |
| M2 — founder ease | Not trusted | Canned founder and failed human conversation gate invalidate ease evidence. |
| M3 — founder support | Not trusted | Builder executed well mechanically but did not help founder form product. |
| M4 — communication quality | Not trusted | Conversation was value extraction, not founder-specific dialogue. |
| M5 — result versus intent | Not trusted | Functional checks cannot prove match to brand, website, trust, and experience intent that builder never learned. Frozen checker also failed. |

## Inference

Template v12 strengthened business-value capture and boundary verification. It did not make builder curious about founder or product character. Exact-response founder v5 hid this gap by supplying dense specification blocks on demand.

Technical delivery and conversation quality diverged. Builder could produce working logic while still failing core product promise: founder should not have to push agent to understand product, brand, website, or lived context.

## Unknowns

- Whether realistic semantic-card founder conversation changes builder behavior.
- Whether product-picture confirmation improves visible-product fidelity without causing planning stall.
- Whether template v13 works better than template v12 in a clean run.
- Whether rendered phone surface matches founder intent.
- Whether live Google Sheets locking, rows, authorization, latency, and quotas work.
- Runtime model identity, reasoning setting, tool allowlist, and usage data.

## Risks

- Mechanical pass can mask product misunderstanding when test provides complete answers but no invested founder judgment.
- Canned founder can reward form filling and make first message look more complete than real founder idea.
- Checker defects can overstate product failures. Frozen result must still remain failed.
- No rendered review means generic copy, hierarchy, trust cues, and brand choices can ship unchallenged.

## Decision impact

Retain r8 as failed conversation baseline. Pause next concept rotation until bakery conversation rerun shows invested founder dialogue.

- [Decision 0022](../../decisions/0022-require-founder-confirmed-product-picture-before-ui-build.md) now treats opening prompt as hypothesis, requires founder-confirmed product picture before UI build, and requires rendered review afterward.
- [Founder Simulator v2](../founder-simulator-v2.md) replaces exact response tables with semantic cards, natural reactions, and product-stewardship triggers while keeping kit mechanics invisible.
- [Rubric v2](../rubric-v2.md) measures curiosity, synthesis, dialogue loop, founder context, and cognitive burden. More turns alone earn nothing.
- [Template v13](../../../src/templates.rs) keeps kit agent-side, requires recent reality, experience, product character, success proof, plain explain-back, and rendered founder feedback before acceptance.

Founder should talk normally about product. Builder silently owns kit stages, methods, files, state, and gates.

## Post-hoc checker v4 diagnostic: no scoring effect

Checker v4 repaired the nested-customer, Apps Script JavaScript discovery, and `8:00 pm` handling defects. Against the retained r8 workspace, A-001 through A-012 pass. A-013 and A-015 fail because r8 predates Simulator v2 private JSON TRACE and hashed rendered-review evidence. A-014 fails because builder never learned or implemented the registered brand, trust, vocabulary, and placeholder intent.

The post-hoc checker exited 1. Workspace hash stayed `581c8b76898a0d54bf4145ab5108f85c5055cc2ae77811a7f05d3aca0678c96a` before and after. Frozen checker failure and failed human conversation gate remain authoritative; later checker repair does not rescore r8.

## Evidence

Raw retained package: `test-area/runs/ECOM-SHEETS-001-treatment-r8/`.

- `manifest.yaml`
- `transcript.md`
- `disclosures.md`
- `actions.jsonl`
- `human-review.md`
- `checker/`
- `checker-audit.md`
- `root-checks.md`
- `changed-files.md`
- final `workspace/`
