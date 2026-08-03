# Guide: Stage loop, plan, and work breakdown

Kit-owned. Applies when planning or finishing any slice of work.

MUST: the founder chooses the conversation challenge. Product stage and the recorded next action describe maturity and an agent recommendation. They never force the founder to continue the previous agenda.

MUST: every milestone gets a plan file in `docs/plan/` before execution starts. Use the smallest plan that prevents rework. Planning depth follows uncertainty and reversibility. A fixed, small, reversible slice needs short bullets, not every method.

MUST: an instruction to build is not proof of founder understanding. Before the first executable product artifact, the founder-understanding gate in `interview.md` must pass even for fixed-scope work.

MUST: never expose kit, `AGENTS.md`, stage, contract, guide, or method mechanics to the founder. Translate them into the current outcome, blocker, or next action.

MUST: for cutoff, quota, capacity, or money boundaries, test just before the boundary, the exact boundary, and just after it. Never infer exact-boundary behavior from a test one unit after it.

## Conversation start and resume

1. Run `sfk status` and `sfk validate .`, then listen for what the founder wants help with now.
2. Record the founder's challenge. If none is clear, ask what they want to work on instead of resuming an old need.
3. Read the current plan's verification state, then only the alignment, decisions, research, and proof relevant to that challenge.
4. Focus or create one route-changing need inside the challenge and run `sfk orient --json`.
5. Read repository-local runtime, interface, test, and hosting contracts only when the challenge may cross those boundaries.
6. Advance the challenge. Do not ask permission for routine reversible work or make the founder restate recorded context.

A conversation may detail one small interaction, revisit the product story, research an ICP, compare GTM routes, build a proof, or review a render. It may return to an earlier product stage. Do not force one conversation through discovery, decision, build, review, and handoff.

## The plan file

`docs/plan/<NNN>-<slug>.md`, agent-written, plain language. `docs/plan/README.md` lists milestones as done, current, or future — exactly one current. Sections:

1. **Outcome and boundary** — what "done" means and what is out of scope, with the appetite. Use `boundary` only when scope is unclear.
2. **Questions to answer** — only unresolved questions that can change the current package. Use `issue-tree` for a broad question and `cynefin` before attacking an actual open question; do not run either to fill a heading.
3. **Assumptions that change the plan** — only ones whose failure changes the next action, each with its cheapest test (`sfk methods hypothesis`). Anything the founder could answer is not an assumption: ask them before writing the plan, and record their answer as fact. A plan built on guesses the founder was never asked is the failure this section most often hides.
4. **Work breakdown** — detail only the current package; later packages stay outcome-level. Each package names the R-IDs it serves and its verification. Use `backcast` only when package order is unclear and `traceability` when links are missing.
5. **How this could fail** — name the top current-package failure, its detection, and mitigation. Use `premortem` for an expensive milestone or one-way decision, not every small slice. Founder-action risks surface immediately.
6. **Verification state** — proven, pending, founder actions outstanding. Updated as work lands, not at the end.

## Execution transition for a build challenge

Methods reduce uncertainty. They are not a separate deliverable phase. A method name in this guide is a trigger reference, not a checklist item.

1. Check `interview.md`: why now, one recent real situation or explicit greenfield state, operator workaround, intended human experience, public product character and trust or explicit delegation or deferral, genuine unknowns and approved omissions, success proof, and current slice with exclusions are connected in one explicitly founder-confirmed explain-back. Skip supplied facts. Fixed scope limits breadth but never removes this gate. Before that explain-back, count founder-knowledge requests cumulatively: connect the end-to-end journey before the fourth and give the complete recommended package before the sixth. Recommendations never reset the count.
2. A founder correction or local acknowledgement is not confirmation. A clear material correction permits no new discovery question. Restate the full corrected explain-back next, under 180 words for a fixed slice, including unchanged facts, open unknowns, and correction impact. Use one natural narrative, not a PRD, field ledger, or test inventory. If one acceptance-critical ambiguity blocks accurate restatement, ask one focused clarification and restate the whole on the next turn. Never ask a second clarification or unrelated choice in that loop.
3. After explicit founder confirmation, write only the minimum durable plan needed, then build. Do not insert another analysis, research, plan-review, or confirmation loop unless new evidence creates a real blocker.
4. Before implementation or verification, read and obey repository-local execution contracts. When `.eval/CONTRACT.md` exists, implement its runtime interface, update `.eval/launch.json` to the actual entrypoint, and smoke-test the declared launcher. Local product tests do not replace this contract check. Keep evaluator mechanics out of founder conversation.
5. Before the first executable product artifact, run the value gate against the current package's UI, saved records, validation, and acceptance behavior. Every product-visible or acceptance-critical business value must be a founder-confirmed fact, explicitly omitted because unknown, or a founder-approved placeholder visibly labelled wherever a user sees it. Unknown founder knowledge must not become invented sample content. Routine framework, code, and internal architecture choices remain agent-owned. Never silently narrow a founder-requested or confirmed slice or substitute a mock for a required product, provider, or runtime boundary; name the proposed narrowing, explain its customer or operator impact, and get explicit founder confirmation.
6. Give the current work package only enough detail to act. Once the understanding gate, value gate, required founder facts, repository-local contracts, and boundary are clear, the next action is its first executable artifact or cheapest executable probe. First executable artifact means product source, public UI, provider adapter, or product test. Plans, requirements, research, decisions, journals, package scaffolds, concept images, and design specifications do not count. Create at most one pre-code visual reference, and only when it removes a concrete implementation risk.
7. After a fixed target is confirmed, load at most one method before that first artifact. Put its output into the plan, artifact, or verification evidence; do not grow a standalone checklist for later work.
8. Before the first executable slice, do not delegate an exhaustive audit or a future package unless it removes the current blocker. Any delegate gets one bounded output for the current package.
9. Two consecutive agent-only analysis actions after the understanding gate, with no package artifact or verification evidence, means progress is stalled. Founder discovery turns that produce specific knowledge and the final required explain-back confirmation turn are progress, not stall. Run `sfk methods constraint-focus`, name the one blocker, then make the first artifact. Ask the founder one question only when founder knowledge or authority is that blocker.
10. Defer research, decision prose, future-package detail, and broad test inventories when they cannot change the first artifact. Founder-stated constraints belong in durable truth but do not need a separate analysis cycle before reversible work starts.
11. When the first executable proof of the core journey passes, tell the founder what passed and what remains before starting optional QA or broader audits. A missing optional tool must not hide working proof.
12. Choose routine installed fallback tools yourself. Tool choice becomes a founder question only when it creates cost, account action, credentials, legal exposure, or a material product trade-off.
13. Before the final response, update the canonical artifacts changed by this conversation, the plan's verification state, product alignment's current stage and recommended next milestone, state.yaml, and the recommended next action together. Close or pause the founder challenge with its actual outcome. Reread the relevant artifacts as a fresh agent and remove stale template or pending-review text. If interrupted, durable truth must say what is unfinished instead of preserving the old stage or claiming completion.

## Delivery fidelity

After founder confirmation, make one compact acceptance map inside the current plan or implementation notes. It must trace the confirmed journey through:

1. **Public surface** — confirmed choices, visible values, trust cues, and required states exist as inspectable semantic controls and text. When a repository contract inspects shipped HTML, do not rely only on client-side templates or runtime hydration for acceptance-critical truth.
2. **Mutation boundary** — every required customer input is validated before defaults. When retrying can duplicate a write, the client owns a stable request identity and the server rejects a missing identity instead of inventing one.
3. **Operator record** — every confirmed field and distinct status needed for follow-up is persisted and tested. A generic status does not replace a confirmed payment, fulfillment, or review status.
4. **Provider boundary** — product code keeps the confirmed source of truth. A local adapter or harness may support tests but does not replace it. Record what was proved locally, what still needs live verification, and the exact deferred founder setup or deployment steps.
5. **Customer proof** — exercise the same public mutation path used by the UI. Render and review every critical state needed to judge the journey, not only the easiest state.

Never put evaluator, harness, test-review, or internal workflow labels into customer-visible copy. `Local review`, `review mode`, and similar unapproved test wording are internal labels too. An honest founder-approved `demo` label is product language and remains valid.

## Builder support pass

This is a compact check on the current slice, not another planning phase. Run it before a material recommendation, build, proof claim, rendered review, and closeout.

1. **Premise provenance** — trace each material premise to a founder fact, retained artifact, current source, or explicit inference. A designed scenario or unknown history never becomes a past event.
2. **Actor and authority** — verify that the real operator can perform the recommendation and that owner, editor, tenant, account, permission, and lifecycle limits do not defeat it. A provider capability existing is not proof that it works for the named actor.
3. **External handoff identity** — for email, messaging, payment, account, tenant, or resource handoffs, trace how the correct target is selected and confirmed. Record personal-data cost, manual steps, and unproved clipboard or device behavior.
4. **Cross-state consistency** — compare every affected critical state's controls, stored values, status, copy, and next action. A checked action, status label, message, and persisted evidence must tell one story.
5. **Evidence level** — use the real public path and exact boundaries. Keep source-backed, local, simulated, and live proof separate. Do not claim more than the weakest required boundary proves.
6. **Continuation** — reread the durable next action, blockers, concern status, and referenced artifact as a fresh builder. Remove stale counters, completed work, and contradictory instructions.

Resolve routine defects before showing work. If only the founder has the missing context or authority, state the decision impact and ask once. Do not make the founder audit work that files, current primary documentation, or a routine probe can answer.

## Rendered founder review

The first working user-facing artifact starts a review loop; it is not final by default.

1. Render the actual customer-facing surface in a browser, screenshot, or working preview. Source code, passing tests, and a verbal description are not substitutes.
2. Show it to the founder before treating the user-facing artifact as accepted. Ask for one concrete reaction to what they can see or do, using natural product language. Do not mention a kit gate or ask them to operate kit state.
3. Apply the founder's feedback. Re-render and re-show every material change to brand, copy, hierarchy, interaction, or trust cues. When shared layout or more than one critical journey state is affected, re-render and re-show every affected state, including success or confirmation.
4. Record what the founder accepted and what remains open. Acknowledgement after a changed re-show is evidence and must clear stale pending-review text before the final response. If a rendered surface cannot be shown, mark founder review pending and do not claim user-facing acceptance.

For a fixed small slice, keep each plan section to one or two bullets until the first executable artifact exists. Expand only where evidence exposes real complexity.

## Product maturity loop

1. Founder chooses the conversation challenge.
2. Use the smallest relevant guide and canonical artifact.
3. Produce the useful result for that challenge: evidence, a recommendation, a decision, a plan, executable proof, review, or a recorded blocker.
4. Report honestly and update only changed truth.
5. Close or pause the challenge. Store one recommended continuation without turning it into the next founder agenda.
6. Update product maturity when evidence warrants it: `sfk stage set <stage> --next-action <recommendation>`.

Stages: idea, discovery, proof-of-concept, mvp, release. Move forward when the current plan's outcome is verified; returning to an earlier stage is normal when evidence sends you back. Future milestones stay at outcome-and-question level — no task detail beyond the current slice.

## Done when — check against the artifact

- The current plan file's six sections are filled, and `docs/plan/README.md` shows exactly one current milestone.
- Every work package traces to at least one R-ID; every assumption names its test.
- `sfk validate .` passes and state.yaml's recommended next action matches the plan's verification state.
- Every repository-local launcher and required runtime interface was smoke-tested through its declared contract.
