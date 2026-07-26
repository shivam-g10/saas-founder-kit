---
slug: provider-decision-research
title: Provider Decision Research
lane: builder
purpose: Capability comparison and freshness workflow
verified: 2026-07-21
expires_days: 30
---
# Provider Decision Research

- Fresh until: 2026-08-20
## Question

How should an agent research auth, payments, AI, deployment, and other provider choices without relying on stale memory or forcing decisions too early?

## Decision inputs

- founder country and legal entity
- customer countries
- pricing unit and billing cadence
- expected usage and growth
- budget and margin target
- tax and compliance appetite
- data ownership and portability needs
- operational and self-hosting appetite
- required integrations
- current milestone

## Required comparison

For each relevant capability, compare:

1. Managed provider
2. Self-hosted provider
3. Custom implementation, when credible

Report current features, unavailable requirements, regional limits, pricing basis, setup, manual portal work, failure handling, migration cost, and source freshness. Recommend one. Founder confirms.

## Facts

- Dodo Payments documents credit-based billing and credit grants. The exact grant behavior must be checked against the intended billing cadence before designing annual plans with monthly usage. Source: [Dodo Payments credit-based billing](https://docs.dodopayments.com/features/billing/credit-based-billing) (checked 2026-07-21).
- Paddle describes itself as merchant of record and handles payment, tax, and related responsibilities within its product model. Source: [Paddle merchant of record](https://www.paddle.com/help/start/intro-to-paddle/what-is-paddle).
- Razorpay documents international payments and notes account and method-specific availability. Source: [Razorpay international payments](https://razorpay.com/docs/payments/international-payments/).
- Stripe documents India availability and account restrictions that require current verification for an India entity. Source: [Stripe India support](https://docs.stripe.com/india-accept-international-payments).

These examples do not establish a default winner. Requirements and current account eligibility decide.

## Timing

```mermaid
flowchart TD
    N["Capability becomes relevant"] --> W["Warn about likely founder work"]
    W --> R["Research current options"]
    R --> P["Preliminary recommendation"]
    P --> C{"Current stage needs commitment?"}
    C -- No --> O["Keep open or preliminary"]
    C -- Yes --> F["Founder confirms provider"]
    F --> U["Research exact current setup"]
    U --> B["Create stepwise runbook"]
    B --> V["Founder and agent verify"]
```

## Inference

Fit, operational burden, and recommendations must be derived from current primary provider documentation and confirmed account state.

## Unknowns

Portal availability, negotiated pricing, and account approval remain unknown until confirmed.

## Decision impact

- No timeless provider defaults.
- Early PoCs can use local substitutes when billing or production auth does not prove the core value.
- Runbooks are written after provider confirmation, not during early ideation.
- Broken integration or provider change triggers immediate refresh.
