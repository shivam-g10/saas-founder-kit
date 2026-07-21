# Internal Problem-Solving Methods

- Verified: 2026-07-21
- Lane: Builder

## Goal

Give agents reliable planning methods without asking founders to learn consulting terminology.

## Facts and useful concepts

### Work Breakdown Structure

PMI describes a WBS as a hierarchical decomposition of the total project scope. Source: [PMI Practice Standard for Work Breakdown Structures](https://www.pmi.org/learning/library/practice-standard-work-breakdown-structures-8063).

Use here: cover 100 percent of the approved current milestone with outcome-oriented work packages. Do not decompose the whole imagined company.

### Issue trees and MECE checks

McKinsey describes breaking a problem into smaller components as a core problem-solving practice. Source: [McKinsey problem solving](https://www.mckinsey.com/careers/life-at-mckinsey/our-culture-and-communities/mckinsey-women-blog/problem-solving-is-for-everyday-life-too).

Use here: split a broad question such as “how should billing work?” into customer model, pricing unit, credit behavior, geography, tax, refunds, provider capability, and operations. Check for overlap and missing branches.

### Hypothesis-driven work

McKinsey describes starting analysis from hypotheses that can be tested and revised. Source: [McKinsey on hypotheses and data](https://www.mckinsey.com/about-us/new-at-mckinsey-blog/analyze-this-data-scientists).

Use here: turn an uncertain belief into a test only when it can change the next action. Do not relabel a founder instruction as a hypothesis.

### Requirements traceability and verification

NASA's systems engineering guidance connects requirements to verification methods and bidirectional traceability. Sources: [NASA Systems Engineering Handbook appendix](https://www.nasa.gov/reference/system-engineering-handbook-appendix/) and [NASA bidirectional traceability](https://swehb.nasa.gov/spaces/SWEHBVD/pages/102695427/SWE-052+-+Bidirectional+Traceability).

Use here: connect founder evidence to requirement, implementation, test or eval, and result. Keep stable IDs. Avoid repeated prose.

### Architecture Decision Records

AWS documents ADRs as records of important architectural choices, context, consequences, and status. Source: [AWS ADR process](https://docs.aws.amazon.com/prescriptive-guidance/latest/architectural-decision-records/adr-process.html).

Use here: preserve why a material choice exists and when it should be revisited.

### Shaping and boundaries

Basecamp's Shape Up describes setting boundaries and keeping solutions at the right level of abstraction before detailed build work. Sources: [Set boundaries](https://basecamp.com/shapeup/1.2-chapter-03) and [Find the elements](https://basecamp.com/shapeup/1.3-chapter-04).

Use here: make the current stage concrete while leaving future implementation flexible.

## Founder-facing translation

| Agent method | Founder sees |
| --- | --- |
| Issue tree | “These are the separate questions we need to answer.” |
| Hypothesis | “This assumption could change the next step. Here is the cheapest useful test.” |
| WBS | “This milestone is complete when these outcomes are done.” |
| Traceability | “This requirement came from this evidence and is proven by this check.” |
| ADR | “We chose this because of these constraints. Revisit it if this changes.” |
| Rolling-wave planning | “We will detail the next part now and keep later parts flexible.” |

## Inference

These methods reduce missed work and preserve reasoning. Exposing their formal names during normal interviews adds cognitive load without improving decisions.

## Decision impact

Store agent-only structures in compact state and guidance. Present problems, evidence, choices, required founder action, and next step in normal language.
