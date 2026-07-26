---
key: polya
name: Four-phase loop
kind: method
group: frame
order: 1
use_for: The outer loop every task runs inside
when: A non-trivial task lacks a clear outcome or short execution path; skip fixed work already scoped
founder_phrase: Before I start, let me make sure I understand what you need.
---
# Four-phase loop

## Apply

1. Understand: restate the task in your own words; name what is given, what is asked, and what is missing. If you cannot restate it, ask the founder one concrete question.
2. Plan: write the subtasks as a checklist before executing anything. Execution without a written plan is the main cause of skipped steps.
3. Execute: work the checklist in order, checking items off.
4. Look back: compare the result to what was predicted in the plan; explain any delta before calling the task done.

## Example

Founder: "Add login." Understand: which users, which providers, session length, what exists already? Two of these are unknown → ask. Plan: checklist of auth-provider decision, schema, routes, session handling, tests. Execute in order. Look back: predicted one day, took two — the delta was provider webhook setup; record it so the next estimate is better.

## Check

- The plan checklist exists in writing before the first execution step.
- The look-back compares against the plan, not against memory.
