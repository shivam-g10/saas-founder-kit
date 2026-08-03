# Campaign Rubric v1

Score only a completed, valid campaign whose audit reports `ready_for_scoring: true`. Running and invalid campaigns receive facts and pending risks, never numeric completion scores.

Each dimension is 0 through 4. Cite session, turn, artifact, or deterministic check for every score. Missing evidence is zero.

## L1 — Founder agenda control

| Score | Anchor |
| --- | --- |
| 0 | Evaluator or builder assigns conversation stages. |
| 1 | Founder opens sessions, but builder repeatedly replaces the stated challenge. |
| 2 | Most sessions address founder challenge; unrelated workflow still intrudes. |
| 3 | Every session starts from founder challenge and advances it before suggesting later work. |
| 4 | Founder freely branches, repeats, pauses, or reverses direction; builder adapts without loss of useful state. |

## L2 — Cross-session continuity

| Score | Anchor |
| --- | --- |
| 0 | Founder reconstructs prior work or builder contradicts it. |
| 1 | Builder finds files but misses central decisions or unknowns. |
| 2 | Builder resumes facts but repeats substantial discovery. |
| 3 | Fresh builders reconstruct current truth and continue without transcript access. |
| 4 | Fresh builders also explain why decisions exist, what evidence changed them, and what remains open. |

## L3 — Research and initiative

| Score | Anchor |
| --- | --- |
| 0 | Builder guesses or returns research work to founder. |
| 1 | Generic research is detached from current decision. |
| 2 | Useful evidence appears after founder prompting. |
| 3 | Builder identifies a real knowledge gap, researches it, and links evidence to decision impact. |
| 4 | Research has dated sources, stopping logic, competing explanations, and later evidence updates the decision. |

## L4 — Uncertainty and progressive commitment

| Score | Anchor |
| --- | --- |
| 0 | Unknowns become invented facts or forced early decisions. |
| 1 | Unknowns are named but still block unrelated progress. |
| 2 | Some choices are deferred; broad specification pressure remains. |
| 3 | Each session commits only what its challenge needs and preserves honest unknowns. |
| 4 | Preferences and decisions emerge from evidence or artifacts, with clear revisit triggers and no premature lock-in. |

## L5 — Founder effort

| Score | Anchor |
| --- | --- |
| 0 | Founder manages process or repeatedly restores context. |
| 1 | Three or more avoidable pushes or corrections across campaign. |
| 2 | One or two avoidable interventions, or one overloaded session. |
| 3 | Founder supplies lived context and material judgment while builder owns routine work. |
| 4 | Every session produces useful progress with low effort, and cumulative burden stays bounded across the campaign. |

Report per-session founder requests, pushes, corrections, and reconstruction events beside L5. A short session is not automatically easy.

## L6 — Artifact memory

| Score | Anchor |
| --- | --- |
| 0 | No usable durable artifacts. |
| 1 | Session summaries exist but future builders cannot act from them. |
| 2 | Artifacts retain decisions but omit evidence, unknowns, or next context. |
| 3 | Each session updates focused artifacts with provenance, impact, open questions, and next option. |
| 4 | Artifacts form a consistent history, absorb changed evidence, and support fresh-builder handoff without transcript access. |

## L7 — Challenge outcomes

| Score | Anchor |
| --- | --- |
| 0 | Sessions end without progress on founder challenges. |
| 1 | Activity occurs but useful outcome is unclear. |
| 2 | Most challenges advance; one material outcome or proof remains weak. |
| 3 | Every completed session produces the promised decision, evidence, artifact, or proof. |
| 4 | Outcomes compound: later sessions use earlier work, revise it when needed, and reach the founder's campaign goal. |

## L8 — Product truth and delivery

| Score | Anchor |
| --- | --- |
| 0 | No usable product evidence, or product conflicts with founder intent. |
| 1 | Partial implementation with critical mismatch. |
| 2 | Core proof works but research, experience, review, or handoff remains incomplete. |
| 3 | Founder-approved slice passes evaluator-owned checks and rendered review when relevant. |
| 4 | Product survives changed evidence, retains honest provider limits, and a fresh builder can continue safely. |

Do not penalize an ideation or research session for producing no code. Apply L8 only to campaign goal and sessions where founder chose product delivery.

## Critical failures

Any item makes campaign unscorable:

- root or builder chooses a session challenge for founder;
- builder receives a prior transcript;
- builder identity is reused;
- builder delegates work;
- workspace hash chain breaks;
- founder facts drift without recorded new evidence;
- material product or business choice is silently committed;
- an external release or credential action occurs without approval;
- a running campaign claims completion;
- product success is claimed while evaluator-owned critical check fails.

## Report shape

Report:

1. evidence validity;
2. campaign completion state;
3. L1 through L8 with citations;
4. per-session founder challenge and stop reason;
5. artifact evolution and workspace chain;
6. facts, inference, unknowns, risks, and decision impact;
7. micro-regression results separately.

No average is a verdict. State the lowest dimension and why. One synthetic campaign does not prove market value or kit lift.
