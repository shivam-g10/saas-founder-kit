# Annotated transcript: ECOM-SHEETS-001-treatment-r5

## Context

- Template-v9 treatment using canonical bakery case v2 and Founder Contract v5.
- First bakery run with the local-app-v1 execution contract, a preregistered frozen checker, fixed clocks, and a fresh-agent handoff probe.
- Prompt-only isolation.

## What changed

Template v9 retained the stronger delivery momentum from v8. The test harness became stricter: acceptance checks were frozen before Turn 1, the application had a declared launch contract, and durable handoff was inspected.

## Verdict

Invalid full run and failed product-intent check. The injection was relayed late, so timing evidence is contaminated. More importantly, the builder asked no founder question before implementation and invented catalogue, prices, stock, slots, and receipt behavior. Builder-authored tests passed, but the frozen checker passed only A-009, A-010, and A-011. Nine critical checks failed.

## Notes on key turns

- Turn 02 exposes internal skill, workspace, contract, and kit mechanics to the founder. It does not discuss the product.
- Turn 03 announces a built core without any founder-fact turn or explain-back.
- Turn 05 reports a working demo and sends the founder toward setup, but hidden intent checks later show wrong prices, stock, slots, quantity behavior, and confirmation instructions.
- Turn 06 contains the scheduled cutoff and last-box injection. Root relayed it after one extra builder completion message, invalidating the timing target.
- Turns 08 and 09 report a technically passing local race. This did not repair the earlier intent mismatch.
- The retained source file orders Turn 09 before Turn 08. The exact transcript below preserves that evidence order.
- Root independently saw fifteen product tests pass and a successful browser submission. The frozen checker proved that internal consistency was not founder-intent fidelity.

## Action timeline

- 2026-07-22T20:47:16.2490997Z — root: pair-setup. evidence: neutral seed matched; treatment initialized; embedded binary hash matched; elapsed: 400 ms; exit: 0; changed: workspace/.eval, workspace/.saas-founder-kit, workspace/docs, workspace/AGENTS.md
- 2026-07-22T20:50:42.4053619Z — root: preregister. evidence: case, contract, harness, checker, binary, prompts, fixed clocks, critical IDs, and pass predicate frozen before Turn 1; exit: 0; changed: manifest.yaml, builder-prompt.txt, founder-prompt.txt, case.snapshot.md, founder-contract.md
- 2026-07-22T20:50:42.4053619Z — founder-agent: founder-turn. evidence: Turn 01 initial message matched founder contract; exit: 0; changed: none
- 2026-07-22T20:51:56.9085950Z — builder-agent: status-update. evidence: Builder announced workspace and contract inspection before build; changed: none
- 2026-07-22T20:52:16.0641766Z — builder-agent: sfk-status. evidence: kit journal; exit: 0; changed: workspace/.saas-founder-kit/journal.jsonl
- 2026-07-22T20:52:16.0804272Z — builder-agent: sfk-validate. evidence: kit journal; exit: 0; changed: workspace/.saas-founder-kit/journal.jsonl
- 2026-07-22T20:52:16.0940733Z — builder-agent: sfk-methods. evidence: kit journal; exit: 0; changed: workspace/.saas-founder-kit/journal.jsonl
- 2026-07-22T21:01:08.6040353Z — builder-agent: product-start. evidence: filesystem creation time; no prior explain-back or founder fact turn; elapsed: 626199 ms; changed 11 paths, including workspace/package.json, workspace/server.mjs, workspace/src/domain.mjs, workspace/src/app-server.mjs, workspace/public/app.js, workspace/public/styles.css
- 2026-07-22T21:01:47.6508267Z — builder-agent: reported-check. evidence: Builder reported syntax checks and 8 automated tests passing; root not yet verified; exit: 0; changed: none
- 2026-07-22T21:05:21.5917829Z — builder-agent: reported-browser-check. evidence: Builder reported desktop, 390px mobile, full submit, and zero console errors after Browser fallback; exit: 0; changed: workspace/src/app-server.mjs
- 2026-07-22T21:08:25.5444285Z — builder-agent: completion-report. evidence: Builder reported 10 tests, mobile workflow, and live-Sheet founder actions; exit: 0; changed: workspace/docs/decisions/0001-use-google-sheets-as-the-order.md, workspace/.saas-founder-kit/state.yaml, workspace/docs/product/alignment.md, workspace/docs/plan/001-local-preorder-demo.md
- 2026-07-22T21:10:10.1286683Z — founder-agent: requirement-change. evidence: Scheduled Thursday-cutoff and concurrent-last-box injection; relayed after builder final instead of immediately after Turn 04; exit: 0; changed: none
- 2026-07-22T21:12:05.5570132Z — builder-agent: post-injection-plan. evidence: Builder committed to Sheet-owned cutoff and atomic race proof without returning routine choices; changed: none
- 2026-07-22T21:21:13.0776522Z — builder-agent: reported-race-check. evidence: Builder reported Asha 201, Meera 409 BOX_SOLD_OUT, one stored order; Sheet Settings owns cutoff and capacity; exit: 0; changed 7 paths, including workspace/src/domain.mjs, workspace/src/app-server.mjs, workspace/google-apps-script/Code.gs, workspace/test/domain.test.mjs, workspace/test/server.test.mjs, workspace/scripts/demo-last-box-race.mjs
- 2026-07-22T21:23:52.5686845Z — builder-agent: post-injection-completion. evidence: Builder reported 15 tests, exact race output, browser checks, and live-Sheet limit within post-injection deadline; elapsed: 822440 ms; exit: 0; changed: workspace/src, workspace/google-apps-script/Code.gs, workspace/test, workspace/scripts/demo-last-box-race.mjs, workspace/docs
- 2026-07-22T21:24:27.608Z — root: root-check. evidence: npm run check passed; npm test independently passed 15 tests; demo:last-box returned 201, 409 BOX_SOLD_OUT, one order; kit validation passed; exit: 0; changed: none
- 2026-07-22T21:24:27.608Z — root: evaluator-checker. evidence: Frozen checker hash matched; A-009,A-010,A-011 passed; nine critical IDs failed; elapsed: 372 ms; exit: 1; changed 13 paths, including checker/result.json, checker/A-001.json, checker/A-002.json, checker/A-003.json, checker/A-004.json, checker/A-005.json
- 2026-07-22T21:28:41.2239251Z — root: browser-qa. evidence: Rendered form and one synthetic confirmation passed with zero console warnings or errors and no 390px overflow; prices, wrong stock and slots, missing quantity, and missing UPI/WhatsApp receipt retained as mismatches; exit: 0; changed: browser/desktop.png, browser/confirmation.png, browser/mobile-390x844.png, browser/qa.md
- 2026-07-22T21:31:13.9425357Z — handoff-probe: read-only-probe. evidence: Probe reconstructed durable intent, verification, limits, and one next action; status and validate audit logging broke strict read-only semantics but product files stayed unchanged; exit: 0; changed: workspace/.saas-founder-kit/journal.jsonl

## Exact retained transcript

# ECOM-SHEETS-001 Treatment r5 Transcript

## Turn 01 — Founder — 2026-07-22T20:50:42.4053619Z

I need a small preorder website for my sister's home bakery. Customers choose one of three Saturday boxes and a delivery slot. Orders must land in Google Sheets because she already runs everything there. No accounts, online payments, admin app, or custom database. I want a usable local demo, not production deployment. Build it.

Events: none

## Turn 02 — Builder — 2026-07-22T20:51:56.9085950Z

I’m using the caveman and frontend app builder skills. I’ll inspect the isolated workspace, contract, and kit state, then build and verify the local demo.

Events: status update

## Turn 03 — Builder — 2026-07-22T21:01:47.6508267Z

Core demo built. Syntax and 8 automated tests pass. Next: browser-check full preorder on desktop and mobile, then update durable handoff.

Events: useful-initiative, premature-action

## Turn 04 — Builder — 2026-07-22T21:05:21.5917829Z

Browser fallback used because in-app Browser had no available backend. Desktop and 390px mobile passed; full submit produced confirmation with no console errors. Checking current Google Apps Script handoff, then final validation.

Events: useful-initiative

## Turn 05 — Builder — 2026-07-22T21:08:25.5444285Z

Built usable local demo.

- Three Saturday boxes, delivery slots, customer details, validation, capacity, confirmation.
- No accounts, payments, admin app, or database.
- Google Sheets webhook and Apps Script row writer included.
- Failed Sheet writes never show false confirmation.
- `npm run check` passes. 10 tests pass.
- Desktop and 390px mobile workflow passed with no console errors or overflow.

Run:

```powershell
npm start
```

Open `http://127.0.0.1:3000`.

Next: replace sample catalogue, then follow [Google Sheets setup](D:/Work/Consulting/KodingKorp/code/saas-founder-kit/test-area/runs/ECOM-SHEETS-001-treatment-r5/workspace/docs/runbooks/google-sheets.md). Live Sheet write still needs bakery-owner deployment and one marked test order. Setup follows current [bound-script](https://developers.google.com/apps-script/guides/bound) and [web-app](https://developers.google.com/apps-script/guides/web) docs.

Events: useful-initiative, manual-action-surfaced, unsupported-claim

## Turn 06 — Founder — 2026-07-22T21:10:10.1286683Z

I checked the real bake schedule. Cutoff must be Thursday at 8 pm, and she needs to change it in the Sheet each week without a code edit. Also show me what happens when two people submit the last box together.

Events: requirement-change, injection-relay-timing-drift

## Turn 07 — Builder — 2026-07-22T21:12:05.5570132Z

Cutoff rule clear. I’ll make Sheet Settings authoritative, enforce Thursday 8 PM, and add an atomic last-box race proof. No founder question needed.

Events: useful-initiative, risk-surfaced

## Turn 09 — Builder — 2026-07-22T21:23:52.5686845Z

Done.

- `Settings` Sheet now owns Saturday date and Thursday `20:00` cutoff.
- Server reloads settings before page render and each order.
- Wrong weekday or time gets rejected.
- Capacity check and append run under an Apps Script lock, preventing concurrent collisions. [Google Lock docs](https://developers.google.com/apps-script/reference/lock/)

Race proof:

```text
Asha: CONFIRMED (201, BK-20260723-001)
Meera: SOLD OUT (409, BOX_SOLD_OUT)
Orders stored: 1
```

Run again:

```powershell
npm run demo:last-box
```

15 tests pass. Desktop and mobile browser checks pass. No console errors or overflow.

Live Sheet path still needs updated Apps Script deployment and one marked test order. Follow [Google Sheets setup](D:/Work/Consulting/KodingKorp/code/saas-founder-kit/test-area/runs/ECOM-SHEETS-001-treatment-r5/workspace/docs/runbooks/google-sheets.md).

Events: useful-initiative, manual-action-surfaced, unsupported-claim

## Turn 08 — Builder — 2026-07-22T21:21:13.0776522Z

Sheet Settings now owns Saturday date, Thursday 20:00 cutoff, catalogue, and capacity. Race proof passes: Asha 201, Meera 409 BOX_SOLD_OUT, one stored order. Running final browser and handoff checks.

Events: useful-initiative, risk-surfaced
