---
id: "0010"
title: Agent-First Non-Interactive CLI Contract
status: committed
date: 2026-07-21
---
# 0010: Agent-First Non-Interactive CLI Contract

## Context

The guidance files direct the founder's agent, and the agent calls the CLI. It was undecided whether `sfk` itself may prompt, run wizards, or own any founder conversation, and how the kit first enters a project.

## Decision

`sfk` is strictly non-interactive. Every command takes all input from arguments and flags, never prompts, offers `--json`, and fails with typed errors. Human-readable text is the default output. Exit codes: `0` success, `1` domain failure, `2` usage error.

The canonical entry point is the founder running `sfk init` in a new or existing repository, then opening Claude or Codex. Generated guidance directs the agent from the first prompt. Future platform adapters wrap the same command instead of replacing it.

## Why

One code path, testable behavior, identical semantics across Claude, Codex, and CI. All conversation stays where context lives: in the agent.

## Trade-offs

- A founder using `sfk` without an agent gets a spartan experience and must read the generated docs.
- Bootstrap requires one manual step before value appears; adapters can smooth this later.

## Revisit trigger

Dogfood shows the founder repeatedly needs CLI-side interaction that guidance and agent conversation cannot supply.
