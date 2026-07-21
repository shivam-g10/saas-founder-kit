# Pull Request Guidelines

## Required shape

1. State one observable outcome.
2. Link the requirement, dogfood evidence, issue, or decision.
3. Keep code split by responsibility.
4. Centralize stable shared logic. Do not centralize unrelated behavior.
5. Explain non-obvious micro-decisions in the smallest durable place.
6. Link comments to an architecture or decision document only when the relationship is not discoverable from code.
7. Prove critical behavior. Do not add tests only to increase a count.
8. Report quality, latency, and cost changes when the work affects AI or infrastructure.

## Review order

1. Intent fidelity
2. Correctness and failure handling
3. Simplicity
4. Types and boundary validation
5. Test value
6. Performance and cost
7. Documentation and handoff

## Merge gate

Format, Clippy, tests, relevant manual checks, and current docs must pass. An agent can prepare and review evidence. A founder confirms material product or business choices.
