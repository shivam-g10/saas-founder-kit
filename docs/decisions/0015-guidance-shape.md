---
id: "0015"
title: Thin Root Guidance With Per-Phase Workflow Modules
status: committed
date: 2026-07-21
---
# 0015: Thin Root Guidance With Per-Phase Workflow Modules

## Context

The generated guidance is the program that runs the agent. One comprehensive root file costs context tokens every session and mixes kit teaching with founder content. Platform-native skill folders would front-run decision 0007.

## Decision

`init` generates:

- A thin `AGENTS.md` and `CLAUDE.md`: project identity, read-first list, and a hard rule to consult the kit workflow guides in `.saas-founder-kit/guides/`.
- Kit-owned workflow modules in `.saas-founder-kit/guides/`, one per phase: interview and ICP capture, research lanes, decision handling, milestone planning, runbooks, and handoff. Each module states when it applies and which `sfk` commands to call.

The agent loads only the phase it is in. `validate` checks the root pointer block exists. Phase modules are the platform-neutral source that future Claude and Codex skills wrap.

## Why

Low token load per session, clear kit-owned marking, and a clean mapping onto later platform adapters.

## Trade-offs

- More template files to maintain.
- Relies on agents following pointers; validation checks presence, not obedience.

## Revisit trigger

Dogfood shows agents skip the phase modules or need them inline in the root file.
