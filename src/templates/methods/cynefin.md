---
key: cynefin
name: Question classifier
kind: method
group: frame
order: 2
use_for: Choosing how to attack a question before attacking it
when: An open question's attack type is unclear and misclassification would change the next action
founder_phrase: This we can look up; this we need to test cheaply.
---
# Question classifier

## Apply

Classify every open question into one of three kinds before working on it:

1. Look-up: a current, factual answer exists (provider pricing, API limits, regional availability). Attack: research with primary sources, dated.
2. Analyzable: an answer can be derived from known facts plus founder context (which plan tier fits projected usage). Attack: analysis with the facts on the table.
3. Experiment-only: no analysis can answer it; only reality can (will users pay, does the AI output feel good enough). Attack: design the cheapest probe that produces a real signal; do not research it to death.

Misclassification is the failure mode: researching an experiment-only question wastes days and yields false confidence.

## Example

"Should the app end shifts automatically?" splits into: what the phone's background location API actually permits (look-up — the platform docs answer it), whether our shift model can represent an auto-closed record (analyzable — read our own schema), and whether users trust an automatic end time enough to stop checking it (experiment-only — one afternoon with three real users beats a week of analysis).

## Check

- Each open question in the current milestone is labeled look-up, analyzable, or experiment-only.
- No experiment-only question has a research task attached to it.
