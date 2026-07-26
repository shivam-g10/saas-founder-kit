---
slug: agent-platform-distribution
title: Claude and Codex Distribution
lane: builder
purpose: Claude and Codex packaging paths
verified: 2026-07-21
expires_days: 30
---
# Claude and Codex Distribution

- Fresh until: 2026-08-20 unless platform documentation changes
## Facts

### Codex

- OpenAI documents plugins as packages that can bundle skills and other capabilities. Source: [Build plugins](https://learn.chatgpt.com/docs/build-plugins) (checked 2026-07-21).
- OpenAI documents reusable skills for Codex. Source: [Build skills](https://learn.chatgpt.com/docs/build-skills).
- OpenAI documents a submission flow for plugin marketplace review. Source: [Submit plugins](https://learn.chatgpt.com/docs/submit-plugins).

### Claude Code

- Anthropic documents plugin discovery and installation. Source: [Discover and install plugins](https://code.claude.com/docs/en/discover-plugins).
- Anthropic documents plugin marketplaces, including repository-hosted marketplace catalogs. Source: [Plugin marketplaces](https://code.claude.com/docs/en/plugin-marketplaces).
- Anthropic documents plugin structure and supported components. Source: [Create plugins](https://code.claude.com/docs/en/plugins).

## Inference

A shared Rust CLI can own deterministic behavior. Thin platform packages can teach the conversation workflow and connect platform discovery to the same repository contract.

## Trade-offs

- Each platform controls manifests, submission, review, and security rules.
- Platform capabilities and marketplace policies can change inside the product's 30-day research window.
- A native binary is not automatically installed by a skill or plugin. Installation and version compatibility need explicit design.

## Unknowns

- Best approved dependency-install path inside each marketplace
- Whether marketplace review accepts a plugin that expects a separate native CLI
- Stable cross-platform binary update mechanism
- Exact naming and namespace availability

## Decision impact

Build and dogfood the platform-neutral CLI contract first. Recheck official documents before implementing or submitting either adapter.
