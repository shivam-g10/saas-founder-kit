# Guide: Understanding what the founder wants to create

Kit-owned. Applies at idea and discovery stages, and whenever key founder context is missing.

MUST: run `sfk methods` once per session for the method map. Before applying a method below, load it with `sfk methods <key>`.

MUST NOT: write a plan file, choose a stack, or scope a build before the understanding checks at the bottom of this guide pass. Naming one user and one painful moment is the start of understanding, not the end of it.

## The no-guessing rule

If the founder could answer a question in one message, ask it. Never write it down as an assumption and proceed. An assumption is for things nobody present knows — not for things you did not ask. Batch small questions if you must, but ask.

The founder is your primary source. They usually have years of watching this problem happen. Exhaust their knowledge before external research: it is faster, more specific, and more current than anything you will find.

## What to understand before planning

1. **How the work happens today** — apply `current-state`. One recent real instance, walked end to end, in their vocabulary, including what goes wrong and the situational constraints (device, place, timing, connectivity, who is watching).
2. **What they want to create** — not the feature list. What does it look like when it works? Walk through the intended experience the same way: who opens it, when, what they see, what they do, how it ends. The founder asked for features; you need the picture behind them (`problem-first`).
3. **What they already know that you do not** — the obvious-to-them facts: domain rules, norms, jargon, the edge cases they have personally seen, the reasons things are done the odd way they are done. This is the most valuable and most easily skipped material in the entire workflow.
4. **Who else is involved** — other people who touch this, even briefly, and what they need.
5. **What must be true to be worth it** — how the founder will know this worked, in their terms.
6. **Operational context** — country, entity, budget, time, skills, providers, constraints.

Ask one concrete question at a time. Let the founder answer freely. Do not rate the idea; customer evidence can outweigh weak general market signals. Do not build personality, cultural, or communication profiles.

## Where answers go

- Founder intent, the intended product picture, narrow ICP, how the work happens today, vocabulary, and evidence: `docs/product/alignment.md`
- Operational constraints (anonymized allowed): Team Requirements in `docs/product/requirements.md`, each with a stable R-ID and its evidence (apply `traceability`)
- A named future concern with no current commitment: `sfk decision new --title <t> --status open`

Domain knowledge you gathered but cannot yet place is still worth writing into alignment's evidence sections. A fresh agent inherits it; your memory of the conversation does not survive.

## Founder-facing voice

Method names never reach the founder (`sfk methods explain-back` is the contract). No framework vocabulary in questions or summaries.

## Done when — check against the artifact, not memory

- You can describe how the work happens today, end to end, from `alignment.md` alone — including at least one thing that goes wrong and the situational constraints.
- You can describe the intended product as an experience, not a feature list.
- The founder's own vocabulary appears in the document.
- `alignment.md` names one specific user, situation, and painful outcome, with founder knowledge, customer evidence, external facts, and assumptions in separate sections.
- No assumption remains that the founder could have answered.
- You explained your understanding back to the founder in plain language and they confirmed it (`sfk methods explain-back`). Their correction is the point of this step; expect one.
- Every requirement in `requirements.md` has an R-ID and names its evidence.
