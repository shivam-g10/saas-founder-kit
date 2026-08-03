# Guide: Handoff readiness

Kit-owned. Applies before ending any working session and whenever state changed materially.

A fresh agent must resume from the repository alone, without this conversation. It must be able to identify:

- founder intent and narrow ICP
- current product stage, the agent's recommended next action, and the current plan file's verification state
- whether the founder's current challenge is active or has been closed
- committed and preliminary decisions, each with its door type and revisit trigger
- relevant current research and what is stale
- known risks, open assumptions, and their tests
- manual founder actions outstanding

## Before you stop

1. Update durable docs with anything that exists only in conversation — especially plan section 6 (Verification state), founder acceptance or rejection after a rendered re-show, and any assumption that was confirmed or broken.
2. Update routing truth as one closeout: product alignment's current stage and recommended next milestone, the current plan's verification state, state.yaml's stage, and recommended next action must describe the same reality. Remove stale template text. Clear pending founder review only after explicit acceptance of the latest rendered version.
3. Close the focused need with evidence and actual learning. Close the founder challenge after its result is retained. An unfinished challenge may stay active only when the founder clearly intends to resume it.
4. Set the product route last: `sfk stage set <current-stage> --next-action <recommendation>`. This is advice for a fresh agent, not the founder's next agenda. It must not ask for work already completed.
5. Record verification limits plainly. Distinguish local adapter or harness proof from live provider verification, and name the exact deferred founder or external action.
6. Reread every summary, counter, blocker, concern, and next-session instruction named by the handoff. Remove stale session numbers, completed work, and contradictions with the retained evidence.
7. Run `sfk validate .` and fix errors. Treat warnings as the next agent's risk.
8. Recurring workflow friction this session (same problem twice)? Apply `sfk methods five-whys` and land the process fix in the plan or a decision — not in memory.

## The test

Read only state.yaml, inquiry.yaml, product alignment's current routing sections, the current plan file, and the decision index, as a stranger: can you answer every bullet above? Do stage, recommended milestone, verification state, and recommended next action agree? Can you tell that old open needs are parked rather than silently selected? Whatever you cannot answer from files is the gap to close before stopping.
