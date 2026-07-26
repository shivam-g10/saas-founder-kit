# Product Alignment

## Idea

Coding agents generate code, but often treat the founder's opening message as a finished specification. Founder intent, domain knowledge, product character, provider reality, business decisions, and delivery evidence then fragment across chats and stale documents. Give Claude or Codex one local workflow that develops a shared product picture with the founder and retains that truth from SaaS idea through deployment.

## Narrow ICP

- Who: technical solo founder building a new SaaS with Claude or Codex
- Trigger: has an idea or hackathon deadline and wants help beyond code generation
- Pain: repeats context, must push the agent to understand the product, receives premature or overbuilt code, discovers provider limits late, and cannot trust a fresh agent to resume
- Workaround: long chat histories, ad hoc agent files, generic PRDs, structured spec frameworks, fixed boilerplates, or hosted builders
- Adoption reason: active product support, local ownership, staged decisions, live provider research, and cross-session continuity

## Shared product picture

Before user-facing implementation, the agent and founder establish only what the current slice needs:

- why this product matters now
- one recent real situation and current workaround, or an explicit greenfield state
- intended user experience and outcome
- product character for user-facing work, including brand and website direction when relevant
- success proof and the current build slice

The agent separates founder facts, agent inference, and unknowns. Every request for a founder fact or material judgment counts cumulatively, including one wrapped in a recommendation or partial summary. Before a fourth request, the agent connects recent reality, customer journey, operator handoff, and its recommended current slice. Before a sixth, it gives the complete recommended package and asks the founder to correct it. For a fixed slice, every full explain-back stays under 180 words and reads as one natural product story. The first recommendation preserves named sources of truth, providers, and operator tools. The founder never assembles the product one field at a time. A clear material correction permits no new discovery question except one acceptance-critical clarification, then requires one short full corrected explain-back and explicit confirmation. A genuinely fixed scope can satisfy the gate through a short recap and confirmation; settled choices are not reopened.

Before implementation, the agent silently inspects and obeys repository-local runtime, interface, test, and hosting contracts. It never pushes those mechanics onto the founder or silently replaces a required boundary with a mock. After confirmation it traces the public controls and visible values, required mutation inputs, retry identity, persisted statuses, provider setup, rendered states, and durable next action through the same customer journey.

After the first visible artifact, the founder reviews rendered surfaces. Brand, website, copy, hierarchy, and interaction feedback become product evidence for the next iteration. When a material change affects shared layout or multiple critical states, every affected state is re-rendered and re-shown. First render is a conversation object, not assumed final output.

## Success gates

- First proof: dogfood one real hackathon SaaS through deployment
- 90-day validation: 15 qualified external users, 5 serious starts, 3 completed core workflows
- Hold: fewer than 5 serious starts after launch and direct outreach
- Stop broad packaging: zero independent core-flow completions after 5 guided serious trials

These are validation thresholds, not forecasts.

## Constraints

- Open source and local first
- Founder experiences ordinary product collaboration with Claude or Codex; SaaS Founder Kit mechanics stay agent-side and invisible
- Bootstrap budget
- Claude and Codex first
- Existing coding agent remains execution engine
- Founder approves material product and business decisions
- Research is dated and source-backed
- Performance, compute cost, and founder attention matter
- No separate LLM judge

## Current status

- Decision: proceed with one dogfood proof
- Full product promise: unproven
- Current build: Rust CLI foundation and durable project structure
- Fact: r11 matched treatment preserved strong discovery and rendered review, passed 8 of 15 frozen checks versus control's 3, and improved provisional communication from 2 to 3. It still required three founder corrections, replaced the named Sheet in its first package, used explain-backs over 350 words, and left stale routing.
- Fact: template v16 now preserves named systems, bounds fixed-slice explain-backs below 180 words, traces delivery boundaries, bans internal review copy, requires deferred provider setup notes, and validates alignment stage plus next milestone against state.
- Fact: Founder Contract v9 removes workflow-shaped founder speech and tightens feedback timing. The relay guard now rejects premature feedback incorporation and permits one routing-only private closeout after final rendered acceptance.
- Fact: r12 preserved Google Sheets in its first package and kept all four explain-backs at 179 words or fewer. It still required three corrections and emitted one founder-push event.
- Fact: r12 product source began 9m40.825s after explicit confirmation. Public UI landed inside the fifteen-minute window. Builder then spawned a third agent, and root stopped the run after a bad timestamp comparison. The run is invalid and has no formal score. Diagnostic product checks pass 12 of 14; frozen checker passes A-009 and A-012 only.
- Fact: [eval history](../evals/HISTORY.md) now has one plain chronological changelog and one annotated transcript per retained test. Evidence validity and product result are separate so an invalid run cannot look like a product verdict.
- Inference: named-system and prose-length guidance works. Correction consolidation, grounded-question scoring, exact-two-agent enforcement, timestamp-safe orchestration, and confirmed-versus-pending routing remain broken.
- Unknown: whether a clean two-agent run reproduces the dialogue or product defects and whether hard isolation changes the result.
- Next product milestone: paused by founder request. When resumed, fix the r12 dialogue, product, and orchestration regressions before another bakery run or timesheets rotation.

## Current stage

Proof of concept.

## Next milestone

Wait for founder direction on invalid r12 dialogue, product, and orchestration regressions.
