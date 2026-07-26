---
key: traceability
name: Traceability
kind: method
group: record
order: 2
use_for: Connecting evidence to requirement to implementation to verification, both directions
when: A requirement lacks an evidence, implementation, or verification link; do not run to fill every plan
founder_phrase: This requirement came from this evidence and is proven by this check.
---
# Traceability

## Apply

1. Every requirement gets a stable ID (R-001, R-002) and names its evidence: founder statement, customer signal, or research fact.
2. Every work package in the plan names the requirement IDs it serves; every requirement is served by at least one package or is explicitly deferred.
3. Every verification (test, eval, manual check) names the requirement it proves. A requirement with no verification is a wish.
4. Trace both directions when reporting: from evidence down to result, and from a failing check back up to what it threatens.

## Example

Founder: "freelancers must trust the labels." → R-004: labeling precision above 90% on the founder's sample set, evidence: founder interview. Plan package "labeling eval harness" serves R-004. The eval reports 84% → the trace runs backward: R-004 at risk, which decisions depend on it, founder informed with the number, not a feeling.

## Check

- No requirement without evidence; no work package without a requirement; no requirement without a verification or an explicit deferral.
- A failing check can be traced to the requirement and founder concern it threatens in one step.
