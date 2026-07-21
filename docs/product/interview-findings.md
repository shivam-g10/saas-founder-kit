# Founder Interview Findings

Date: 2026-07-21

This records what the founder meant, the chosen direction, and why. It is product input, not a personality profile.

## User and job

| Finding | Chosen direction | Why |
| --- | --- | --- |
| First user | Technical solo founder | Founder can judge code and dogfood quickly. Reduces first-release explanation burden. |
| Product scope | New SaaS, broad category support | Auth and common flows repeat, while differentiating product logic varies by idea. |
| Agent role | Guided autopilot | Founder needs support and continuity, not a system that silently makes business decisions. |
| First agents | Claude and Codex | Founder uses both. Both support reusable repository guidance. |
| First proof | Real hackathon SaaS | Real deadline exposes workflow cost and failure modes better than a staged demo. |

## Founder authority

- The system must not decide whether an idea is good or bad.
- Objective research supports founder judgment.
- Existing customer evidence can make an idea rational even when general market signals look weak.
- The agent must not merely obey. It should reveal evidence, risks, unknowns, and trade-offs.
- Pricing, billing economics, provider choice, and go or stop calls remain founder decisions.

Why: product judgment depends on context the tool may not have. The useful role is better evidence and execution.

## Capturing founder knowledge

- Ask about facts the founder may consider obvious.
- Explain that obvious statements are often valuable domain knowledge for future agents.
- Ask one concrete question at a time.
- Save only explicit operational context: country, entity, budget, time, skills, providers, goals, and constraints.
- Allow anonymized wording under Team Requirements.
- Do not create hidden cultural, personality, or communication profiles.
- Let Claude or Codex use their own available conversation history for communication familiarity.

Why: micro-decisions improve with context, but private interpretation of personality creates discomfort and weak evidence.

## Decision timing

The founder naturally thinks ahead while discussing current choices. The system must capture future concerns without forcing them into immediate commitment.

Example:

- Early thought: AI product likely needs credits.
- Current milestone: prove the AI value with seeded local credits and no billing.
- Later decision: paid beta requires billing model, tax, refunds, geography, and provider research.

Chosen states:

- `open`: known question, no current commitment
- `preliminary`: useful planning direction, easy to change
- `committed`: current stage depends on it and founder confirmed
- `superseded`: replaced by later evidence or decision

Why: this matches progressive commitment and avoids a giant upfront questionnaire.

## Research

Two separate lanes are required:

1. Market research for founder and agent: ICP, alternatives, demand, positioning, claims, and risks.
2. Builder research for implementation: current provider features, regional availability, costs, setup, limits, and operations.

Builder research rules:

- Probe current project knowledge, then verify it against current primary sources.
- Create the durable note even when facts did not change, because the next agent may differ.
- One canonical current note per capability.
- Default freshness window: 30 days.
- Refresh sooner after requirement change, provider change, pricing change, deprecation, incident, or integration failure.
- Keep only meaningful current changes in the note. Use Git for history.

Why: stale provider assumptions cause architecture and launch failures. Repeated snapshots create context bloat.

## Capability choices

Relevant capabilities can include auth, payments, AI, database, storage, email, notifications, background jobs, deployment, analytics, monitoring, search, admin, support, tax, and compliance.

For each needed capability, compare managed, self-hosted, and custom choices using founder country, entity, user geography, pricing model, usage, budget, ownership needs, and operational appetite. Recommend. Founder chooses.

Manual portal work has two disclosures:

1. Early warning when a likely choice creates founder work, accounts, keys, verification, or legal setup.
2. Current, exact, stepwise runbook after the founder confirms the provider and account context.

Why: the founder needs to see operational cost before committing, but detailed setup becomes stale if written too early.

## Payments example

- Subscription, one-time, credits, billing plans, annual plans, taxes, geography, and refunds are separate requirements.
- An AI PoC can use seeded credits without billing.
- Before paid beta, research providers such as Dodo Payments, Paddle, Razorpay, Stripe, or any better current match.
- Provider gaps can create product work. Annual billing with monthly credit grants may require a scheduled grant when a provider grants credits only on a billing event.
- After choice, produce portal, keys, webhook, products, plans, test, launch, and verification steps.

## Deployment example

Deployment uses the same flow: requirements, current research, options, founder decision, automation, and runbook. Options can include managed frontend platforms, hyperscalers, self-hosted panels, or another fit. The agent may build a repeatable local deployment command. Founder supplies credentials and approves release actions.

## Engineering expectations

- KISS and DRY
- strong types and runtime boundary validation
- formatting and linting required
- logical files split by responsibility
- stable shared domain logic centralized
- frontend composed from small components with explicit state ownership
- no long prop or variable chains when a clear state store fits
- tests for critical and stable behavior, not every line
- minimal end-to-end coverage for critical journeys
- diagrams for conceptual flows, not trivial helpers
- comments explain non-obvious why without repeating code
- root `dev_infra` for Docker Compose dependencies when needed
- detect OS before generating scripts
- Rust uses Clippy, not `cargo check`, as its lint gate
- agent discovery files expose MCP servers and services when present

Why: clarity and maintainability matter more than generated volume.

## Evals

- Derive evals from product requirements and risks.
- Prefer deterministic checks.
- The founder's coding agent builds and reviews the repeatable eval workflow.
- Do not add another LLM only to act as judge.
- Report results, failures, quality, latency, usage, infrastructure cost, cost per successful result, and founder review load.
- Founder decides the acceptable cost-quality trade-off.

Why: evals must help product and billing choices without adding an avoidable model service.

## Deferred

- Marketplace launch details
- Broad provider and language packs
- Hosted service
- Monetization
- Agents beyond Claude and Codex
- Product changes suggested by hypothetical public response before dogfood exists
