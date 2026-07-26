# Product Vision

## Promise

A founder tells Claude or Codex a SaaS idea. That first message is a starting hypothesis, not a final specification. The agent helps the founder form a shared product picture, research unknowns, make staged decisions, build, evaluate, deploy, and maintain it in one repository.

The founder remains the decision owner. The agent is informed support, not an idea judge and not a replacement founder. The agent contributes synthesis and options so the founder does not have to design the workflow or dictate every answer.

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

Code generation is only one part of SaaS delivery. Agents can turn an opening prompt into code before understanding why the product matters, how it should feel, or what proof the founder wants. Founder intent, domain knowledge, product character, provider limits, business decisions, manual portal work, architecture, evals, deployment, and operations then become fragmented across chats. Later agents repeat research or act on stale assumptions.

## Product boundary

SaaS Founder Kit does:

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
- find missing claims and risks before they become expensive
- research current implementation choices
- expose trade-offs and manual founder work
- create stage-specific milestones
- enforce a small engineering quality floor
- retain evidence for a fresh agent

SaaS Founder Kit does not:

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

## Guided autopilot

```mermaid
flowchart TD
    A["Founder shares starting hypothesis"] --> B["Understand why now and current situation"]
    B --> C["Synthesize experience, character, proof, and current slice"]
    C --> D["Founder reviews complete product picture"]
    D -->|"Correction"| C
    D -->|"Explicit confirmation"| E["Research market and missing claims"]
    E --> F["Show plain options and trade-offs"]
    F --> G["Founder confirms material choice"]
    G --> H["Build and verify first visible proof"]
    H --> I["Founder reviews rendered experience"]
    I --> J["Deploy, learn, or revise"]
    J --> K["Update durable repo truth"]
    K --> C
```

## Success

North-star outcome: an external founder reaches a deployed, maintainable SaaS while a fresh supported agent resumes from repository truth without the original transcript.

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
