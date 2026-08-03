# Eval System

## Read first

- [Eval history](HISTORY.md): every tried version, plain result, next fix, and annotated transcript link
- `transcripts/`: one human-readable file per test with exact dialogue, actions, and notes

Do not start with `reports/`. Reports retain technical evidence and checker detail. History and annotated transcripts are the human entrypoint.

## What tests prove

Three gates serve different claims:

1. Micro regressions protect narrow behavior. Existing paired-agent runs, relay guard, conversation audit, and product checkers test one bounded interaction or implementation invariant.
2. Longitudinal campaigns test concern depth and continuity. One persistent founder retains full dialogue memory and may carry several concerns through one conversation or one concern across conversations. Every session gets a fresh builder with repository artifacts and no earlier transcript.
3. Real dogfood proves product value. A real founder ships a deployed SaaS and fresh agents resume from repository truth.

Synthetic runs never pass dogfood. A running campaign never counts as complete. Prompt-only pilots never prove causal kit lift.

## Core files

- [protocol.md](protocol.md): roles, isolation, interaction, evidence, and stop rules
- [campaign-protocol-v2.md](campaign-protocol-v2.md): current deep-conversation roles, concern lineage, workspace chain, and completion rules
- [campaign-rubric-v2.md](campaign-rubric-v2.md): current concern-depth, continuity, and founder-effort scoring
- [founder-realism-calibration.md](founder-realism-calibration.md): retained Planning and Prospector behavior used to calibrate simulator realism
- [founder-simulator-v2.md](founder-simulator-v2.md): founder behavior and private evidence contract
- [founder-simulator-v4.md](founder-simulator-v4.md): persistent dialogue memory, founder bursts, steering, and natural boundaries
- [bakery campaign v3](cases/001-bakery-preorder-sheets-campaign-v3.md): current itinerary-free longitudinal case
- [bakery founder contract v3](cases/001-bakery-preorder-sheets-campaign-founder-v3.md): current transcript-calibrated founder contract
- [bakery realism conformance v3](cases/001-bakery-preorder-sheets-campaign-founder-v3-conformance.md): current real-trace micro regressions
- [rubric-v2.md](rubric-v2.md): outcome and conversation metrics
- [support-quality-rubric-v1.md](support-quality-rubric-v1.md): builder truth, initiative, correctness, risk, evidence, and handoff quality
- [support-quality-probes-c6-v1.md](support-quality-probes-c6-v1.md): frozen evaluator checks for C6 failure classes
- [rotation.md](rotation.md): stable case and queued concepts
- `schemas/`: machine-readable campaign manifest, session, TRACE, and artifact contracts
- `cases/`: hidden founder briefs and acceptance criteria
- `contracts/`: neutral builder-visible runtime contracts
- `checkers/`: evaluator-owned executable checks
- `reports/`: technical evidence retained for audit

## Rules

- Exactly two role agents per arm: founder and builder.
- A campaign keeps one founder identity and uses one unique fresh builder per session.
- Founder authors every campaign opening and every later direction change.
- Founder context retains prior dialogue. Builder context stays fresh.
- Consecutive Founder messages are valid. Consecutive Builder messages are not.
- Fresh builders receive durable workspace artifacts, never prior transcripts.
- Builder delegation invalidates a campaign session.
- Founder never learns kit or evaluator mechanics.
- Exact transcript and material action log stay raw.
- Builder candidates pass through `record-campaign-turn.mjs`; blocked candidates invalidate immediately and cannot be rewritten.
- Campaign completion needs explicit Founder closure and passing pre-seal verification.
- Each run also gets one annotated transcript under `transcripts/`.
- Update [HISTORY.md](HISTORY.md) before another version or run.
- State evidence validity separately from product result.
- No separate LLM judge. Founder intent resolves product judgment; deterministic checks resolve mechanical behavior.
- Once founder behavior is conformant, freeze it while testing builder-support guidance. Count founder rescue as builder-support failure when routine available evidence could have exposed the issue.

## Start a campaign

```powershell
.\scripts\evals\new-campaign.ps1 `
  -CampaignPath <empty-campaign-directory> `
  -WorkspacePath <shared-product-workspace> `
  -KitBinaryPath <absolute-pinned-sfk-binary> `
  -CampaignId <campaign-id> `
  -FounderId <persistent-founder-id> `
  -BuilderId <fresh-session-1-builder-id>
```

Audit at every boundary:

```powershell
node scripts/evals/campaign-audit.mjs --campaign <campaign-directory> --output <audit.json>
```

Exit zero can mean structurally valid and still running. Read `campaign_complete`, `evidence_complete`, and `ready_for_scoring`.

Campaign setup, session append, and audit use one Node workspace fingerprint implementation. Inspect the same result directly with:

```powershell
node scripts/evals/workspace-fingerprint.mjs --workspace <shared-product-workspace>
```

Running and complete manifests require `workspace.fingerprint_algorithm: node-locale-en-v1` and a live workspace hash equal to `workspace.current_sha256`. A legacy campaign missing the algorithm remains retainable only as protocol-invalid evidence. Do not backfill or score it.

Audit raw founder realism conformance before campaign setup:

```powershell
node scripts/evals/campaign-founder-realism-audit.mjs --input <raw-result.json> --output <audit.json>
```

Legacy Founder Simulator v3 fact conformance remains available:

```powershell
node scripts/evals/campaign-founder-conformance-audit.mjs --input <raw-result.json> --output <audit.json>
```

After a completed session, append exactly one fresh session:

```powershell
.\scripts\evals\new-campaign-session.ps1 `
  -CampaignPath <campaign-directory> `
  -BuilderId <new-builder-id> `
  -SimulatedDate <later-yyyy-mm-dd>
```

The helper reuses founder identity, persistent-memory declaration, and kit pin from the manifest. It refuses an existing running session, reused builder, decreasing date, maximum session count, binary drift, workspace drift, and terminal campaigns.

Record every role turn through one boundary. For Builder turns, `--message-file` is the untouched candidate. Under `immutable-candidate-v1`, recorder stores it, runs the relay guard, and either retains exact bytes or invalidates campaign:

```powershell
node scripts/evals/record-campaign-turn.mjs `
  --campaign <campaign-directory> `
  --role Builder `
  --message-file <raw-builder-message.txt> `
  --builder-evidence-file <private-builder-evidence.json> `
  --runtime-id <registered-builder-runtime> `
  --workspace-launch-path <shared-product-workspace> `
  --timestamp <iso-8601-utc>
```

Before campaign completion, run all product checks before seal:

```powershell
node scripts/evals/record-pre-seal-verification.mjs `
  --campaign <campaign-directory> `
  --command-file <verification-command.json>
```

Command file contains only `executable`, string-array `args`, and workspace-relative `cwd`. Then finalize. Final Founder TRACE must use `conversation_move: close` and event `campaign-complete`:

```powershell
.\scripts\evals\finalize-campaign-session.ps1 `
  -CampaignPath <campaign-directory> `
  -ChallengeMessage <exact-session-opening-message> `
  -ChallengeId <challenge-id> `
  -StopReason campaign-complete `
  -CompleteCampaign
```
