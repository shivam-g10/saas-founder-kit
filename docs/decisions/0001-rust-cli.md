---
id: "0001"
title: Rust CLI Is the Deterministic Core
status: committed
date: 2026-07-21
---
# 0001: Rust CLI Is the Deterministic Core

## Context

The product could be only an agent skill, a JavaScript CLI, or a native CLI plus thin skills. The founder chose a Rust CLI after ideation.

## Decision

Build `sfk` in Rust. Keep deterministic state, file creation, environment inspection, and validation in the CLI. Keep conversation and orchestration in later Claude and Codex adapters.

## Why

- One portable native core across agent platforms
- Strong types and explicit failure paths fit durable state management
- Fast startup and no runtime dependency for release binaries
- Founder wants Rust as the implementation language

## Trade-offs

- Plugin ecosystems are commonly JavaScript-oriented, so adapters may still need platform-specific packaging.
- Rust contribution and cross-compilation have more setup than an npm-only CLI.
- Native release distribution needs CI artifacts or Cargo installation.

## Rejected

- Skill only: conversationally flexible but weak for deterministic state and validation.
- npm-only core: easier ecosystem packaging but adds a runtime and was not the founder's chosen implementation.

## Revisit trigger

Dogfood proves the CLI adds no value beyond repository guidance, or platform adapters cannot invoke or distribute it cleanly.
