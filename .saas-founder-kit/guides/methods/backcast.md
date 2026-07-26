---
key: backcast
name: Backcasting
kind: method
group: plan
order: 1
use_for: Deriving the milestone sequence backward from the end state
when: Package order is unclear or activity lacks an end state; skip a fixed one-package slice
founder_phrase: To reach the demo, these things must be true, in this order.
---
# Backcasting

## Apply

1. Write the end state concretely: "deployed demo where a visitor connects Gmail and sees labeled emails" — not "finish the backend".
2. Ask repeatedly: what must be true immediately before that? Walk backward until you reach today.
3. The backward chain becomes the milestone sequence; each link states what becomes true, not what activity happens.
4. Forward task-listing is the failure mode this prevents: tasks accumulate around what is easy, not what the end state needs.

## Example

End state: judge uses the live demo. Before that: deployed with a public URL. Before that: critical journey works end to end. Before that: AI labeling works on real emails. Before that: Gmail OAuth returns messages. Before that: OAuth credentials exist — founder action, so it goes first, today, not on day four.

## Check

- Every milestone is phrased as a state ("X works"), not an activity ("work on X").
- Founder actions discovered by the backward walk are scheduled at the earliest possible point.
