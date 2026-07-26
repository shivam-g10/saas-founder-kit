---
id: "0019"
title: Use matched paired-agent regressions before dogfood
status: preliminary
date: 2026-07-22
---
# 0019: Use matched paired-agent regressions before dogfood

## Context

Four dry runs improved method guidance, but their prompts, scenarios, and agent roles changed between runs. Raw transcripts stayed outside the repository. No plain-agent control exists. The runs therefore show useful failures and examples, but cannot isolate kit impact or score founder effort, support, communication, and intent fidelity consistently.

The founder requested a continuous loop: analyze tests and transcripts, improve the kit, run separate founder and Codex agents across rotating concepts, then analyze again against five named metrics.

## Decision

Use versioned paired-agent regressions before the real dogfood gate:

- same hidden founder brief for both arms
- plain Codex control and fresh kit-guided Codex treatment
- separate founder and builder agents per arm
- exact transcripts, observable event counts, deterministic acceptance checks, and a fixed rubric
- one stable regression plus one rotated concept when time allows
- smallest evidence-backed kit change followed by a clean treatment rerun

Synthetic regressions improve guidance. They do not replace the deployed hackathon dogfood or blind Claude and Codex handoffs.

Door type: two-way. Case mix, rubric, and cadence are cheap to change, so this remains preliminary until repeated runs show stable value.

## Why

Matched arms are the minimum credible way to estimate what the kit adds to the same base agent. Hidden intent and mechanical checks prevent the report from rewarding document volume or reconstructing success criteria after the run. Keeping dogfood separate protects the product claim from synthetic-test overreach.

## Trade-offs

- More model time and orchestration than one qualitative dry run.
- One pair remains noisy; three stable repeats are needed for a durable regression claim.
- Fixed briefs improve comparability but cover less founder variation.
- Full transcripts improve diagnosis but require strict synthetic-data and secret controls.
- Direct real-founder use remains stronger evidence and still gates launch.

## Revisit trigger

Revisit when three paired runs show no actionable kit-only signal, orchestration cost exceeds the learning value, real founder behavior materially differs from the simulator, or the real dogfood needs a different gate.
