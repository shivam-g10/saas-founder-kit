# Product Vision

## Promise

A founder brings Claude or Codex the challenge they want help with today. It may be an idea, ICP, GTM, research question, product story, implementation detail, review, or changed assumption. The agent helps across many conversations while one repository retains the useful truth.

The founder remains the decision owner. The agent is informed support, not an idea judge and not a replacement founder. The agent contributes synthesis and options so the founder does not have to design the workflow or dictate every answer. One conversation may contain many related concerns. One concern may continue across several conversations.

SaaS Founder Kit is an agent-side support layer. The founder talks to Claude or Codex normally. They never need to learn or operate kit stages, methods, gates, state files, records, or commands. The agent uses those mechanics silently to provide better continuity and support.

## First user

- Technical solo founder
- New SaaS
- Bootstrap constraints
- Uses Claude or Codex
- Wants broad SaaS support instead of one fixed stack
- Values durable context, clear code, evidence, and low brain load

Nontechnical founders remain possible. Their agent must do more research and explain provider trade-offs plainly.

## Core problem

Code generation is only one part of SaaS delivery. Current agents compress discovery, research, GTM, product definition, implementation, and review into one chat. That makes founders provide decisions they have not made yet and rewards fast specification gathering instead of useful support. Across real work, founder intent, evidence, product character, provider limits, decisions, proof, and operations evolve over days or weeks. Later agents need durable artifacts, not the original transcript.

## Product boundary

SaaS Founder Kit does:

- let the founder choose every conversation challenge
- let the founder add, correct, branch, park, resume, or supersede concerns inside that conversation
- treat product stage and next action as context and recommendation, never the founder's agenda
- support small, big-picture, research, decision, build, and review conversations without forcing one lifecycle through each chat
- preserve useful outputs in canonical alignment, research, decision, plan, code, test, render, inquiry, and routing artifacts
- let preferences and decisions remain unknown until evidence, examples, or the current commitment makes them relevant
- guide the AI agent without making the founder operate or learn the kit
- treat the opening idea as a hypothesis to develop with the founder
- understand why now and one recent real situation, or confirm that the product is greenfield
- synthesize the intended experience, product character, success proof, and current slice
- bound cumulative founder questions: connect the whole journey before a fourth request and give the complete recommended package before a sixth
- get explicit founder confirmation of one short connected product story before user-facing implementation; for a fixed slice the explain-back stays under 180 words, and a clear material correction permits at most one blocking clarification before one short full corrected explain-back and confirmation
- preserve founder-named sources of truth, providers, and operator tools in the first recommendation unless the founder approves a replacement
- inspect and obey repository-local runtime and interface contracts without pushing technical workflow onto founder
- trace confirmed intent through semantic public controls, required mutation inputs, retry identity, operator record statuses, provider setup, rendered states, and durable closeout
- ask the founder to review every affected critical rendered state and use that feedback in the next iteration
- preserve founder-approved context and decisions
- make narrow ICP and domain knowledge explicit
- structure internal problem solving
- hold one material unknown at a time and choose the least-burdensome help: ask, research, recommend, experiment, build, review, or wait
- turn market and builder research into a decision-linked brief with source policy, comparison branches, a stop condition, and bounded evidence work
- link research and product evidence back to the need it resolves, then retain what changed versus expectation
- find missing claims and risks before they become expensive
- challenge its own recommendations and proofs for premise provenance, actor authority, external handoff identity, cross-state consistency, evidence level, and stale continuation before the founder must expose the defect
- research current implementation choices
- expose trade-offs and manual founder work
- create stage-specific milestones
- enforce a small engineering quality floor
- retain evidence for a fresh agent

SaaS Founder Kit does not:

- prescribe what the founder must discuss next
- make every conversation produce code, a full product picture, a stage transition, or a formal closing statement
- require visual preferences during unrelated ICP, GTM, research, or product-story work
- expose internal stages, methods, gates, files, or validation mechanics as founder workflow
- make the founder manage the agent's process
- assume the first prompt is the best product definition
- turn product discovery into a founder-only questionnaire
- treat the first rendered website or interface as final
- spend the delivery window on concept images or design specifications before executable product work
- require a complete brand system before a narrow proof
- decide whether an idea is good or bad
- replace customer evidence with generic market opinion
- decide pricing, provider, or business economics for the founder
- force every future decision during ideation
- become another hosted prompt-to-app builder
- promise one universal architecture
- expose evaluator, harness, test-review, or internal workflow wording in customer-visible product copy

## Founder-led working loop

```mermaid
flowchart TD
    A["Founder starts or resumes what matters"] --> B["Agent reads relevant durable artifacts"]
    B --> C["Work one or more related concerns"]
    C --> D["Ask, research, recommend, experiment, build, review, or wait"]
    D --> E["Founder may add, correct, branch, or redirect"]
    E --> C
    D --> F["Resolve, park, block, or supersede each concern"]
    F --> G["Update canonical artifacts and decision history"]
    G --> H["Founder pauses or returns later with shorthand"]
    H --> B
```

Product maturity still moves from idea through discovery, proof, MVP, release, and operation. Conversations do not have to follow that order. A founder may spend several conversations refining one concern, carry several related concerns through one deep conversation, jump from detail to strategy, or return after new evidence.

## Success

North-star outcome: an external founder reaches a deployed, maintainable SaaS over many founder-led conversations while each fresh supported agent resumes from repository truth without the earlier transcripts.

The founder should recognize the intended product in the first visible proof, then be able to correct brand, website, copy, and interaction choices from a rendered artifact without reconstructing the product for the agent.

First proof:

- one real hackathon SaaS
- working critical user journey
- at least one current provider decision
- deployed demo
- cost and quality report
- fresh Claude or Codex handoff

## Distribution

Rust CLI is the deterministic core. Claude and Codex skills or plugins become thin platform adapters after dogfood proves the workflow. The GitHub repository is the durable source, portfolio artifact, and first adoption surface.
