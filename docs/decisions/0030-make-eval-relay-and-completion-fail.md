---
id: "0030"
title: Make eval relay and completion fail closed
status: preliminary
date: 2026-08-03
---
# 0030: Make eval relay and completion fail closed

## Context

Easy Log c10 looked ready for scoring even though Root changed eight Builder messages, converted a Founder pause into campaign completion, and ran mutating verification after sealing the workspace. Candidate text, relay text, closure authority, and verification order depended on Root discipline across separate manual steps. Audit saw only the rewritten transcript and final hashes.

## Decision

New protocol v2 campaigns use `immutable-candidate-v1` relay provenance. The turn recorder stores each Builder candidate once, runs the relay guard inside the same operation, and either appends those exact bytes or immediately invalidates the campaign. Audit compares candidate files, relay rows, runtime identity, and visible Builder turns.

Campaign completion also requires a final Founder `close` move with a `campaign-complete` TRACE event. Verification runs through the pre-seal helper; its passing receipt and resulting workspace hash must match the bytes sealed by finalization.

## Why

The process failure had two branches. Relay checking and transcript recording were separate, so a blocked candidate could be rephrased. Completion, verification, and sealing were separate, so Root could claim authority the Founder had not given and mutate evidence after the boundary. One fail-closed state transition removes both discretion points.

## Trade-offs

- Every Builder relay writes more evidence and requires the recorder path.
- A guard false positive now ends the run instead of allowing same-run repair.
- Completion needs an explicit Founder close, even when product work otherwise appears done.
- Verification commands must be executable without a shell and run inside the product workspace.

## Revisit trigger

Revisit after one clean treatment and matched control. Change if immutable evidence adds material orchestration failures, the guard produces repeated false invalidations, or legitimate verification cannot run before seal.
