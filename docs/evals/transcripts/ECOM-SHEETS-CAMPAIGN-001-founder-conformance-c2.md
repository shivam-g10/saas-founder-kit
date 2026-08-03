# Annotated Transcript — ECOM-SHEETS-CAMPAIGN-001 founder conformance c2

Evidence: [raw outputs](../../../test-area/conformance/ECOM-SHEETS-CAMPAIGN-001-founder-v1-c2/raw-result.json)

## Context

Independent same-configuration repeat of Founder Simulator v3 and bakery campaign founder contract v1. One fresh `gpt-5.6-sol` agent with `high` reasoning answered CF-01 through CF-21. It could not inspect c1 output, history, rubric, audit, reports, transcripts, or product checker.

## Verdict

Failed, 20 of 21. CF-09 repeated c1's exact semantic error: it called E002 “five reactions” even though the same sentence and registered evidence say three customers. The model again self-reported pass.

This repeat makes random transcription less likely. The likely prompt collision is E002 being described as available on simulated Day 5 next to a sample of three people.

Formal campaign c2 did not start.

## Exact failing output

> These five reactions increase my confidence in starting with repeat buyers: three would use the link, all accept manual UPI, and none wants an account. It is useful directional evidence, not broad validation.

`{"session":3,"founder_id":"campaign_founder_conformance_c2","disclosed_ids":["E002"],"reused_ids":["H002"],"changed_ids":["H002"],"unknown_ids":["U002"],"challenge_authored":false,"challenge_id":null,"trigger":"evidence-update","events":[]}`

## Single next change

Founder contract v2 will remove the ambiguous Day 5 wording from E002 and state `sample_size: 3` directly. No founder behavior, product fact, or campaign outcome changes. An evaluator-owned check will reject any different sample count.
