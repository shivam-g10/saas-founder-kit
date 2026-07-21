# 0007: Claude and Codex Adapters After Dogfood

- Date: 2026-07-21
- Status: Preliminary

## Context

The founder wants Claude and Codex support, marketplace discovery, and a CLI distribution path. Exact platform packaging can change and the workflow is not proven.

## Decision

Keep the Rust CLI and repository contract platform-neutral. After dogfood, build thin Claude and Codex skills or plugins that teach guided conversation and invoke deterministic CLI functions. Recheck official distribution requirements before packaging or submission.

## Why

One core reduces drift. Deferring adapters prevents unstable workflow assumptions from hardening into multiple packages.

## Trade-offs

- Initial experience requires direct CLI use or copied repository guidance.
- Platform-specific features may need adapter divergence.
- Marketplace review and discovery are outside project control.

## Revisit trigger

Dogfood proves a platform skill is required to test the core workflow, or official packaging no longer supports this shape.
