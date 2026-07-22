---
key: hypothesis
name: Hypothesis discipline
kind: method
group: decompose
order: 2
use_for: Turning uncertain beliefs into cheap tests that change the next action
when: You notice confidence without evidence, in yourself or in the plan
founder_phrase: This assumption could change the next step. Here is the cheapest useful test.
---
# Hypothesis discipline

## Apply

1. First: can the founder answer this? If yes, it is not an assumption — ask them and move on. Writing down a guess the founder could have resolved in one message is the most common failure of this method.
2. State the belief precisely enough that a test could prove it wrong.
3. Ask: if this turned out false, would the next action change? If not, it is not worth testing — move on.
4. Design the cheapest test that produces a real signal: read the provider's docs page, run a five-line script, try it at realistic size.
5. Never relabel a founder instruction as a hypothesis. "Support one region only" is a decision, not a theory to test.

## Example

Belief: "the export library can generate the payroll file in the browser, so we need no server work." If false, the milestone gains a backend job and a queue → worth testing. Cheapest test: generate a file at realistic size in a scratch page, ten minutes, before designing anything around it. It stalls the tab at 400 rows → the plan gains a server-side export, caught before a line of product code.

## Check

- No assumption on the list could have been answered by asking the founder.
- Every tested assumption names the next action it would change.
- Every untested assumption in the current plan is written down as an assumption, not silently believed.
