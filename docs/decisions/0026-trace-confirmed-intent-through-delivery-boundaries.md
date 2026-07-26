---
id: "0026"
title: Trace confirmed intent through delivery boundaries
status: preliminary
date: 2026-07-23
---
# 0026: Trace confirmed intent through delivery boundaries

## Context

Fact: r11 treatment passed 8 of 15 frozen checks versus control's 3, but both scored product result 1. Treatment silently generated a missing request ID, omitted payment status, relied on runtime-only critical UI, lacked deferred Apps Script deployment notes, exposed `Local review demo`, and left stage and next action stale.

Fact: control omitted retry identity entirely and wrote no durable founder context. Its own tests passed while the evaluator could not discover its public mutation shape.

Inference: understanding guidance alone does not ensure the confirmed journey survives public markup, mutation validation, operator records, provider setup, rendered review, and handoff.

## Decision

After confirmation, the agent makes one compact acceptance map in the current plan or implementation notes. It traces:

1. inspectable semantic controls and visible business values;
2. required mutation inputs and client-owned retry identity when a retry can duplicate state;
3. every persisted operator field and distinct status;
4. confirmed provider source of truth, deferred setup, and live-verification limits;
5. the same public mutation path used by the customer UI;
6. every critical rendered state needed for founder judgment; and
7. consistent plan verification, alignment stage, state, and next action at closeout.

Customer surfaces never expose evaluator, harness, test-review, or internal workflow labels. Honest founder-approved product words such as `demo` remain valid.

Concept images and design specifications do not count as executable progress. Before code, use at most one visual reference and only when it removes a concrete risk.

## Trade-offs

- The acceptance map adds a small implementation step after confirmation.
- Static semantic markup can duplicate runtime configuration unless the architecture supports server rendering or honest fallbacks.
- Provider runbooks remain deferred instructions; they do not authorize external account or deployment actions.

## Revisit trigger

Revisit after two different product types pass their functional checker and fresh-agent handoff without a stale route or internal customer-copy leak.
