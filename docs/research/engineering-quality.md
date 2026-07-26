---
slug: engineering-quality
title: Engineering Quality Defaults
lane: builder
purpose: Evidence behind code-quality defaults
verified: 2026-07-21
expires_days: 30
---
# Engineering Quality Defaults

## Facts

- TypeScript's `strict` option enables stronger type checking. Source: [TypeScript strict](https://www.typescriptlang.org/tsconfig/strict.html) (checked 2026-07-21).
- OpenAPI defines a language-neutral interface description for HTTP APIs. Source: [OpenAPI specification](https://spec.openapis.org/oas/latest.html).
- Protocol Buffers support schema-defined data and generated code across languages. Source: [Protocol Buffers overview](https://protobuf.dev/overview/).
- React documents Context for passing data deeply without manual prop passing at each level and warns against overuse. Source: [React passing data with context](https://react.dev/learn/passing-data-deeply-with-context).
- Pinia documents stores for shared Vue state. Source: [Pinia introduction](https://pinia.vuejs.org/introduction.html).
- Google describes the test pyramid as many small tests, fewer integration tests, and fewer end-to-end tests. Source: [Google Testing Blog](https://testing.googleblog.com/2015/04/just-say-no-to-more-end-to-end-tests.html).
- Rust Clippy is the official collection of lints for common mistakes and idiomatic improvement. Source: [Rust Clippy](https://doc.rust-lang.org/clippy/).
- Docker Compose defines multi-container applications in a YAML file. Source: [Docker Compose](https://docs.docker.com/compose/).
- The C4 model provides hierarchical diagrams for software architecture. Source: [C4 model](https://c4model.com/).
- Go's comment guidance emphasizes explaining what code provides and clarifying non-obvious behavior. Source: [Go doc comments](https://go.dev/doc/comment).

## Inference

- KISS and DRY are review lenses, not abstraction quotas.
- Strong compile-time types do not replace validation at network, file, queue, or user-input boundaries.
- Split files by responsibility. Do not split merely to reduce line count.
- Centralize stable domain semantics. Use schemas and generated clients across language boundaries.
- Frontend state belongs near its consumers; use shared stores for genuinely shared state.
- Test risk and stable contracts. Keep a small number of end-to-end tests for critical journeys.
- Use flow diagrams for conceptual systems with multiple components or state changes.
- Comments explain non-obvious reason, constraint, or documentation link. They do not narrate syntax.
- Create `dev_infra/compose.yaml` only when local service dependencies exist.
- Detect OS and installed tools before generating scripts.
- For Rust, formatting, Clippy with warnings denied, then tests form the default gate.

## Trade-offs

- Strong schemas add maintenance but reduce language drift.
- Shared global stores reduce prop chains but can hide ownership.
- Too many diagrams and comments become stale; document conceptual truth only.
- Risk-based testing lowers volume but requires explicit critical-flow review.

## Unknowns

- The exact quality gates, shared-state boundary, and local service needs stay unknown until a product's risks and stack are chosen.

## Decision impact

The generated project must explain how its quality choices serve its actual risks. SaaS Founder Kit must not create large boilerplate test, state, diagram, or service structures without a current requirement.
