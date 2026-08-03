# Product Workflow

The founder chooses what each conversation is for. The agent may recommend a continuation, but product stage, next action, open needs, and previous plans never become the founder's agenda. Work can move between big picture, detail, research, GTM, product story, decisions, implementation, review, and operations over many conversations.

## Product maturity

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

Stage describes current product maturity. It does not prescribe the current conversation or prevent returning to earlier questions.

## Conversation loop

1. Listen for the challenge the founder chose. If it is unclear, ask what they want help with now. Do not invent a challenge or resume stale work.
2. Record the active challenge silently. Read only the canonical artifacts relevant to it.
3. Focus or create one need that can change useful progress on this challenge. Run orientation and choose the least-burdensome help: ask, research, recommend, experiment, build, review, or wait.
4. Produce a useful result for this challenge. That may be a clearer problem, source-backed brief, recommendation, decision, plan, executable proof, rendered reaction, changed artifact, or honest blocker.
5. Update only canonical truth changed by the conversation. Close or pause the challenge after its result is retained.
6. Record one recommended continuation for the next agent. The founder may choose something else next time.

The conversation does not need to complete discovery, research, decision, build, review, and handoff. Unknowns can remain unknown. Multiple conversations may refine the same evidence or decision.

Before a material recommendation, build, proof claim, rendered review, or closeout, the agent runs one compact support pass on the current slice. It traces each premise to fact, artifact, source, or explicit inference; checks the real actor's authority; follows external target identity and manual handoff; compares controls, stored state, status, and copy; limits claims to the retained evidence level; and rereads continuation as a fresh builder. It resolves routine defects itself. Only unavailable founder context or material judgment becomes a founder question.

## Research challenge

Research only facts that can change the founder's challenge. Market and builder research stay separate. Use the emitted brief's source policy, comparison branches, decision impact, stop condition, and first safe action. A GTM or ICP conversation may end with a research artifact and product implications. It does not need to produce MVP scope or code.

## Decision challenge

Present plain evidence, options, recommendation, trade-offs, and revisit trigger only for a material choice. The founder decides expensive-to-reverse product and business choices. The agent owns routine reversible implementation choices. Preliminary future choices do not block current work.

## Build challenge

`Build it` is an action request, not proof of understanding. Before the first executable artifact for the confirmed slice:

1. Use durable prior evidence. Ask only for acceptance-critical founder knowledge still missing.
2. Connect why now, one recent real situation or explicit greenfield state, the operator workaround, intended human experience, success proof, current slice, exclusions, genuine unknowns, and approved omissions.
3. Include product character and trust when the slice has public UI. The founder may state a preference, delegate it, defer it, or form it after examples. Do not demand a colour scheme or complete brand system.
4. Count requests for founder facts and material judgments. Before a fourth request, give a connected journey synthesis. Before a sixth, give the complete recommended slice. Do not make the founder assemble it field by field.
5. Give one connected explain-back under 180 words for a fixed slice and wait for explicit confirmation. Do not re-confirm unchanged scope from an earlier conversation.
6. After a material correction, ask no new discovery question unless one acceptance-critical ambiguity blocks accurate restatement. Then ask one clarification at most and give the full corrected explain-back next.
7. Preserve founder-named sources of truth, providers, and operator tools. Any mock, substitute, narrowing, or omitted boundary requires explicit founder approval.
8. Gate every product-visible or acceptance-critical business value as a founder fact, explicit omission, or visibly labelled founder-approved placeholder.
9. Read repository-local runtime, interface, test, and hosting contracts before implementation. When `.eval/CONTRACT.md` exists, align `.eval/launch.json` and smoke-test the declared launcher.
10. Build the smallest executable proof. Plans, requirements, research, decisions, journals, scaffolds, concept images, and design specifications do not count as product artifacts.
11. Trace the confirmed journey through semantic controls and visible values, required mutation inputs, retry identity, persisted operator statuses, provider setup, live-verification limits, rendered states, and durable next action.
12. Report the first passing proof before optional QA. For cutoff, quota, capacity, and money boundaries, test just before, exactly at, and just after the boundary.

## Review challenge

After a user-facing artifact works, show the rendered customer-facing surface. Ask for one concrete reaction. Apply feedback, then re-render and re-show every affected critical state. First render is a conversation object, not final acceptance. When rendering is unavailable, retain review as pending.

## Progressive detail

Near commitments get exact tasks and verification. Future work remains milestones, questions, and preliminary directions. New evidence can move the product backward or sideways. Update the relevant artifact without pretending earlier uncertainty never existed.

## Handoff bar

A fresh supported agent can identify from the repository:

- founder intent and narrow ICP where known
- current product stage and recommended continuation
- any active founder challenge and focused need
- committed and preliminary decisions
- relevant current research
- known risks, unknowns, and verification state
- manual founder actions

The agent does not need earlier transcripts. It also does not treat the recommendation as the founder's next agenda.
