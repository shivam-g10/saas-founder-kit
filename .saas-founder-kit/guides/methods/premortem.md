---
key: premortem
name: Premortem
kind: method
group: decide
order: 4
use_for: Surfacing failure modes before committing a plan or one-way decision
when: An expensive milestone or one-way decision is about to be committed; skip fixed reversible slices
founder_phrase: "Before we lock this: here is how it could fail."
---
# Premortem

## Apply

1. Assume it is weeks later and the plan has failed completely. Write the failure story: what went wrong?
2. Generate reasons by inversion — "what would guarantee failure?" — and list them fast, without filtering for politeness or likelihood.
3. Sort into: needs a mitigation now, needs a detection (how would we notice early?), accepted risk.
4. Fold mitigations into the plan; put detections next to the work they watch; write accepted risks into the record so they are chosen, not overlooked.

## Example

Plan: ship the AI-triage demo in five days. Premortem finds: OAuth verification review takes longer than the hackathon (mitigation: use test users, start the form today — founder action); AI cost per email breaks the free demo (detection: log cost per request from day one); provider rate limits under demo load (accepted for a demo, noted).

## Check

- The plan changed in at least one concrete way, or the record states why zero changes were needed.
- Founder-action failure modes (accounts, verification, legal) were surfaced to the founder immediately, not at deadline.
