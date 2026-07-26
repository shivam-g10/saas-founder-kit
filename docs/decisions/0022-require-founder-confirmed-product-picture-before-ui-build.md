---
id: "0022"
title: Require founder-confirmed product picture before UI build
status: preliminary
date: 2026-07-23
---
# 0022: Require founder-confirmed product picture before UI build

## Context

Fact: human review of the r8 synthetic transcript found that the builder was eager to build before understanding the founder, the back-and-forth lacked product depth, the founder simulator sounded like an uninvested AI system, and brand and website direction received no meaningful discussion. The opening founder message was effectively treated as the best product definition.

Inference: decision 0018's understanding checks and decision 0021's business-value gate prevent some guessing, but they do not yet require a shared picture of the experience or make the agent contribute product thinking. A fact-complete interview can still feel like form filling and produce a technically correct product the founder does not recognize.

Unknown: how many turns a realistic founder needs, which product-character questions matter outside user-facing work, and how much this gate improves the rendered result. Synthetic r8 feedback does not prove real-founder behavior.

Fact: r9 improved recent-example dialogue, recommendations, founder investment, brand discussion, and rendered review, but builder asked 11 questions before synthesis. Direct checker classified seven consecutive questions as context-free. Builder's synthesis was materially incomplete; after founder correction, builder acknowledged only the local payment detail and started without a full corrected explain-back or explicit confirmation.

Inference: v13's instruction to reflect and ask one grounded follow-up became a question-after-every-answer loop. Its rule that a correction plus recorded correction counted as confirmation allowed unresolved omissions to survive into implementation.

## Decision

Treat the founder's first message as a starting hypothesis. Before UI build, understand the smallest current product picture:

- why now
- one recent real situation and current workaround, or an explicit greenfield state
- intended experience and outcome
- product character, including brand and website direction when relevant
- success proof
- current slice

The agent does not only extract answers. It keeps founder facts, agent inference, and unknowns distinct; reflects a concise synthesis; and offers concrete options or examples where they help. The founder confirms or corrects the product picture before user-facing implementation begins.

Do not ask a third consecutive founder-knowledge question before giving a connected provisional synthesis or substantive recommendation. A one-line reflection followed by another question still counts.

Confirmation is explicit. If founder corrects or materially adds anything, agent restates full corrected picture, including unchanged facts and open unknowns, then waits for explicit confirmation of whole. A correction or local acknowledgement does not close this step.

Agent never silently narrows a confirmed slice or substitutes a mock for a required product, provider, or runtime boundary. It names proposed omission, explains customer or operator impact, and gets founder confirmation.

This is an internal agent gate. The founder is never told to learn or operate a product-picture gate, stage, method, state file, or any other SaaS Founder Kit concept. They experience ordinary product conversation: the agent asks naturally, contributes useful thinking, reflects what it understood, and acts on the answer. The agent maintains kit records and validation silently.

Depth stays proportional. A fixed, exact scope needs a short recap and confirmation, not reopened discovery. A vague or greenfield product needs enough conversation to make the intended experience concrete.

After the first user-facing artifact, the agent asks the founder to review rendered surfaces. Brand, website, copy, hierarchy, and interaction feedback are incorporated before the artifact is treated as accepted. The first render is expected to create useful correction, not to be final by default.

## Why

Founder support means helping form the product, not converting the first prompt into code. Synthesis and examples make the agent an active collaborator. Confirmation protects founder authority. Rendered review lets the founder react to something concrete and catches product-character gaps that acceptance checks cannot.

## Trade-offs

- UI implementation starts later.
- Poorly applied guidance can become a long brand workshop or repeat settled choices.
- A hard question-streak limit can force an early provisional synthesis that is incomplete. This is intentional: founder corrects a connected draft more easily than assembling product through serial fields.
- Full corrected confirmation adds one turn after material correction.
- Synthetic founders can imitate conversation quality without genuine domain investment.
- Proportional depth, one topic at a time, agent synthesis, and a concise confirmation gate limit delay.

## Revisit trigger

Revisit after bakery r10 and one later realistic-founder rotation, or sooner if bounded questioning creates repeated incomplete summaries or fixed-scope work stalls. Real founder review overrides synthetic evidence.
