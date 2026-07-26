# Guide: Handoff readiness

Kit-owned. Applies before ending any working session and whenever state changed materially.

A fresh agent must resume from the repository alone, without this conversation. It must be able to identify:

- founder intent and narrow ICP
- current stage, the one next action, and the current plan file's verification state
- committed and preliminary decisions, each with its door type and revisit trigger
- relevant current research and what is stale
- known risks, open assumptions, and their tests
- manual founder actions outstanding

## Before you stop

1. Update durable docs with anything that exists only in conversation — especially plan section 6 (Verification state), founder acceptance or rejection after a rendered re-show, and any assumption that was confirmed or broken.
2. Update routing truth as one closeout: product alignment's current stage and next milestone, the current plan's verification state, state.yaml's stage, and one next action must describe the same reality. Remove stale template text. Clear pending founder review only after explicit acceptance of the latest rendered version; a rejection or change request stays pending and becomes the next action.
3. Set the state route last: `sfk stage set <current-stage> --next-action <one action>`. The next action must match the plan's verification state and must not ask for work already completed in the conversation.
4. Record verification limits plainly. Distinguish local adapter or harness proof from live provider verification, and name the exact deferred founder or external action.
5. Run `sfk validate .` and fix errors. Treat warnings as the next agent's risk.
6. Recurring workflow friction this session (same problem twice)? Apply `sfk methods five-whys` and land the process fix in the plan or a decision — not in memory.

## The test

Read only state.yaml, product alignment's current routing sections, the current plan file, and the decision index, as a stranger: can you answer every bullet above? Do stage, next milestone, verification state, and next action agree? Whatever you cannot answer from files is the gap to close before stopping.
