---
key: door-type
name: Door test
kind: method
group: decide
order: 1
use_for: Sizing how much rigor a decision deserves
when: Reversibility is unclear for a material decision; routine reversible choices need no method
founder_phrase: This is easy to reverse, so let's just pick; this one is expensive to undo, so it deserves your call.
---
# Door test

## Apply

1. Ask: how expensive is reversal? A two-way door (library choice behind an interface, naming, internal structure) is cheap to undo. A one-way door (provider with data migration cost, public API shape, pricing model, anything contractual or legal) is not.
2. Two-way door: decide now with roughly 70% of the information you wish you had, record it as `preliminary`, and move. Do not build a comparison matrix for it.
3. One-way door: full rigor — current research, weighted comparison, steelman, premortem, founder confirmation, then `committed`.
4. The door type maps directly to decision status: two-way → `preliminary` by the agent; one-way → `committed` only by the founder.

## Example

Choosing a CSS framework: two-way (swap costs an afternoon) → pick the default, record it preliminary, move on. Deciding that hours are stored as decimal fractions rather than whole minutes: one-way (every calculation, export, and stored record inherits it; changing it later means migrating live data and re-verifying every total) → research the rounding consequences, compare, premortem, founder decides.

## Check

- Every decision made this session has a door type stated in its record.
- No two-way door consumed more than minutes of analysis; no one-way door was committed without founder confirmation.
