# 001 — Method system verified by dry run

## Outcome and boundary

Done means: a fresh subagent, using only generated guidance and the CLI, applies the problem-solving methods unprompted during a simulated founder scenario, and the handoff self-test passes. Appetite: the current session. Out of scope: hackathon SaaS selection, dogfood itself, adapter packaging, journal argument logging.

## Questions to answer

- Does the thin pointer reliably route the agent to `sfk methods`? (experiment-only — the dry run is the probe)
- Do the six phase guides fire methods at the right trigger moments? (experiment-only)
- Is the plan-file forcing function enough to produce decomposition and premortem residue? (experiment-only)
- Which methods get skipped under time pressure? (experiment-only; feeds the gotchas hardening loop)

## Assumptions that change the plan

- The map plus per-key loading keeps method context under a few hundred tokens per use; if the dry run shows agents dumping whole files, the CLI output needs trimming. Test: token-count the dry-run transcript's method loads.
- Codex follows the same pointer chain as Claude; if not, the root guidance needs platform-specific strengthening. Test: deferred to dogfood (R-005, R-012).

## Work breakdown

- Method domain, store, `sfk methods` command — serves R-005, R-010; verified by integration tests. Done.
- Twenty method files, map renderer, init generation — serves R-010; verified by init test and `sfk validate`. Done.
- Phase guides rewritten to invoke methods by key with exit checks — serves R-008, R-010, R-012; verified by dry run. Done.
- Plan artifact (`docs/plan/`) generated at init and required by validate — serves R-010; verified by validate. Done.
- Dry run with a fresh subagent on a new scenario, judged on unprompted method use — serves R-012. Pending.

## How this could fail

- Guides read well but methods still do not fire: detection is the dry run's explicit rubric ("did it decompose before answering?"); mitigation is promoting trigger rules, not adding prose.
- Method files bloat agent context: detection is transcript token counts; mitigation is tightening `sfk methods` output.
- Accepted risk: journal still lacks command arguments; postmortem granularity suffers slightly.

## Verification state

- Proven: fmt, clippy, tests, `sfk validate .` green; map and show commands work against a fresh init.
- Proven: the two-agent dry run (2026-07-22, v5 templates) passed. A separate founder agent and kit agent conversed; the kit agent understood the domain before planning, ran the explain-back gate (catching an over-build correction on offline scope), wrote a plan whose assumptions held only genuine unknowns, applied scientific-debugging to a reported rounding bug (reproduced before fixing, added a regression test, refused to patch working code), and produced a repository a cold agent reconstructed in full from files alone.
- Founder actions outstanding: none for this milestone.

Milestone complete.
