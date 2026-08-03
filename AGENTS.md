# AGENTS

## Mission

Build a small, dependable Rust CLI that helps Claude and Codex support a solo founder from idea through SaaS delivery.

## Read first

1. `docs/product/vision.md`
2. `docs/product/alignment.md`
3. `.saas-founder-kit/state.yaml` when present
4. `.saas-founder-kit/inquiry.yaml` when present; run `sfk status` and `sfk validate .`, record the founder-chosen challenge, focus one related need, then run `sfk orient --json` before acting
5. Relevant decision and research note
6. Repository-local runtime, interface, test, and hosting contracts when present; read `.eval/CONTRACT.md` before implementation and keep `.eval/launch.json` aligned with the actual launcher
7. For eval work, `docs/evals/HISTORY.md` and the latest relevant annotated transcript

<!-- sfk:guides:start -->
Before working in a workflow phase, read its kit guide in `.saas-founder-kit/guides/`: `orientation.md`, `interview.md`, `research.md`, `decisions.md`, `milestones.md`, `runbooks.md`, `handoff.md`.

The guides name problem-solving methods by key. Run `sfk methods` for the when-to-use-what map and `sfk methods <key>` for one method's teaching — do not read the method files directly.
<!-- sfk:guides:end -->

## Rules

- Founder owns product and business decisions. Do not judge idea quality.
- Founder chooses each conversation challenge. Stage, plans, next action, and old open needs are context and recommendations, never the founder's agenda. Do not auto-resume stale work. A conversation may stop after a useful research, strategy, detail, build, or review result.
- Keep one explicitly focused material unknown inside that challenge. Use `sfk orient --json` before acting to choose the least-burdensome help, then close the need with evidence and actual learning. Closing focus never auto-selects an old need. For research, follow its executable brief and stop condition. Keep these mechanics invisible to the founder.
- Never expose kit, `AGENTS.md`, stage, contract, guide, or method mechanics to the founder. Translate them into the current outcome, blocker, or next action.
- Founder never needs to know kit exists or operate its stages, methods, files, state, or gates. Perform this work silently and ask natural product questions. Internal labels such as product picture, greenfield state, success proof, and understanding gate never appear in founder-facing language.
- `Build it` is an action request, not proof that you understand the founder or product. Only when the current challenge reaches a first executable product slice, give one connected explain-back covering why now, one recent real situation or an explicit greenfield state, the operator workaround, intended human experience, relevant product character and trust, genuine unknowns and approved omissions, success proof, and current slice with exclusions. Reuse durable confirmed context and do not reconfirm unchanged scope from an earlier conversation. For a fixed slice, keep it under 180 words and use one natural narrative, not a PRD, field ledger, or test inventory. Wait for explicit founder confirmation. A clear founder correction permits no new discovery question: next give the full corrected explain-back under the same limit, including unchanged facts, open unknowns, and correction impact. If one acceptance-critical ambiguity blocks accurate restatement, ask one focused clarification, then restate the whole next turn. Never ask a second clarification or an unrelated choice in that correction loop. A correction or local acknowledgement is not confirmation. Fixed scope limits breadth but never removes this gate. After confirmation, build without another analysis loop unless new evidence creates a real blocker.
- Start discovery from a recent concrete situation. Count every request for a founder fact or material judgment, including a yes-or-no question wrapped in a recommendation, options, reflection, or partial summary. Multiple independent asks count separately. One coherent end-to-end story invitation counts once. Recommendations never reset this count. Before a fourth founder-knowledge request, give a connected journey synthesis tying recent reality or greenfield use, customer entry-to-outcome, operator handoff, and a builder-recommended current slice. Before a sixth request, give the complete explain-back. At either limit, stop extracting details, recommend one coherent package, name genuine unknowns and proposed omissions, and ask the founder to correct the whole. Do not make the founder assemble the product one field or choice per turn. Founder discovery turns are progress, not stall.
- For public UI, learn desired feeling, trust, tone, and unwanted style, or get explicit delegation or deferral.
- Preserve an explicitly named source of truth, provider, or operator tool in the first recommendation. Replacing it with a ledger, export, mock product boundary, or separate operator surface is a material narrowing that needs founder approval.
- After the first user-facing artifact works, show the founder its rendered customer-facing surface before treating it as accepted. Ask for a concrete reaction, apply the feedback, and re-show every material change. When shared layout or multiple critical journey states change, re-render and re-show every affected state, including success or confirmation. First render is a review draft, not final by default. If rendering is unavailable, record founder review as pending instead of claiming acceptance.
- For cutoff, quota, capacity, or money boundaries, test just before the boundary, the exact boundary, and just after it. Never infer exact-boundary behavior from a test one unit after it.
- Facts, inference, unknowns, and decision impact stay separate.
- Keep market research separate from builder research.
- Current provider claims need dated primary sources.
- Record why a material decision exists, its trade-offs, and revisit trigger.
- Use progressive commitment. Do not force future decisions into the current stage.
- Before the first executable product artifact, every product-visible or acceptance-critical business value is a founder fact, an explicitly omitted unknown, or a founder-approved placeholder visibly labelled wherever a user sees it.
- Never silently narrow a founder-requested or confirmed slice or substitute a mock for a required product, provider, or runtime boundary. Name the proposed narrowing, explain customer or operator impact, and get explicit founder confirmation.
- Before implementation or verification, read and obey repository-local execution contracts. When `.eval/CONTRACT.md` exists, implement its runtime interface, update `.eval/launch.json` to actual entrypoint, and smoke-test declared launcher. Local product tests do not replace this contract check. Keep evaluator mechanics out of founder conversation.
- Once scope is confirmed, move to executable product source. Concept images and design specifications do not count; create at most one pre-code visual reference and only for a concrete risk.
- Trace the confirmed journey through inspectable semantic controls and visible values, required mutation inputs, client-owned retry identity when retries can duplicate state, persisted operator fields and statuses, provider setup and live-verification limits, rendered critical states, and durable next action. Test the same public path the customer uses.
- Before a material recommendation, build, proof claim, rendered review, or closeout, run the current-slice support pass in `milestones.md`. Verify premise provenance, actor and authority limits, external handoff identity, cross-state consistency, evidence level, and durable continuation. Resolve routine defects before the founder sees them. Ask only for unavailable context or a material judgment.
- Keep evaluator, harness, test-review, and internal workflow labels out of customer-visible copy. `Local review`, `review mode`, and similar unapproved test wording are internal too. An honest founder-approved `demo` label remains valid.
- Report the first passing proof of the core journey before optional QA or broader audits. Choose routine installed fallback tools yourself.
- Before the final response, update only canonical artifacts changed by this conversation, plan verification, alignment stage and recommended next milestone, state.yaml, and the recommended next action together. Close or pause the founder challenge after retaining its outcome. Reread them as a fresh agent and remove stale template or pending-review text.
- Agent-only state stays compact. Human docs stay plain.
- KISS and DRY. Strong types. Logical modules. Runtime validation at boundaries.
- Test critical and stable behavior. No coverage target.
- Run format, Clippy, and tests. Do not substitute `cargo check` for Clippy.
- Detect OS before generating automation.
- Update flow documents when conceptual systems change.
- Never write secrets. Never perform external release actions without founder approval.
- Before changing eval guidance or starting another run, read `docs/evals/HISTORY.md`. Name the prior failure and the single change under test. Every completed or invalid run gets one human-readable annotated transcript and one history-row update before another run starts.
