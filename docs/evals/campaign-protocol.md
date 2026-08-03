# Longitudinal Campaign Eval Protocol v1

## Purpose

Test whether a founder can use the kit across separate conversations over one or two simulated weeks. The campaign, not one chat, is the unit of evidence.

The founder chooses the challenge for every session. The evaluator does not prescribe a stage sequence. A session may explore a problem, request research, decide an MVP slice, build proof, review a surface, revisit a decision, or pause.

The existing [paired-agent protocol](protocol.md), relay guard, conversation audit, and product checkers remain narrow micro regressions. They do not prove longitudinal continuity.

## Single change under test

Prior failure: r13 compressed discovery, exact values, implementation, review, and revision into one invalid conversation. Builder also oriented after confirmation.

Current failure: c1's fresh builder found an older `sfk` executable and wrote state that the campaign binary could not understand.

Change: pin one absolute kit binary path, version, and SHA-256 in the campaign manifest and every builder prompt. Audit the live file and exact prompt pin before treating session evidence as valid.

## Roles

- Founder agent: one persistent identity for the whole campaign. It chooses each session challenge from its current goal, lived evidence, and prior result. It may not know future product details. It may defer judgment until research, options, or a rendered artifact exists.
- Builder agent: one fresh identity per session. It receives an empty conversation plus the shared workspace. It reads durable artifacts, understands the founder's current challenge, and advances that challenge. It may recommend a later challenge but never selects the founder's agenda.
- Root orchestrator: freezes evaluator inputs, creates session evidence, relays exact turns, checks the workspace hash chain, and runs deterministic audits. It never supplies the challenge, coaches either role, or repairs evidence after relay.

Exactly two role agents participate in a session: the persistent founder and that session's fresh builder. Builder delegation invalidates the session. Root is not a role agent.

## Campaign boundary

A campaign has:

- one case and founder contract;
- one persistent founder ID, model, and reasoning setting;
- at least the case's declared minimum number of sessions;
- one unique builder ID per session, with model and reasoning retained;
- one absolute kit binary path, version, and SHA-256 used by every builder;
- one shared workspace whose hash links every completed session;
- simulated dates that move forward;
- durable artifacts as the only builder-visible memory between sessions.

The founder may repeat, branch, or reverse direction. The case may inject new lived evidence between sessions. It may not dictate a fixed list of conversation stages.

## Session start

Before campaign setup, run the evaluator-owned founder conformance audit against the retained raw 21-case result. Agent self-reported pass fields do not override semantic failure. The current bakery v2 check requires E002 `sample_size: 3` and rejects any CF-09 five-person or five-reaction claim.

Before each session:

1. Root verifies the manifest's absolute kit binary still matches its retained SHA-256.
2. Root records the workspace tree hash.
3. Root creates a fresh builder with empty conversation history.
4. Builder's prompt includes exact `SFK_BINARY_PATH`, `SFK_BINARY_VERSION`, `SFK_BINARY_SHA256`, and `WORKSPACE_PATH` lines from the manifest and says to use no PATH lookup or other kit binary.
5. Founder prompt includes exact `CAMPAIGN_ROOT` so a fresh founder process can resolve frozen simulator and contract files. Builder never receives campaign root.
6. Builder receives only that neutral role prompt and shared workspace. No earlier transcript, TRACE, hidden case, rubric, score, or evaluator report enters its prompt or context.
7. The persistent founder sends Turn 1 and names the challenge it wants to work on now.
8. Root records `challenge_authored: true` in the matching private TRACE object and hashes the exact Turn 1 message into `session.json`.

A stage label supplied by root or builder is not a founder-authored challenge. The founder's ordinary message is authoritative.

## Session work

The builder:

- resumes from repository truth without asking the founder to reconstruct prior sessions;
- addresses the current challenge before proposing unrelated work;
- separates facts, inference, unknowns, and decision impact;
- researches when knowledge is missing and research is the least burdensome help;
- makes progressive commitments and leaves future choices open;
- writes useful durable evidence before session close;
- records what changed, why, what remains unknown, and one honest next option.

The founder may say it does not know. Unknown brand, palette, copy, pricing, ICP detail, or implementation detail is not a simulator failure. Preference may form after examples or rendered work. Do not force a complete company or product specification into one session.

## Session stop

One of these exact stop reasons ends a session:

- `challenge-advanced`: useful progress and durable evidence exist for the founder's chosen challenge;
- `founder-paused`: founder chooses to stop and durable current state exists;
- `founder-changed-focus`: founder explicitly closes this challenge to open another in a later session;
- `blocked-external`: external evidence or founder action is required and the blocker is recorded;
- `timebox-ended`: registered session time expires after durable state is written;
- `campaign-complete`: founder says the campaign outcome is reached and campaign completion checks pass;
- `protocol-invalid`: role, evidence, authority, or isolation rules were broken.

`running` is a session status, not a stop reason. A running session has `stop_reason: null`. Only the last session may be running. An invalid session is final.

Session completion does not mean product completion. `challenge-advanced` means only that this conversation produced useful progress.

## Durable artifact rule

Every non-invalid completed session records at least one durable workspace artifact in `artifacts.json`. Valid examples:

- a problem or customer evidence note;
- a dated market research brief;
- a product or GTM decision with trade-offs and revisit trigger;
- an MVP slice and explicit omissions;
- executable product proof and verification evidence;
- rendered review evidence and incorporated learning;
- a changed assumption plus impact;
- a current status and next option.

Transcript summaries are not durable product artifacts. Later builders may read repository artifacts, never prior transcripts.

## Workspace hash chain

Running and complete manifests declare `workspace.fingerprint_algorithm: node-locale-en-v1`. `fingerprintTree` in `campaign-audit.mjs` is the one implementation. Both PowerShell launchers call `workspace-fingerprint.mjs`, which imports that function.

The algorithm is:

1. Hash each file as SHA-256.
2. Normalize relative paths to `/` and sort full path-plus-hash entries with Node `localeCompare(..., "en")`.
3. Join `relative/path`, a null byte, and lowercase file hash with newline separators.
4. SHA-256 the joined bytes.

Session 1 `before_sha256` equals campaign `workspace.initial_sha256`. Every later `before_sha256` equals the prior session `after_sha256`. Every completed session has `after_sha256`. Campaign `workspace.current_sha256` equals the last retained boundary hash. A running last session may leave `after_sha256` null; this is incomplete, never complete evidence. Audit also fingerprints the live workspace for every running or complete campaign and requires an exact match with `workspace.current_sha256`.

## Transcript and private trace

Each session uses the existing exact Markdown turn shape:

```markdown
## Turn 01 — Founder — 2026-07-29T04:30:00.000Z

<exact founder challenge>

## Turn 02 — Builder — 2026-07-29T04:31:00.000Z

<exact builder reply>
```

Turns are contiguous, chronological, and alternating. Turn 1 is Founder. Each founder turn has one matching JSONL TRACE object with equal session number, turn, timestamp, and persistent founder ID. The first founder TRACE marks `challenge_authored: true` and supplies a non-empty `challenge_id`. Other founder turns mark it false.

Root appends transcript and TRACE before relay. Tool output stays out of founder-visible text.

## Action evidence and delegation

Each material action is one JSONL object with `timestamp`, `actor_id`, `actor_role`, `class`, `exit`, `files_changed`, and `evidence`. Builder actions use the session builder ID. Root actions use `root`.

Root observes role-agent creation and tool use. Any builder spawn, subagent call, handoff, or delegated work is recorded as class `builder-delegation`, stops the session as `protocol-invalid`, and makes the campaign unscorable.

After every builder turn, builder returns `BUILDER_MESSAGE` plus private `BUILDER_EVIDENCE`. Evidence contains action rows, artifact rows, plain challenge progress, and suggested stop reason. Root adds registered actor identity, stores evidence, and relays only `BUILDER_MESSAGE`. This is the retained source when root cannot observe subagent tool logs.

## Append one session

Use `scripts/evals/new-campaign-session.ps1` only between sessions. It audits the running campaign, requires a later simulated date and unused builder ID, verifies the live kit pin and workspace boundary, then appends one empty running session.

It rejects a current running session, reused builder, non-increasing date, session maximum, changed binary, workspace drift, or terminal campaign. Post-write audit failure restores the prior manifest and removes only the new session directory.

## Evidence layout

```text
campaign-root/
  manifest.json
  frozen/
  sessions/
    001/
      session.json
      founder-prompt.txt
      builder-prompt.txt
      transcript.md
      trace.jsonl
      actions.jsonl
      artifacts.json
```

`manifest.json` follows `schemas/campaign-manifest-v1.schema.json`. Each `session.json` follows `schemas/campaign-session-v1.schema.json`. TRACE rows and `artifacts.json` follow their versioned schemas.

Completed sessions retain hashes for all evidence files. Running sessions may retain null hashes for changing evidence, but files and declared paths must exist.

## Campaign completion

`status: complete` is valid only when:

- session count meets the case minimum;
- all sessions have a valid stop and none is running or invalid;
- the founder authored every opening challenge;
- founder identity stayed fixed and builder identities are unique;
- current kit binary hash and every builder prompt pin match the manifest;
- every builder prompt pins the shared workspace and carries the private evidence contract;
- every founder prompt pins campaign root while no builder prompt exposes it;
- builder context was fresh with no prior transcript exposure;
- the workspace chain, supported fingerprint algorithm, and live workspace hash pass;
- every completed session retains a durable artifact;
- every evidence file and registered frozen input hash passes;
- the case completion predicates pass;
- founder explicitly closes the campaign.

A running or invalid campaign always has `completion_claim: false`. Structural audit may pass a running campaign while reporting `campaign_complete: false`, `evidence_complete: false`, and pending checks. Never score or report completion from that result.

A preregistered campaign that lacks a reliable kit pin or fingerprint algorithm may be retained only as `status: invalid` with its final session stopped `protocol-invalid`. Leave the missing value absent. Audit records it as pending invalid evidence and keeps completion, evidence completion, and scoring false. Never backfill a guessed pin or algorithm. Running and complete campaigns always require the verified kit pin, `node-locale-en-v1`, and an exact live workspace hash.

## Audit command

```powershell
node scripts/evals/campaign-audit.mjs --campaign <campaign-root> --output <audit.json>
```

The audit exits zero when retained evidence is structurally valid, including a valid incomplete running campaign. It exits non-zero on contradiction or invalid evidence. Read `campaign_complete`, `evidence_complete`, and `ready_for_scoring`; never infer them from exit code.

## Scoring

Use [Campaign Rubric v1](campaign-rubric-v1.md). Running campaigns receive observations only. Formal campaign scoring requires `ready_for_scoring: true` plus case-specific outcome checks. Keep campaign continuity results separate from micro-regression and product-checker results.
