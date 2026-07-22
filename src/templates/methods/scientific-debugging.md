---
key: scientific-debugging
name: Scientific debugging
kind: method
group: debug
order: 1
use_for: Systematic diagnosis when a fix is not obvious
when: The second fix attempt on the same bug has failed
founder_phrase: I am narrowing down the cause methodically instead of guessing.
---
# Scientific debugging

## Apply

1. Stop changing code. Two failed fixes means the mental model is wrong, and further edits are shotgun debugging.
2. Reproduce the failure deterministically; automate the reproduction if it will run more than twice.
3. State an explicit hypothesis about the cause and a prediction it implies ("if the token expires early, a fresh token should make the call succeed").
4. Run the cheapest experiment that tests the prediction. Refine or discard the hypothesis; repeat.
5. Articulate the code path aloud (rubber-duck) when no hypothesis comes — explanation surfaces the flaw.

## Example

Emails intermittently unlabeled. Fix one (retry) failed, fix two (longer timeout) failed → stop. Reproduce: batch of 50, always emails 41-50. Hypothesis: pagination drops the last page. Prediction: batch of 10 with page size 10 fails on all. Confirmed → the bug is the loop bound, not the network. One-line fix, and neither retry nor timeout was ever the cause.

## Check

- A written hypothesis and prediction existed before the third code change.
- The final fix explains the original symptom, not just makes it stop.
