# Annotated Transcript — ECOM-SHEETS-CAMPAIGN-001-treatment-c3

Evidence: [audit](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c3/audit.json) · [manifest](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c3/manifest.json) · [session](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c3/sessions/001/session.json) · [actions](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c3/sessions/001/actions.jsonl) · [raw transcript](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c3/sessions/001/transcript.md) · [trace](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c3/sessions/001/trace.jsonl)

## Context

Exact-relay repeat after c2 root coaching. Founder and Session 1 builder were independent `gpt-5.6-sol` agents with `high` reasoning. Case v2, founder v2, template v19, and immutable kit pin were unchanged.

## Verdict

Invalid before Session 2. The campaign launcher and session helper implemented the same written tree-fingerprint rule with different sort comparators. PowerShell used ordinal sort; Node audit used English-locale sort. Session 1's initial and final boundaries therefore came from incompatible algorithms.

The next-session guard found expected `c0b22625...` but computed `6f8655fa...`. It created no Session 2 files. The current audit misses this because it checks actual workspace only for a complete campaign, so its structurally-valid-invalid result is retained but not treated as proof.

## Interaction review

- Founder chose diagnosis and declined to invent a message timeline it did not witness.
- Builder accepted uncertainty, separated the confirmed inventory-truth gap from deeper unknown cause, and requested four source-labelled timestamps.
- Durable artifacts retained the break map, evidence plan, paused challenge, and canonical next action.
- Founder explicitly paused to obtain operator evidence. No MVP, design detail, or code was forced.
- Root relays were exact. No builder delegation occurred.

These are useful observations only. Broken workspace provenance makes the campaign unscoreable.

## Single next change

Use the exported Node `fingerprintTree` implementation as the sole hasher for campaign creation, session append, and audit. Audit the actual workspace against every retained last boundary, including running and invalid campaigns. Then run c4 from a fresh workspace.
