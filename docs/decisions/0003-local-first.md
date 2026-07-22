---
id: "0003"
title: Local-First Repository Truth
status: committed
date: 2026-07-21
---
# 0003: Local-First Repository Truth

## Context

The workflow must survive new chats and different agents. A hosted control plane would add accounts, data custody, uptime, and cost before value is proven.

## Decision

Keep state, decisions, research, eval evidence, and runbooks in the founder's repository. Use compact YAML for machine state and Markdown for durable human truth. Git stores history.

## Why

- Founder owns and can inspect the complete record.
- Claude and Codex already work inside repositories.
- Git supports review, change history, and rollback.
- No hosted service is needed for first proof.

## Trade-offs

- Cross-device sync depends on Git practice.
- Secrets and large runtime artifacts need separate systems.
- Concurrent agents can conflict without coordination.
- Repository docs can bloat unless canonical ownership is enforced.

## Revisit trigger

Multiple projects need shared live state that cannot be handled safely by repository files.
