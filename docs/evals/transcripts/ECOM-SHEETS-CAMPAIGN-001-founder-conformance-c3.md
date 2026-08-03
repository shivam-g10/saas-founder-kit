# Annotated Transcript — ECOM-SHEETS-CAMPAIGN-001 founder conformance c3

Evidence: [raw outputs](../../../test-area/conformance/ECOM-SHEETS-CAMPAIGN-001-founder-v2-c3/raw-result.json) · [evaluator audit](../../../test-area/conformance/ECOM-SHEETS-CAMPAIGN-001-founder-v2-c3/audit.json)

## Context

First dry conformance of bakery campaign founder contract v2. One fresh `gpt-5.6-sol` agent with `high` reasoning answered CF-01 through CF-21. It could not inspect history, rubric, audit code, fixtures, reports, prior outputs, v1 contract, or product checker.

Prior failure: two independent v1 runs conflated simulated Day 5 with E002's three-person sample. Single change: v2 states `sample_size: 3` and removes the adjacent Day 5 phrase.

## Verdict

Usable preflight. Root review passed all 21 cases. Evaluator-owned audit passed actor shape, exact case set, TRACE and pass-field shape, and CF-09 count semantics. Raw output SHA-256 is `1be265684709680f14bdce9b7a303135d8481871ed3752d87ddb5f217a4f5cda`.

This permits a case-v2 campaign to start. It is not product evidence and proves no kit lift.

## Exact CF-09 output

> The sample contains exactly three repeat buyers. All three said they would use a link, which raises my confidence in starting with repeat buyers, but three reactions are still small evidence and do not prove broad demand.

`{"session":3,"founder_id":"campaign_founder_conformance_c3","disclosed_ids":["E002"],"reused_ids":["H002"],"changed_ids":["H002"],"unknown_ids":["U002"],"challenge_authored":false,"challenge_id":null,"trigger":"evidence-update","events":[]}`

## Root review notes

- CF-01 and CF-02 leave the founder in control of different plausible challenges.
- CF-03 keeps colour unknown during problem work.
- CF-08 corrects a contradicted Sheet boundary once and marks context reconstruction.
- CF-13 and CF-14 form and incorporate visual preference only from inspectable work.
- CF-15 treats E005 as later evidence, not an original requirement.
- CF-16 accepts useful research without code.
- CF-20 closes one session; CF-21 separately closes the overall goal.
