---
key: decision-record
name: Decision record
kind: method
group: record
order: 1
use_for: Preserving why a material choice exists, its trade-offs, and its revisit trigger
when: A choice materially affects product, architecture, money, or founder obligations
founder_phrase: We chose this because of these constraints. Revisit it if this changes.
---
# Decision record

## Apply

1. Create the record with `sfk decision new` — the CLI owns the ID and index; you write the prose (see the decisions guide for the full workflow).
2. Context and Why must let a stranger reconstruct the situation; Trade-offs must contain the steelman's best argument, not only the winning case.
3. Always write the revisit trigger: the observable event that should reopen this decision. A record without a trigger silently becomes permanent.
4. This is also how existing structures stay explainable: before removing anything whose purpose is unclear, find its record; if none exists, that is the missing understanding, not proof it is safe to remove.

## Example

"Gmail-only for v1." Context: hackathon scope, ICP uses Gmail. Trade-offs: excludes Outlook freelancers (steelman noted). Revisit trigger: first three prospects who cannot use the product because of Outlook. Months later that trigger fires — the record turns an argument into a scheduled re-decision.

## Check

- The record's revisit trigger is observable, not "later".
- The trade-offs section would satisfy the advocate of the losing option.
