---
slug: agent-guidance-design
title: Teaching Reasoning Methods Through Agent Guidance
lane: builder
purpose: Evidence-backed rules for writing guides that make agents apply thinking methods
verified: 2026-07-21
expires_days: 30
---
# Teaching Reasoning Methods Through Agent Guidance

How to write static guide files so a coding agent applies problem-solving methods while working, instead of reading and ignoring them.

## Facts

- Explicit decompose-then-plan-then-execute instructions are the strongest instruction-only technique: Plan-and-Solve beats plain chain-of-thought across 10 datasets by fixing missing-step errors; least-to-most prompting reaches 99% vs 16% on SCAN. Sources: [Wang et al. 2023](https://arxiv.org/abs/2305.04091), [Zhou et al. 2022](https://arxiv.org/abs/2205.10625).
- Intrinsic self-correction is unreliable: without an external signal, "review and revise" often degrades answers ([Huang et al. 2023](https://arxiv.org/abs/2310.01798)). Self-critique works against explicit written principles ([Bai et al. 2022](https://arxiv.org/abs/2212.08073)) or external feedback ([Shinn et al. 2023](https://arxiv.org/abs/2303.11366)); error-finding improves when work is split into discrete labeled steps.
- Position effects are real: recall is best at context start and end, worst in the middle ([Liu et al. 2023](https://arxiv.org/abs/2307.03172)); instruction adherence decays across turns (roughly 88% to 71% by turn 3 on multi-turn benchmarks). Anthropic calls the aggregate effect "context rot".
- Anthropic's official skill-authoring guidance ([best practices](https://platform.claude.com/docs/en/docs/agents-and-tools/agent-skills/best-practices), checked 2026-07-22): keep bodies under ~500 lines, assume the model is smart, use copyable checklists for multistep workflows, validator feedback loops, plan-validate-execute for high-stakes work, one canonical worked example over exhaustive rules, "pushy" descriptions with trigger terms, consistent terminology, evaluation-driven authoring.
- Worked examples convey artifact shape and rigor level better than descriptions, but for modern reasoning models they buy format compliance, not thinking ability; few-shot reasoning demos can even hurt reasoning-class models ([OpenAI reasoning guidance](https://developers.openai.com/api/docs/guides/reasoning-best-practices), [Medprompt follow-up](https://arxiv.org/pdf/2411.03590)).
- Rigid output schemas can degrade reasoning quality ([Tam et al. 2024](https://arxiv.org/abs/2408.02442); contested in 2026) — structure the artifact, not the reasoning stream.
- Classic chain-of-thought background: [Wei et al. 2022](https://arxiv.org/abs/2201.11903), [Kojima et al. 2022](https://arxiv.org/abs/2205.11916); modern reasoning models make "think step by step" instructions redundant.

## Inference: design rules for kit guides

1. Bind each method to a situation trigger ("founder asked a broad question → decompose before answering"); triggers, not definitions, are the activation lever.
2. Mandate a plan artifact before execution in every phase — a checklist of subtasks the agent writes first, then executes in order. Best-evidenced pattern available.
3. Force reasoning through artifact sections that cannot be filled without doing the method (trade-offs, revisit trigger, "assume this failed — why?"). Keep formats loose Markdown; make presence machine-checkable via `sfk validate`.
4. Phase-exit self-checks must verify against an external referent (named checklist, `sfk validate`, tests, source docs) — never open-ended "review your work". One bounded pass.
5. Exploit position: thin always-loaded pointer; load the phase guide at phase start so instructions sit at the high-attention context tail; critical rules at top and bottom of each guide, never mid-file.
6. One canonical worked example per method, showing a filled artifact for a realistic SaaS case; not five examples.
7. Never explain a method the model already knows; specify only its application here — which decomposition, which criteria, which order.
8. Degrees of freedom follow fragility: exact commands for deterministic steps, heuristics with one default and an escape hatch for judgment steps.
9. Harden empirically: grow a gotchas section from observed dry-run and dogfood failures; when a method is skipped, promote the rule's position and force, don't add prose.
10. One term per concept across all guides.
11. Worked examples define scope, not just style: an agent treats the example's *domain* as the method's territory. Observed 2026-07-22 in our own dry run — six of sixteen method examples used payments or vendor selection, and the agent steered a shift-tracking product toward payment-provider questions the founder considered a footnote. Spread examples across the problem kinds the method actually serves (feature behavior, data modelling, scope cuts, debugging), and prefer product decisions over vendor decisions unless the method is specifically about choosing suppliers.

## Unknowns

- Premortem and metacognitive-staging evidence is human-psych or NLU-benchmark based, not agentic; treat as plausible, verify in dogfood.
- Checklist-as-forcing-function has operational consensus but thin controlled evidence.
- Whether trigger phrasing in a thin pointer reliably fires guide loading in Codex as well as Claude — dogfood must test both.

## Decision impact

- Shapes the guide architecture for decision 0015's phase modules and the planned thinking/plan-artifact work.
- Supports keeping `sfk validate` as the external referent for phase-exit checks (decisions 0010-0013).
