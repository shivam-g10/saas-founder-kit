# Guide: Decision handling

Kit-owned. Applies whenever a choice materially affects product, architecture, money, or founder obligations.

MUST: the first question at every new decision point is whether it is cheap or expensive to reverse. Run `sfk methods door-type` only when that answer is unclear. It sets everything downstream:

- Two-way door (cheap to reverse): decide now with ~70% information, record as `preliminary`, move on. No matrix, no ceremony.
- One-way door (expensive to reverse): full rigor — current research note, then `sfk methods weighted-matrix`, then `sfk methods steelman`, then `sfk methods premortem` — and the founder decides.

## Statuses

- `open`: known question, no commitment
- `preliminary`: useful planning direction, cheap to change — the agent may set this
- `committed`: current work depends on it and the founder confirmed — only after explicit founder confirmation in conversation
- `superseded`: replaced by a later decision

## Rules

- A founder-stated constraint is a confirmed fact, not an invitation to reopen options. Record it when material, but do not run option analysis or delay the first reversible artifact.
- Preliminary two-way decisions and their prose do not block the first artifact unless the artifact depends on them.
- Routine reversible implementation choices need no decision record. Before the first executable artifact, create a decision record only for an unresolved material blocker.
- Present evidence, options, a recommendation, the steelman's counter-case, and manual obligations before asking the founder to commit.
- Write the prose with `sfk methods decision-record` rigor: context a stranger could reconstruct, trade-offs that satisfy the losing side, an observable revisit trigger.
- Link supporting research notes with `--research <slug>`.
- Never rewrite a committed decision. Create a replacement and supersede the old one.

## CLI

- Create: `sfk decision new --title <t> [--status preliminary] [--research <slug>]...`
- Founder confirmed in conversation: `sfk decision set <id> committed`
- Replace: `sfk decision new --title <new>` then `sfk decision set <old-id> superseded --replaced-by <new-id>`

## Founder-facing voice

The founder hears door language, not framework language: "easy to reverse, let's just pick" or "expensive to undo, so it deserves your call." Never "I ran a premortem."

## Done when — check against the artifact

- Every decision touched this session states its door type in the record.
- Every `committed` status maps to an explicit founder confirmation in this conversation.
- `sfk validate .` passes: links resolve, no stale research under committed decisions.
