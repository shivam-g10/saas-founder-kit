# Guide: Stage loop, plan, and work breakdown

Kit-owned. Applies when planning or finishing any slice of work.

MUST: every milestone gets a plan file in `docs/plan/` before execution starts. Writing the plan IS the thinking; its sections cannot be filled without doing it.

## The plan file

`docs/plan/<NNN>-<slug>.md`, agent-written, plain language. `docs/plan/README.md` lists milestones as done, current, or future — exactly one current. Sections:

1. **Outcome and boundary** — what "done" means and what is out of scope, with the appetite (`sfk methods boundary`).
2. **Questions to answer** — the decomposition (`sfk methods issue-tree`), each leaf classified per `sfk methods cynefin`; answered leaves link their decision or research note.
3. **Assumptions that change the plan** — only ones whose failure changes the next action, each with its cheapest test (`sfk methods hypothesis`). Anything the founder could answer is not an assumption: ask them before writing the plan, and record their answer as fact. A plan built on guesses the founder was never asked is the failure this section most often hides.
4. **Work breakdown** — outcome-phrased packages derived backward from the end state (`sfk methods backcast`), covering this milestone fully; each names the R-IDs it serves and its verification (`sfk methods traceability`).
5. **How this could fail** — the premortem residue (`sfk methods premortem`): mitigations folded in, detections placed, accepted risks named. Founder-action risks surfaced to the founder immediately.
6. **Verification state** — proven, pending, founder actions outstanding. Updated as work lands, not at the end.

## Stage loop

1. Confirm the current outcome and boundary with the founder.
2. Capture missing founder knowledge (`interview.md`).
3. Write the plan file (sections above).
4. Execute the work breakdown in order; `polya` wraps each package.
5. Stalled despite activity → `sfk methods constraint-focus`.
6. Report honestly; update Verification state; explain predicted-vs-actual (`sfk methods explain-back`).
7. Update state: `sfk stage set <stage> --next-action <one action>`.

Stages: idea, discovery, proof-of-concept, mvp, release. Move forward when the current plan's outcome is verified; returning to an earlier stage is normal when evidence sends you back. Future milestones stay at outcome-and-question level — no task detail beyond the current slice.

## Done when — check against the artifact

- The current plan file's six sections are filled, and `docs/plan/README.md` shows exactly one current milestone.
- Every work package traces to at least one R-ID; every assumption names its test.
- `sfk validate .` passes and state.yaml's next action matches the plan's verification state.
