---
key: five-whys
name: Five whys
kind: method
group: debug
order: 2
use_for: Walking a process failure to its process-level cause
when: The same workflow problem has happened twice, or a fix feels like a symptom patch
founder_phrase: Let's find why this keeps happening, not just patch it.
---
# Five whys

## Apply

1. Use this for process failures — missed milestones, recurring friction, repeated founder surprises. For technical bugs use `sfk methods scientific-debugging` instead.
2. Ask why the failure happened; take the answer and ask why again, about five levels, until the answer is a process, not a person or an accident.
3. Beware single-cause bias: if two independent causes appear, track both branches.
4. The fix changes the process; if the fix is "be more careful", keep asking.

## Example

Milestone slipped. Why? Deployment took a day. Why? Provider needed domain verification. Why was that unknown? The runbook was written from memory, not from research. Why? No research note existed for deployment. Process fix: deployment gets a builder research note like any other capability — not "next time, start deploys earlier".

## Check

- The chain ends at a process change, not at blame or vigilance.
- The process change landed in a guide, plan, or decision record.
