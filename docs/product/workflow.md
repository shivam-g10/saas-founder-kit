# Product Workflow

The founder sees plain questions and decisions. The agent uses only the problem-solving method needed by the current blocker, follows the kit-owned phase guides in `.saas-founder-kit/guides/`, and calls `sfk` for deterministic state, decision, and research operations. Methods are triggers, not a checklist.

## Stages

```mermaid
flowchart LR
    I["Idea"] --> D["Discovery"]
    D --> P["Proof of concept"]
    P --> M["MVP"]
    M --> R["Release"]
    R --> O["Operate and evolve"]
    P --> D
    M --> D
    O --> D
```

Each stage can contain smaller milestones. A PoC is not one undivided task.

## Stage loop

1. Treat the founder's request to build as an action request, not proof of understanding.
2. Confirm why this matters now, one recent real situation or an explicit greenfield state, operator workaround, intended human experience, desired product character and trust, genuine unknowns and approved omissions, success proof, and current slice with exclusions. Skip facts already supplied. Fixed scope limits breadth but never removes this gate.
3. Count every request for a founder fact or material judgment. Recommendations, options, reflections, partial summaries, and multiple asks do not reset or hide the cumulative count. One coherent end-to-end story invitation counts once. Before a fourth founder-knowledge request, give a connected journey synthesis tying recent reality or greenfield use, customer entry-to-outcome, operator handoff, and a builder-recommended current slice. Before a sixth request, stop extracting details and give the complete explain-back. At either limit, recommend one coherent package, preserve founder-named sources of truth and operator tools, name genuine unknowns and proposed omissions, and ask the founder to correct it rather than making them assemble it field by field.
4. Give one connected explain-back and wait for explicit founder confirmation. For a fixed slice, keep it under 180 words and write a natural product narrative, not a PRD, field ledger, or test inventory. A clear founder correction permits no new discovery question: next give one full corrected explain-back under the same limit with unchanged facts, open unknowns, and correction impact. If one acceptance-critical ambiguity blocks accurate restatement, ask one focused clarification, then restate the whole next turn. Never ask a second clarification or an unrelated choice in that correction loop. A correction or local acknowledgement is not confirmation.
5. Write the smallest current-package plan that prevents rework.
6. Before implementation, inspect and obey repository-local execution contracts. When `.eval/CONTRACT.md` exists, implement its runtime interface, align `.eval/launch.json` with the actual entrypoint, and smoke-test the declared launcher without exposing evaluator mechanics to founder. Local product tests do not replace this contract check.
7. Before the first executable product artifact, gate every product-visible or acceptance-critical business value as a founder fact, an explicitly omitted unknown, or a founder-approved placeholder visibly labelled wherever a user sees it. Never silently narrow a founder-requested or confirmed slice or replace a required product, provider, or runtime boundary with a mock; name the proposed narrowing, explain its customer or operator impact, and get explicit founder confirmation.
8. When no founder fact, material choice, or repository-local contract blocks it, create the first executable product artifact. Concept images and design specifications do not count. Use at most one pre-code visual reference, only for a concrete risk.
9. Research only a fact that can change the current package; keep new notes unverified until their evidence is complete.
10. Present plain options, evidence, recommendation, and trade-offs only for a material choice.
11. Founder confirms expensive-to-reverse choices. The agent owns routine reversible choices.
12. Execute the current package. Report the first passing proof of its core journey before optional QA or broader audits; choose routine installed fallback tools yourself.
13. After the first user-facing artifact works, show the founder the rendered customer-facing surface before treating it as accepted. Ask for a concrete reaction, apply the feedback, and re-show every material change. When shared layout or multiple critical journey states change, re-render and re-show every affected state, including success or confirmation. The first render is not final by default; unavailable review remains pending.
14. Finish proportional verification, including repository-local launch-contract verification. Trace inspectable semantic controls and visible values, required mutation inputs, retry identity, persisted operator statuses, provider setup and live-verification limits, and every rendered critical state through the same public journey. Keep internal evaluator, `local review`, review-mode, or test wording out of customer copy.
15. Report predicted versus actual behavior and unresolved limits.
16. Update plan verification, alignment stage and next milestone, canonical state, decisions, research, and the one next action together before the final response. Clear stale pending-review text only after explicit founder acceptance of the latest rendered version.

## Progressive detail

Near work gets exact tasks and verification. Future work remains milestones, open questions, and preliminary directions. A fixed small slice starts with one or two bullets per plan section, but still passes the founder-understanding gate. Plans, requirements, research, decisions, journals, and package scaffolds do not count as the first executable product artifact. Founder discovery turns that produce specific knowledge and the final required explain-back confirmation turn are progress, not stalled analysis. When new evidence changes the route, update the plan without pretending the earlier uncertainty never existed.

## Founder interruption rule

Ask the founder only when their knowledge, authority, credential, legal action, external account action, or material trade-off is required. Internal decomposition and routine technical choices stay with the agent and are recorded compactly.

## Handoff bar

A fresh supported agent can identify:

- founder intent and narrow ICP
- current stage and next action
- committed and preliminary decisions
- relevant current research
- known risks and unknowns
- verification state
- manual founder actions

It must not require the original chat transcript.
