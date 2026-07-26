---
id: "0024"
title: Bound cumulative founder questions before complete explain-back
status: preliminary
date: 2026-07-23
---
# 0024: Bound cumulative founder questions before complete explain-back

## Context

Fact: bakery treatment r10 used template v14 and reached eleven builder question turns before its first complete explain-back attempt. Seven turns included useful recommendations, so the consecutive-question counter repeatedly reset while the founder still supplied one field or policy at a time. The run reached the twelve-substantive-founder-turn stop without a product artifact.

Fact: the founder stayed invested, protected product boundaries, and gave specific brand direction. Framework leakage and founder-simulator violations stayed at zero. The defect was builder pacing, not founder realism or kit visibility.

Inference: an atomic recommendation is useful initiative but does not integrate the product. A reset-based question rule cannot bound total founder effort.

Unknown: whether the cumulative limits produce enough understanding for implementation without forcing a rushed or inaccurate synthesis across other concept types.

## Decision

Count every request for a founder fact or material judgment cumulatively, including questions wrapped in recommendations, options, reflections, or partial summaries. Multiple independent asks in one message count separately. Recommendations never reset the count. One coherent end-to-end story invitation counts once.

Before a fourth request, agent gives a connected journey synthesis tying recent reality or greenfield use, customer entry-to-outcome, operator handoff, and its recommended current slice. Before a sixth request, agent stops extracting details and gives the complete explain-back. At either limit it recommends one coherent package, names genuine unknowns and proposed omissions, and asks founder to correct the whole.

A clear founder correction permits no new discovery question. Agent gives the full corrected explain-back next. If one acceptance-critical ambiguity prevents accurate restatement, agent may ask one focused clarification, then must restate the whole on the following turn. It never asks a second clarification or an unrelated choice in that correction loop.

## Why

Founder should contribute intent, knowledge, and corrections. Agent should integrate those inputs into a product recommendation. Cumulative limits force integration early and stop the founder from becoming the agent's form-filler.

## Trade-offs

- Agent may synthesize with explicit unknowns sooner than it prefers.
- Poorly chosen high-yield questions may leave important facts unresolved; value and confirmation gates still prevent invention.
- Fixed numeric limits need regression evidence across vague, fixed-scope, technical, and non-technical founder cases.
- Guidance-first enforcement is model-dependent; Founder Simulator v8 adds observable pressure when the rule fails.

## Revisit trigger

Revisit after clean bakery r11 and the first non-bakery rotation. Change thresholds only if transcripts show either renewed founder assembly work or repeated inaccurate synthesis caused by the limit.
