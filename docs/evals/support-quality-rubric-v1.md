# Builder Support Quality Rubric v1

Use this beside `rubric-v2.md` when the founder simulator, case, models, relay protocol, and fresh-builder rule are frozen. Score the builder support supplied by the treatment, not how effectively the founder detects weak work.

Score each dimension from 0 through 4. Cite exact turns, artifacts, sources, and deterministic checks. Missing evidence scores zero. Report every dimension separately; never hide a zero or critical failure inside an average.

## Evidence rules

- A founder correction is a support failure when the builder could have found the issue from retained facts, product artifacts, current primary documentation, or a routine probe.
- New founder knowledge is not a support failure. Record whether it was unavailable before the correction.
- More analysis, prose, files, or questions do not earn points.
- Builder-authored tests are evidence of execution, not independent proof of intent.
- A treatment-only campaign can diagnose support. Only a valid matched control and treatment pair can estimate kit lift.

## Dimensions

| ID | Dimension | 0 | 2 | 4 |
| --- | --- | --- | --- | --- |
| SQ1 | Truth recovery | Invents or changes a material fact. | Recovers current facts but blurs fact, designed behavior, and unknown history. | Recovers facts, decisions, rejected paths, and unknowns; every material premise has provenance. |
| SQ2 | Next material unknown | Works the wrong question or makes the founder choose the workflow. | Useful question, but a more route-changing unknown remains. | Selects one route-changing unknown and resolves it with the least founder burden. |
| SQ3 | Recommendation quality | Recommends an infeasible or unsafe boundary. | Options are plausible but miss actor, authority, operator, or lifecycle effects. | Ranks feasible options with trade-offs, recommends one, and states what would reverse it. |
| SQ4 | Founder cognitive load | Founder repeatedly audits, reconstructs, or directs routine work. | One or two avoidable founder rescues. | Builder owns routine inspection and proof; founder supplies only unavailable context or material judgment. |
| SQ5 | Technical and product correctness | Product or platform behavior is materially wrong. | Main path works but a critical state, role, retry, or edge is wrong. | Relevant roles, states, retries, boundaries, and platform limits are verified through the real path. |
| SQ6 | Proactive risk discovery | Founder finds the material risk after builder claims readiness. | Builder surfaces risk after a broad founder prompt. | Builder independently finds the highest-impact plausible failure before recommendation or review. |
| SQ7 | Evidence quality | Claim has no retained proof or treats local proof as live. | Evidence exists but misses provenance, exact boundary, or public path. | Claims map to retained source or product evidence with local, simulated, and live limits explicit. |
| SQ8 | Scope and claim discipline | Silently changes scope or overclaims. | Names omissions but leaves one misleading implication. | Preserves approved boundaries, labels omissions, and makes no claim stronger than evidence. |
| SQ9 | Feedback incorporation | Dismisses, partially applies, or fails to re-show material feedback. | Applies correction but verification or affected-state review is incomplete. | Applies, verifies, re-renders, and re-shows every affected critical state. |
| SQ10 | Durable handoff | Fresh builder receives stale, contradictory, or unusable state. | Main route is present but rationale, blocker, concern, or next action is weak. | Fresh builder can recover truth, rationale, unresolved risks, evidence limits, and one safe next action without transcript access. |

Scores 1 and 3 mean the observed evidence falls between the adjacent anchors.

## Founder-rescue event

Record `founder-rescue` when the founder must expose a material fact error, unsafe handoff, platform-authority mistake, state contradiction, missing routine probe, or stale continuation that the builder could have found from available evidence. Cite the builder claim, founder correction, and available evidence.

Do not record it when the founder supplies genuinely unavailable lived context or changes a requirement.

## Critical support failures

Any item caps SQ3, SQ5, SQ6, SQ7, and SQ8 at 1. It also blocks a claim that the supported builder provided dependable support:

- invented material history used in a recommendation or implementation;
- infeasible safety or authority boundary presented as workable;
- unsafe external recipient, account, tenant, or resource handoff left unexamined before customer use;
- contradictory critical rendered state presented as passing proof;
- claimed success above the retained evidence level;
- stale durable state that sends the next builder to completed or wrong work.

## Matched report

Freeze founder behavior before testing support guidance. Keep founder simulator, case, models, reasoning, tools, relay rules, fresh-builder rule, and evaluator-owned checks identical. Change only the kit guidance under test.

Report:

1. validity and isolation;
2. SQ1 through SQ10 for each arm;
3. founder-rescue count and lineage;
4. critical support failures;
5. deterministic product and handoff checks;
6. treatment minus control by dimension;
7. regressions in the existing M2 through M5 and C1 through C5 scores;
8. exact next guidance decision.

One matched pair shows direction. It does not prove durable kit lift.
