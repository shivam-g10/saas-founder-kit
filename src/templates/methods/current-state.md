---
key: current-state
name: Current-state walkthrough
kind: method
group: frame
order: 3
use_for: Learning how the work actually happens today, before designing anything
when: Current workflow facts needed for the first package are missing
founder_phrase: Walk me through the last time this happened, step by step.
---
# Current-state walkthrough

## Apply

1. Ask for one recent real instance, never the general case. "Walk me through last Saturday" beats "how does it usually work" — generalities hide the exceptions that break designs.
2. Follow the whole sequence, step by step: what happens first, who does it, what they are holding, what they write it on, what happens next, where it ends.
3. Collect their vocabulary exactly as they say it. Their words become the product's words; your synonyms will confuse their users.
4. Ask what goes wrong: the last time it broke, the awkward cases, the person who does it differently, the thing everyone works around.
5. Ask about the physical and situational constraints: time of day, connectivity, whose hands are free, what device is actually present, who is watching, what is noisy or rushed.
6. Ask who else touches this besides the main user, even briefly.
7. The founder is your cheapest and richest source here. Stop when the facts that change the current package are known; do not exhaust unrelated knowledge before a fixed slice.

## Example

Founder wants tool-loan tracking for a maker space. The general answer is "members borrow tools and return them." The walkthrough of last Tuesday gives: the member texts the volunteer on duty, the volunteer writes the name on a whiteboard, the tool leaves without a due date, the whiteboard is wiped every Sunday whether or not tools came back, the volunteer changes weekly so nobody remembers who has what, and there is no computer near the tool cage — only the volunteer's phone. Every one of those facts changes the design; none appeared in the general description.

## Check

- The walkthrough covers one specific recent instance from start to finish, not an idealized summary.
- The founder's own vocabulary is recorded and used.
- At least one exception, breakdown, or workaround was captured.
- The situational constraints (device, place, timing, connectivity, audience) are known.
