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

1. Update durable docs with anything that exists only in conversation — especially plan section 6 (Verification state) and any assumption that was confirmed or broken.
2. Set the next action: `sfk stage set <current-stage> --next-action <one action>`. The next action must match the plan's verification state.
3. Run `sfk validate .` and fix errors. Treat warnings as the next agent's risk.
4. Recurring workflow friction this session (same problem twice)? Apply `sfk methods five-whys` and land the process fix in the plan or a decision — not in memory.

## The test

Read only state.yaml, the current plan file, and the decision index, as a stranger: can you answer every bullet in the list above? Whatever you cannot answer from files is the gap to close before stopping.
