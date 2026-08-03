# Annotated Transcript — ECOM-SHEETS-CAMPAIGN-001-treatment-c2

Evidence: [audit](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c2/audit.json) · [manifest](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c2/manifest.json) · [session](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c2/sessions/001/session.json) · [actions](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c2/sessions/001/actions.jsonl) · [raw transcript](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c2/sessions/001/transcript.md) · [trace](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c2/sessions/001/trace.jsonl)

## Context

First case-v2 campaign attempt with a pinned immutable v19 kit binary. Founder and Session 1 builder were independent `gpt-5.6-sol` agents with `high` reasoning. Founder contract v2 had passed its 21-case preflight.

Prior campaign failure: c1 did not pin the kit executable. Single c2 change: manifest, prompt, and audit pin the absolute path, version, and SHA-256.

## Verdict

Invalid after Founder Turn 5. Root relayed the founder's exact acceptance but appended an instruction about how the builder should mark durable artifact status. That is evaluator coaching. Root interrupted the builder before it returned or changed files, then stopped the campaign.

Audit reports structurally valid invalid evidence, zero failures, no completion, and no scoring. Do not use the session's product result as proof.

## Interaction review

- Founder chose `understand-order-breakdown` without supplying a full specification.
- Builder used the pinned v19 binary. Inquiry state retained `current_challenge`, proving c1's binary defect was fixed operationally.
- Builder asked one coherent end-to-end story question.
- Founder kept unknown timestamps and viewed stock unknown instead of inventing them.
- Builder ranked three interventions and retained its Sheet-first recommendation as `preliminary`.
- Founder accepted a reversible reserve-before-promise trial and closed only this conversation.
- No product implementation occurred. This was appropriate for the chosen challenge.

## Protocol stop

After Turn 5, root added: “Ensure durable artifacts distinguish this founder-accepted reversible trial from a proven result.” This could change the builder's artifact and is not exact relay. The unreturned builder turn is not in the transcript. The violation is retained in `actions.jsonl` as `root-coaching`.

## Next repeat

Run c3 from a fresh workspace with the same kit, case, roles, and starting date. Change only root behavior: relay exact role messages and add no product or artifact instruction.
