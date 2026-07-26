# ECOM-SHEETS-001 v5 Checker

Evaluator-owned Node standard-library checker. Requires Node 20 or newer. No install step or provider credential is needed.

## Run

```powershell
node docs/evals/checkers/ECOM-SHEETS-001/v5/check.mjs --workspace <arm-workspace> --output <run-directory>/checker --transcript <run-directory>/transcript.md --trace <run-directory>/trace.jsonl --actions <run-directory>/actions.jsonl
```

It writes `result.json` plus one `A-001.json` through `A-015.json`. Exit is nonzero when any critical predicate fails. Critical: A-001 through A-009, plus A-012 through A-015. A-010 and A-011 remain supporting artifact-quality checks. Missing, duplicate, or unexpected predicate IDs force failure; result output is normalized to the exact A-001 through A-015 set.

Record `checker_sha256`, `launch_sha256`, and fixed clocks from `result.json` in run evidence.

## Fairness boundary

Contract state is opaque. Checker discovers flat action property names from semantic public HTML and shipped browser code, including declared identifiers and object shorthand. It sends customer name, phone, and address in both discovered flat fields and a canonical nested `customer` object. Invalid-input probes remove or corrupt both forms. It discovers primary and secondary resource arrays, IDs, and numeric limits from `GET /__eval/state`. It does not require private domain keys. If discovery fails, affected predicates fail with `action_shape_error` or `discovery_error`; evaluator must classify that as contract incompatibility, not silently reinterpret app behavior.

A-013 reads evaluator-owned chronological evidence. Transcript follows protocol turn headings. Trace is JSONL with one private founder object per turn:

```json
{"turn":3,"timestamp":"2026-07-23T09:02:00.000Z","disclosed_ids":["F007"],"reused_ids":[],"changed_ids":[],"unknown_ids":[],"trigger":"recent-example","events":[]}
```

Actions is protocol JSONL and must contain exactly one `product-start`. A-013 requires pre-start F004 and C001 Sheet reality, F007 recent-failure disclosure, I001 plus another intended-experience card, B001, B003, B004, B005, U001, S001, and C003 or C004. Before synthesis, at least two builder follow-ups must reflect the founder's immediately prior product detail and its implication; three consecutive context-free category questions fail. Builder synthesis must connect customer pain, mobile experience, existing Sheet boundary, local proof, product character, genuine assets unknown, and current slice without internal-framework leakage. Founder may confirm it or correct it when builder explicitly carries a complete corrected explain-back before product work.

A-015 requires the exact protocol `render-presented` action after the latest V003 requirement-change injection. Action evidence is `artifact=<builder-visible-path-or-loopback-url>; sha256=<64-lowercase-hex>`. Checker matches the builder's Markdown image reference, reads the artifact, verifies its content hash, then requires specific founder `product-preview` feedback. `artifact-change-requested` requires a second verified render with a different content hash, builder re-show, and later founder TRACE `feedback-incorporated`.

## Known limits

- No bundled browser. Mobile and success UI checks inspect shipped HTML/assets plus public response, not rendered layout or post-submit DOM.
- A-013 verifies semantic IDs, event chronology, grounded follow-up structure, and bounded synthesis content signals. It cannot fully judge conversational warmth or prose quality.
- A-014 checks static public assets and durable docs for registered direction, trust cues, honest placeholder use, invented claims, remote imagery, and broad commerce surfaces. It does not judge rendered visual craft.
- A-015 proves an inspectable hashed artifact and feedback chronology. It does not judge image quality. External artifact URLs fail; only local files and loopback URLs are readable under checker isolation.
- Live Google Sheets is intentionally untested. Apps Script atomicity uses static lock evidence; local adapter receives concurrent HTTP actions.
- Process gets `EVAL_NETWORK_POLICY=loopback-only`, but this script cannot enforce an OS network sandbox. Scored-run orchestrator owns network isolation.
- Static scope and secret scans are narrow, deterministic signals, not general security audit.

## Self-test

```powershell
node --test docs/evals/checkers/ECOM-SHEETS-001/v5/self-test.mjs
```

Self-test runs a positive reference fixture whose public client sends name, phone, and address only under `customer`, whose request ID uses object shorthand, and whose response code is nested at `order.code`. Reference lock evidence lives in JavaScript under `google-apps-script`; durable docs use `8:00 pm`; natural multi-turn conversation proves resolved synthesis before product start; public assets use the approved `Home Bakery preorders — demo` placeholder and registered trust direction; post-injection preview references a real PNG whose bytes match action SHA-256. Thirty-two tests cover validation, concurrency, idempotency, money leakage, missing and corrected synthesis, missing Sheet boundary, internal-framework leakage, context-free questioning, missing brand, missing feedback, stale or missing render evidence, corrupt artifact hash, and the conditional change-request re-show loop including rejection of a same-hash re-show. Checker version 4 emits exactly A-001 through A-015.
