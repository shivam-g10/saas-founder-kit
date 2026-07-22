---
slug: problem-solving-methods
title: Internal Problem-Solving Methods
lane: builder
purpose: >-
  Repeatable, teachable methods the agent applies internally, with founder-facing
  translation
verified: 2026-07-21
expires_days: 30
---
# Internal Problem-Solving Methods

## Goal

Give agents a repeatable, teachable method set for deep and complex problem solving during founder support, without asking founders to learn consulting terminology. How these methods are taught to agents is covered in [agent-guidance-design](agent-guidance-design.md).

## Facts: the method catalog

Each method: what it does here, its trigger, and its primary source.

### The outer loop

- **Polya's four phases** — understand, plan, execute, look back; the frame every other method slots into. Trigger: any non-trivial task, before producing anything. Source: [Polya, *How to Solve It*, 1945](https://press.princeton.edu/books/paperback/9780691164076/how-to-solve-it).
- **Cynefin classification (lightweight)** — is this question answerable by known practice, by analysis or expert sources, or only by a cheap experiment? Prevents researching what only a probe can answer. Trigger: before choosing how to attack any question. Source: [Snowden & Boone, HBR, Nov 2007](https://hbr.org/2007/11/a-leaders-framework-for-decision-making).

### Decomposing and researching

- **Issue trees with MECE checks** — split broad questions into non-overlapping sub-questions; check nothing is missing and nothing overlaps. Trigger: the founder asks a broad question; never answer it directly first. Source: [McKinsey problem solving](https://www.mckinsey.com/careers/life-at-mckinsey/our-culture-and-communities/mckinsey-women-blog/problem-solving-is-for-everyday-life-too).
- **Hypothesis-driven work** — turn an uncertain belief into a test only when the result changes the next action; never relabel a founder instruction as a hypothesis. Trigger: confidence without evidence. Source: [McKinsey on hypotheses](https://www.mckinsey.com/about-us/new-at-mckinsey-blog/analyze-this-data-scientists).

### Deciding

- **One-way vs two-way doors** — reversible decisions get a lightweight call with ~70% of the information; irreversible ones get full rigor (research, matrix, premortem, founder confirmation). Highest leverage-per-word in the set; maps directly onto `preliminary` vs `committed`. Trigger: every decision point, first question. Source: [Bezos, Amazon 2015 shareholder letter](https://www.sec.gov/Archives/edgar/data/1018724/000119312516530910/d168744dex991.htm), restated in the [2016 letter](https://www.aboutamazon.com/news/company-news/2016-letter-to-shareholders).
- **Weighted scoring (Pugh-lite)** — score 3+ options against explicit founder-relevant criteria; the matrix is what the founder sees and vetoes. Trigger: provider, stack, or library choice worth a decision record. Source: [Pugh, *Total Design*, 1991; Cambridge IfM overview](https://www.ifm.eng.cam.ac.uk/research/dmg/tools-and-techniques/controlled-convergence/).
- **Premortem with inversion** — before committing a one-way door or milestone plan: "assume this failed — write why"; prospective hindsight surfaces ~30% more failure reasons. Inversion ("what would guarantee failure?") is its questioning move. Trigger: about to commit. Sources: [Klein, HBR, Sep 2007](https://hbr.org/2007/09/performing-a-project-premortem); Munger, *Poor Charlie's Almanack*.
- **Steelman / red-team pass** — argue the strongest case against your own recommendation before presenting it; includes second-order questions ("and then what? what does this foreclose in 12 months?"). Trigger: high confidence before a one-way-door recommendation. Source: [UK MoD Red Teaming Handbook, 2021](https://www.gov.uk/government/publications/a-guide-to-red-teaming).

### Planning delivery

- **Backcasting** — define the end state (deployed demo, paying user), then derive the milestone sequence backward; forward task-listing drifts into activity. Trigger: milestone planning starts. Source: [Robinson, *Futures*, 1990](https://www.sciencedirect.com/science/article/abs/pii/001632879090018D).
- **Shape Up boundaries** — fix the appetite and boundary of the current slice; keep future work at the right abstraction level. Trigger: scoping any milestone. Source: [Basecamp Shape Up](https://basecamp.com/shapeup/1.2-chapter-03).
- **Constraint focus (ToC one-liner)** — when there is much activity and little progress, name the single gating item and subordinate everything to it; for a solo founder it is usually founder attention or one blocked dependency. Source: [Goldratt, *The Goal*, 1984](https://northriverpress.com/the-goal-30th-anniversary-edition/).

### Debugging and failures

- **Scientific debugging** — on the second failed fix: stop, reproduce, state an explicit hypothesis, predict, test; never change code without one. Rubber-duck articulation is the entry step. Sources: [Zeller, *Why Programs Fail*, 2005](https://www.whyprogramsfail.com/); [Hunt & Thomas, *The Pragmatic Programmer*, 1999](https://pragprog.com/titles/tpp20/the-pragmatic-programmer-20th-anniversary-edition/).
- **Five Whys** — for process failures (missed milestone, recurring friction), not technical bugs; walk symptom to process cause, wary of single-cause bias. Source: Ohno, *Toyota Production System*, 1978.

### Recording and verifying

- **Decision records (ADR)** — why a material choice exists, trade-offs, revisit trigger; also operationalizes Chesterton's fence — the fence's reason is the decision record. Source: [AWS ADR process](https://docs.aws.amazon.com/prescriptive-guidance/latest/architectural-decision-records/adr-process.html).
- **Requirements traceability** — evidence → requirement → implementation → verification, with stable IDs, both directions. Sources: [NASA SEH appendix](https://www.nasa.gov/reference/system-engineering-handbook-appendix/), [NASA bidirectional traceability](https://swehb.nasa.gov/spaces/SWEHBVD/pages/102695427/SWE-052+-+Bidirectional+Traceability).
- **Explain-back check** — render every recommendation in plain founder language; where the explanation stalls is where understanding is missing. This *is* the founder-translation contract, and doubles as the study step after milestones ("predict, compare, explain the delta"). Source: popularized as the "Feynman technique" ([fs.blog](https://fs.blog/feynman-technique/)); attribution informal.

### Considered and cut

Full WBS (issue trees + backcast milestones cover it), Double Diamond (kept as one rule: problem before solution, diverge before converging), Fermi estimation (one-line habit: order-of-magnitude before research), full FMEA (premortem plus a three-column failure table suffices), PDCA as a named loop (duplicates Polya phase 4), OODA, TRIZ, Ishikawa (redundant or wrong-shaped for a text-first solo-founder workflow). Wardley mapping survives as a single provider-decision heuristic: build genesis, never build commodity.

## The pipeline (inference)

The keepers compose into one flow the guides teach: classify the question (Cynefin) → decompose (issue tree) → research or experiment (hypothesis-driven) → size the decision (door type) → decide and de-risk (matrix, steelman, premortem) → record (decision record) → plan backward (backcast within Shape Up boundary) → build and verify (traceability) → debug failures (Zeller / Five Whys) → translate everything to the founder (explain-back).

## Founder-facing translation

| Agent method | Founder sees |
| --- | --- |
| Cynefin classification | "This we can look up; this we need to test cheaply." |
| Issue tree | "These are the separate questions we need to answer." |
| Hypothesis | "This assumption could change the next step. Here is the cheapest useful test." |
| Door type | "This is easy to reverse, so let's just pick; this one is expensive to undo, so it deserves your call." |
| Weighted matrix | "Here are the options against what matters to you." |
| Premortem / steelman | "Before we lock this: here is how it could fail." |
| Backcast milestones | "To reach the demo, these things must be true, in this order." |
| Traceability | "This requirement came from this evidence and is proven by this check." |
| Decision record | "We chose this because of these constraints. Revisit it if this changes." |
| Explain-back | Plain language, always; no method names. |

## Unknowns

- Whether the full set is too heavy for a 5-day hackathon pace — dogfood must show which methods get skipped under pressure.
- Whether Cynefin classification is teachable as one question or collapses into noise; cut first if guides run long.

## Decision impact

- Defines the content of the kit-owned thinking and phase guides (decision 0015 structures).
- Pairs with [agent-guidance-design](agent-guidance-design.md), which governs how these are written into guides.
