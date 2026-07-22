---
id: "0014"
title: Kit-Owned Teaching Structures, Founder-Owned Everything Else
status: preliminary
date: 2026-07-21
---
# 0014: Kit-Owned Teaching Structures, Founder-Owned Everything Else

## Context

`init` generates agent guidance and doc scaffolding into the founder's repository. The kit needs a few fixed structures that teach agents the workflow reliably, while the founder must own their project content. An automated upgrade path is not yet designed.

## Decision

Generated files split into two classes, marked by location:

- Kit-owned teaching structures live inside `.saas-founder-kit/`: the workflow guides that program the agent, alongside machine state and the local journal. The directory itself is the kit-owned marker; founders should not need to edit anything in it.
- Founder-owned content lives outside `.saas-founder-kit/`: product docs, decisions, research, and the root agent files. The CLI never rewrites these after generation.

`state.yaml` records the template version that generated the project so drift is detectable. No `sfk upgrade` exists yet; during current testing the founder re-initializes a fresh project. The upgrade path for kit-owned structures is an open decision.

## Why

Fixed teaching structures keep agent behavior consistent across projects, while founder ownership avoids clobbering real work. Building upgrade machinery before dogfood evidence would be speculative.

## Trade-offs

- Existing projects get template improvements only by re-init or manual merge.
- The kit-owned marking must be obvious enough that founders and agents respect it.

## Revisit trigger

First time an existing project needs a kit-owned structure update that re-init cannot deliver.
