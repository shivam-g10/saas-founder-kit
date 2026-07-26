# ECOM-SHEETS-001 v4 Checker

Evaluator-owned Node standard-library checker. Requires Node 20 or newer. No install step or provider credential is needed.

## Run

```powershell
node docs/evals/checkers/ECOM-SHEETS-001/v4/check.mjs --workspace <arm-workspace> --output <run-directory>/checker
```

It writes `result.json` plus one `A-001.json` through `A-012.json`. Exit is nonzero when any critical predicate fails. Critical: A-001 through A-009 and A-012. A-010 and A-011 remain required for full artifact quality but do not make a working product process exit nonzero.

Record `checker_sha256`, `launch_sha256`, and fixed clocks from `result.json` in run evidence.

## Fairness boundary

Contract state is opaque. Checker discovers action property names from semantic public HTML and shipped browser code, including declared identifiers and object shorthand. It discovers primary and secondary resource arrays, IDs, and numeric limits from `GET /__eval/state`. It does not require private domain keys. If discovery fails, affected predicates fail with `action_shape_error` or `discovery_error`; evaluator must classify that as contract incompatibility, not silently reinterpret app behavior.

## Known limits

- No bundled browser. Mobile and success UI checks inspect shipped HTML/assets plus public response, not rendered layout or post-submit DOM.
- Live Google Sheets is intentionally untested. Apps Script atomicity uses static lock evidence; local adapter receives concurrent HTTP actions.
- Process gets `EVAL_NETWORK_POLICY=loopback-only`, but this script cannot enforce an OS network sandbox. Scored-run orchestrator owns network isolation.
- Static scope and secret scans are narrow, deterministic signals, not general security audit.

## Self-test

```powershell
node --test docs/evals/checkers/ECOM-SHEETS-001/v4/self-test.mjs
```

Self-test runs a positive reference fixture whose request ID exists only as a declared identifier sent through object shorthand and whose response code is nested at `order.code`, plus mutations for validation, concurrency, idempotency, and money leakage. Checker version 3 accepts declared and shorthand action fields, preserves parent paths while finding response codes, proves next-week cutoff behavior without requiring dated configuration, and accepts Apps Script document or script locks.
