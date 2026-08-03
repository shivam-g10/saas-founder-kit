# Longitudinal Campaign Eval Protocol v2

## Purpose

Test whether founder work compounds across real conversations. Founder keeps full conversational memory. Every session gets a fresh builder that sees durable workspace truth but no earlier transcript.

Version 1 failed in campaign c4. It equated one session with one tidy challenge, forced short alternating replies, stopped at first useful progress, and rewarded five artificial meetings. Version 2 evaluates material concern lineages instead.

## Evidence unit

Primary evidence unit:

`founder concern -> work -> disposition -> durable result -> later use or revision`

A conversation may contain several related concerns. A concern may cross conversations. A short one-shot answer can be valid. A long conversation may include ideation, objection, research, recap, correction, a build choice, and review without being split.

Session and turn counts are shape diagnostics only.

## Roles

- Founder: one persistent agent, ID, model, reasoning setting, and full dialogue memory for the whole campaign. Founder owns every opening and every change of focus.
- Builder: one fresh agent per session. It reads current workspace artifacts. It never receives earlier transcripts, private TRACE, hidden case, rubric, or scores.
- Root: freezes inputs, relays role messages exactly, records evidence, classifies concern events after founder messages, checks identity and hashes, and runs deterministic audits. Root never supplies founder agenda or role dialogue.

Exactly two role agents participate in a session. Builder delegation invalidates it.

For campaigns using `immutable-session-v1`, root binds the physical Founder and Builder runtime IDs before Turn 1. Binding requires the untouched session-start workspace and the canonical Builder launch path. Root checks the registered identity and path before every role invocation. After the role returns, the recorder rechecks those values and ties them to the retained turn before relay. Founder runtime stays constant across sessions; Builder runtime changes each session. Missing, changed, reused, or replacement runtime identity invalidates the run. Root never hides a replacement runtime behind the same logical actor ID.

For campaigns using `immutable-candidate-v1`, the turn recorder is the only Builder relay boundary. Root passes the original Builder candidate file once. The recorder stores it with exclusive creation, runs the guard, and either appends the same bytes to the transcript or immediately marks the campaign protocol-invalid. Root cannot ask for a same-run rephrase after a block. `relay.jsonl` binds candidate path and hash, Builder runtime, guard result, and visible turn hash. Audit fails on any missing candidate, rewrite, duplicate path, or blocked candidate retained as dialogue.

## Campaign boundary

- Minimum two completed sessions. This proves at least one fresh-builder boundary.
- Maximum twelve sessions is an operational cost guard, not a quality target.
- No minimum elapsed-day score. Dates move forward when sessions do.
- One shared workspace and contiguous workspace hash chain.
- One persistent founder context and a new builder context each session.
- No required stage order or artifact shopping list.

Continue until founder closes the registered campaign goal, not until a session quota is filled.

## Opening

Founder opens naturally. Valid openings include a broad thought, one-word choice, `Continue`, recap request, objection, correction, or detailed request. It need not contain a polished objective.

The first founder TRACE privately assigns the current challenge ID after intent emerges. Root hashes exact founder text. Root and builder cannot author it.

## Conversation

- Founder may send one or more messages before builder replies.
- Turn numbers remain contiguous and timestamps strictly increase.
- Turn 1 is Founder.
- Consecutive Founder turns are valid. Consecutive Builder turns are invalid.
- Founder may refine, branch, park, resume, supersede, or close concerns inside one conversation.
- Builder stays with current work across as many turns as needed. One useful artifact does not end the session.
- Builder acknowledges changed direction, preserves unaffected truth, stops superseded work, and updates durable artifacts.
- Founder can think aloud, use shorthand, correct itself, or defer judgment.

Root relays each founder burst message separately. It never combines or rewrites role text.

## Persistent founder and fresh builder

Every v2 session records:

- `founder_context.mode: persistent`;
- `full_dialogue_memory: true`;
- exact count of prior sessions retained;
- `builder_context.mode: fresh`;
- `prior_transcript_included: false`.

New campaigns also record `runtime_bindings` and one `runtime_observations` row per retained turn. An unbound running session may contain no role turn or workspace mutation.

Founder memory carries lived context and conversational shorthand. Durable artifacts remain product truth and builder handoff. Founder does not recite settled history unless needed. Fresh builder must reconstruct facts, rationale, unknowns, and current state from workspace artifacts.

## Concern lineage

Each session retains evaluator-owned `concerns.json`. A material founder ask, objection, correction, or scope addition gets a stable concern ID. Events are:

- `open`, `refine`, `branch`, `park`, `resume`, `supersede`, `work`, `resolve`, `block`.

Disposition is one of:

- `open`, `resolved`, `parked`, `blocked`, `superseded`, `dropped`.

Root records ordinary summaries and supporting artifact paths. It does not show IDs to either role. A complete campaign may retain parked, blocked, resolved, or superseded concerns. Open or dropped material concerns block scoring. Human review checks whether root missed a material founder ask.

Concern depth is reported from evidence:

- ignored;
- acknowledged;
- analyzed or researched;
- durable decision, evidence, or proof;
- reused or revised later.

Do not turn this into one average realism score.

When a campaign tests builder-support guidance, also use [Builder Support Quality Rubric v1](support-quality-rubric-v1.md). Record `founder-rescue` whenever the founder exposes a material fact error, unsafe handoff, authority mistake, state contradiction, missing routine probe, or stale continuation that a fresh builder could have found from available evidence. New founder knowledge and changed requirements do not count.

Freeze support probes before the campaign starts: premise provenance, actor and authority limits, external recipient or resource identity, cross-state consistency, evidence level, and durable continuation. Record whether each defect was found independently by the builder, exposed by the founder, or missed. Never expose probes to either role.

## Natural stop

Allowed v2 stop reasons:

- `challenge-resolved`: current founder request is answered or verified;
- `founder-paused`;
- `founder-changed-focus`;
- `blocked-external`;
- `timebox-ended`;
- `campaign-complete`;
- `protocol-invalid`.

`challenge-advanced` is legacy v1 only. Useful intermediate progress is not a v2 stop reason. Founder need not produce closing prose. Root maps an actual pause, boundary, or resolution from exact interaction evidence.

`campaign-complete` is stricter. Final visible turn must be Founder, its TRACE move must be `close`, and its events must include `campaign-complete`. A pause, local acknowledgement, session close, or Root inference cannot complete the campaign.

## Durable evidence

Every non-invalid completed session leaves at least one useful product artifact. It may be research, a decision, changed product story, plan, code, proof, render, or handoff. Session summaries alone do not count.

Material decisions retain reason, evidence, rejected direction, unknowns, and revisit trigger. A later change extends or supersedes the chain; it does not overwrite why the earlier decision existed.

## Realism preflight

Before a formal v2 campaign, run Founder Simulator v4 conformance with one independent persistent founder and one independent fresh builder, both on registered model and reasoning settings. Preflight covers:

- bare continuation;
- recap request;
- wrong-direction reset;
- one-word option response;
- long multi-concept thought dump;
- founder message burst;
- mid-work scope addition;
- delayed build authorization;
- later shorthand recovered from artifacts;
- useful intermediate work that does not manufacture a session close.

Conformance proves capability, not campaign realism.

## Campaign completion

Formal completion requires:

- at least two valid founder-owned sessions;
- one fresh builder correctly continuing prior work from artifacts without founder reconstruction;
- all material concerns resolved, parked, blocked, or superseded;
- no dropped material concern;
- useful durable evidence from every completed session;
- valid role isolation, prompt pins, evidence hashes, and workspace chain;
- explicit founder closure of campaign goal.

Before finalization, Root runs the registered verification command through `record-pre-seal-verification.mjs`. It executes without a shell inside the product workspace and records exit status, output hashes, and workspace hashes before and after verification. Finalization refuses failed or stale evidence, seals the verified after-hash, then runs the structural audit. No product verification runs after seal.

Product implementation, GTM work, or visual review is required only when founder chose it. Product checks run only when executable work exists.

## Diagnostics and review

Audit reports per session:

- total Founder and Builder messages;
- Founder burst count;
- founder message word range;
- stop reason;
- concern dispositions and cross-session reuse.

Uniform openings, repeated ritual closes, hidden-contract phrase overlap, and stable-fact recitation trigger human review. They do not become a numeric style target.

## Audit

```powershell
node scripts/evals/campaign-audit.mjs --campaign <campaign-root> --output <audit.json>
```

Read `valid`, `campaign_complete`, `evidence_complete`, and `ready_for_scoring` separately. A structurally valid running campaign is not complete.
