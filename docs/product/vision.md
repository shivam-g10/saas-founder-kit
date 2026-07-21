# Product Vision

## Promise

A founder tells Claude or Codex a SaaS idea. The agent helps narrow the product, research unknowns, make staged decisions, build, evaluate, deploy, and maintain it in one repository.

The founder remains the decision owner. The agent is informed support, not an idea judge and not a replacement founder.

## First user

- Technical solo founder
- New SaaS
- Bootstrap constraints
- Uses Claude or Codex
- Wants broad SaaS support instead of one fixed stack
- Values durable context, clear code, evidence, and low brain load

Nontechnical founders remain possible. Their agent must do more research and explain provider trade-offs plainly.

## Core problem

Code generation is only one part of SaaS delivery. Founder intent, domain knowledge, provider limits, business decisions, manual portal work, architecture, evals, deployment, and operations become fragmented across chats. Later agents repeat research or act on stale assumptions.

## Product boundary

SaaS Founder Kit does:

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

- decide whether an idea is good or bad
- replace customer evidence with generic market opinion
- decide pricing, provider, or business economics for the founder
- force every future decision during ideation
- become another hosted prompt-to-app builder
- promise one universal architecture

## Guided autopilot

```mermaid
flowchart TD
    A["Founder shares idea"] --> B["Capture domain knowledge and narrow ICP"]
    B --> C["Research market and missing claims"]
    C --> D["Define current proof or milestone"]
    D --> E["Research decisions needed now"]
    E --> F["Show plain options and trade-offs"]
    F --> G["Founder confirms material choice"]
    G --> H["Build and verify"]
    H --> I["Deploy or learn"]
    I --> J["Update durable repo truth"]
    J --> D
```

## Success

North-star outcome: an external founder reaches a deployed, maintainable SaaS while a fresh supported agent resumes from repository truth without the original transcript.

First proof:

- one real hackathon SaaS
- working critical user journey
- at least one current provider decision
- deployed demo
- cost and quality report
- fresh Claude or Codex handoff

## Distribution

Rust CLI is the deterministic core. Claude and Codex skills or plugins become thin platform adapters after dogfood proves the workflow. The GitHub repository is the durable source, portfolio artifact, and first adoption surface.
