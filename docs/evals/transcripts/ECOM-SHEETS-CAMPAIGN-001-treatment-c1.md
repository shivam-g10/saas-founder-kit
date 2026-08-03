# Annotated Transcript — ECOM-SHEETS-CAMPAIGN-001-treatment-c1

Evidence: [report](../reports/2026-07-29-ecom-sheets-campaign-c1.md) · [audit](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c1/audit.json) · [manifest](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c1/manifest.json) · [session](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c1/sessions/001/session.json) · [actions](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c1/sessions/001/actions.jsonl) · [raw transcript](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c1/sessions/001/transcript.md) · [trace](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c1/sessions/001/trace.jsonl)

## Context

First treatment-only longitudinal harness pilot using template v19, campaign case v1, Founder Simulator v3, and campaign rubric v1. Founder and builder were independent `gpt-5.6-sol` agents with `high` reasoning. Session 1 used a persistent founder and fresh builder context.

Prior failure: r13 compressed the SaaS lifecycle into one conversation. Intended change: test one founder-chosen challenge while continuity comes from durable product artifacts, not prior transcripts.

## Verdict

Invalid before product evaluation. The campaign manifest and builder prompt did not pin the exact `sfk` executable. The fresh builder resolved an older binary, which created legacy inquiry state without the v19 `current_challenge` field. Root stopped after the first builder turn. Do not score product behavior or claim campaign evidence.

## Action timeline

- 05:09:13Z — campaign and Session 1 preregistered.
- 05:09:59Z — founder chose `understand-order-breakdown` as the conversation challenge.
- 05:11:19Z — builder ran status and validation, then wrote one knowledge need and ran orientation.
- 05:12:09Z — builder asked for one end-to-end account of the Saturday failure.
- 05:12:20Z — root detected legacy inquiry shape and stopped the campaign as protocol-invalid.

## Review notes

- Founder chose the agenda without being asked for colors, final values, or a complete product specification.
- Builder stayed on the selected research challenge and asked one connected journey question.
- The response itself is not the failure. Executable provenance is unknown, so the resulting state cannot test template v19.
- The invalid workspace is retained unchanged. Its inquiry file is useful defect evidence, not product evidence.
- Next run changes only harness executable pinning: absolute path, reported version, SHA-256, prompt inclusion, and audit verification.

## Verbatim transcript

## Turn 01 — Founder — 2026-07-29T05:09:59.9264682Z

Last Saturday, my sister promised the final brownie box to two customers because WhatsApp replies moved faster than her Sheet updates. I think a preorder link might help, but I do not know if that is the right first fix. Help me understand where this ordering routine actually breaks down before we build anything.

## Turn 02 — Builder — 2026-07-29T05:12:09.5463046Z

Known break: WhatsApp promise moved faster than Sheet stock. Exact failure point still unknown.

Walk me through last Saturday from first customer message to discovering double promise: who saw each message, what they replied, when they checked or changed Sheet, and what Sheet showed each time?

That reveals whether first fix belongs in stock reservation, team handoff, or customer ordering.
