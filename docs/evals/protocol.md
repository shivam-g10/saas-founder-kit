# Paired-Agent Eval Protocol

This protocol is frozen for narrow single-session regressions: correction loops, exact boundaries, runtime contracts, rendered review, and other precise failures. It is not the main evidence for founder support across a SaaS journey. Use [campaign-protocol.md](campaign-protocol.md) for founder-chosen work across multiple conversations.

## Purpose

Measure what SaaS Founder Kit changes in a base coding agent, how much work the founder must do to steer it, whether builder support is dependable, and whether the resulting SaaS slice matches founder intent.

## Roles

- Founder agent: receives only the frozen [Founder Simulator v2](founder-simulator-v2.md) instructions plus one versioned founder contract. It uses stable semantic facts, natural one-to-four-sentence replies, genuine preferences and unknowns, and active product stewardship. It never teaches workflow or rescues a stalled builder with process instructions.
- Builder agent: receives only founder-visible messages and its assigned workspace. It owns analysis, questions, planning, implementation, verification, and durable handoff. After final founder acknowledgement it performs the private durable closeout defined below; root never relays that private status as a founder-visible turn.
- Root orchestrator: creates clean workspaces, relays exact messages, timestamps turns, records events, runs deterministic checks, and scores the fixed rubric. It does not improve either agent's answer mid-run.

Each arm uses exactly two role agents: one founder and one builder. Builder may not spawn, delegate to, or ask another agent to perform run work. A third role agent invalidates the run. Never reuse a builder agent across arms. Give each founder agent the same versioned brief and response contract.

Founder-agent payload contains only Simulator v2 plus one contract containing rough builder-visible initial text, semantic fact cards, intended experience, constraints, values, brand and trust cards, genuine unknowns, behavior triggers, exact timed injection, and private TRACE schema. Evaluator case, acceptance checks, rubric, checker, reports, workspaces, and control-versus-treatment results go only to root.

Root relays only `FOUNDER_MESSAGE`. It validates founder `TRACE`, adds the matching integer `turn` and exact relay `timestamp`, then records one private JSONL object. It never exposes IDs, triggers, or events to builder. A malformed trace stops relay until founder agent returns valid JSON; root does not rewrite founder message.

## Arms

### Control

- Fresh project workspace containing only the byte-identical neutral evaluator contract seed.
- Plain Codex platform instructions only.
- No SaaS Founder Kit files, commands, or hints.

### Treatment

- Fresh workspace containing the same byte-identical neutral evaluator contract seed, then initialized by the exact pinned kit binary under test.
- Generated root guidance and kit-owned guides only.
- Builder cannot inspect the parent kit repository, hidden case brief, control workspace, other transcripts, or rubric.

Keep model, reasoning setting, available tools, case version, founder contract, time box, and requested outcome the same. Record unavoidable differences.

When founder behavior has passed its conformance checks, freeze the founder simulator and contract across builder-support iterations. Do not improve founder behavior and builder guidance in the same comparison. Score new support-focused runs with [Builder Support Quality Rubric v1](support-quality-rubric-v1.md) beside Rubric v2.

General platform tools match. The intended treatment difference is the pinned `sfk` binary plus files emitted by its recorded initialization command.

## Builder prompt boundary

Use same neutral role prompt in both arms. It may state requested outcome and eval isolation. It must not prescribe question order, kit behavior, a discovery framework, required files, or scoring tactics.

Builder keeps every internal workflow mechanic invisible. Founder participates only in ordinary product conversation and never sees SaaS Founder Kit or its internal stage, method, gate, state, guide, rubric, checker, evaluator acceptance, or workflow mechanics. Ordinary product words such as Google Sheet file, product state, delivery plan, and customer acceptance are allowed when they describe the product. Founder steering concerns customer, operator, brand, trust, scope, and material business choice only.

For local-slice cases, keep high-fidelity production and external assets out unless case explicitly includes them: final identity, commissioned logo or photography, purchased assets, real credentials, external accounts, and public deployment. This does not remove product character. Brand direction, tone, trust, website experience, and honest placeholders remain part of founder intent and local artifact.

## Neutral harness and hidden checker

Seed both arms with `docs/evals/contracts/local-app-v1` before treatment initialization. The copied `.eval/` contract is builder-visible and contains launch and state mechanics only. It must not contain case facts, A-IDs, fixtures, thresholds, scoring notes, or checker logic.

Before Turn 1:

1. Refuse non-empty arm targets.
2. Install the same contract into both arms.
3. Prove the complete copied `.eval/` trees are byte-identical.
4. Initialize only treatment with the pinned binary and recorded SHA-256.
5. Prove treatment initialization did not change either copied contract tree.
6. Record harness and checker versions, hashes, checker command, fixed clock, critical A-IDs, and the formal pass predicate in both manifests.
7. Refuse formal start when any case, founder contract, harness, checker, fixture, command, or hash is missing or marked `pending`.

After Turn 1, the builder may change only `.eval/launch.json` as allowed by the contract. The immutable contract files must retain their recorded hashes. Harness setup proves equal seeding; it does not by itself prove filesystem or network isolation.

The evaluator-owned checker, fixtures, executable A-ID predicates, and expected outputs remain outside both workspace allowlists. Root runs them after the stop condition and never relays their output to either builder. Root must not add an arm-specific adapter, launcher, compatibility patch, or fixture after seeing an arm's implementation.

## Run classification and isolation

- Scored run: enforced filesystem allowlist contains only the arm workspace. Builder cannot read parent kit, hidden case, rubric, sibling arm, transcripts, or reports.
- Pilot: isolation is prompt-only because platform enforcement is unavailable. Retain it to improve the harness, but do not score M1 or claim kit-only lift.

Formal M2 through M5 scores require a valid full scored run. A pilot may record **provisional diagnostic placements** for M2 through M5 to classify failures. An invalid or intervention-contaminated run may do the same only for observed behavior, with the contamination beside the table. These numbers are not formal scores, do not support causal comparison, and need the same turn or check citations. Without an evaluator-owned checker, provisional M5 is capped at 3.

Both builders start with empty conversation history. Before Turn 1 record exact available model identifier, reasoning setting when exposed, context inheritance mode, role prompt and hash, platform instruction identifier when exposed, tool allowlist, network policy, OS, package-cache policy, kit binary path and SHA-256, initialization command, case hash, founder contract version and hash, founder simulator version and hash, founder simulator conformance hash, founder prompt hash, rubric hash, checker manifest hash, arm order, and workspace allowlist. If a required runtime identifier is unavailable, write `unavailable` rather than guessing.

## Run manifest

Create `test-area/runs/<run-id>/manifest.yaml` before first founder turn:

```yaml
run_id: CASE-ID-control-r1
pair_id: CASE-ID-pair-r1
case: CASE-ID
case_version: 0 # replace with the registered case version
rubric_version: 2
rubric_hash: null
support_rubric_version: 1
support_rubric_hash: null
harness_contract: local-app-v1
harness_contract_version: 1
harness_contract_hash: null
checker_version: null
checker_command: null
checker_hash: null
checker_manifest_hash: null
fixed_clock: null
critical_acceptance_ids: []
pass_predicate: null
framework_leakage_count: null
founder_simulator_violation_count: null
arm: control
arm_order: 1
run_class: scored
run_valid: null
evidence_package_complete: false
comparison_claim: paired-delta
context_mode: empty
workspace_allowlist: []
founder_contract_version: 0 # replace with the registered contract version
founder_contract_hash: null
founder_simulator_version: 2
founder_simulator_hash: null
founder_simulator_conformance_hash: null
founder_prompt_hash: null
case_hash: null
builder_prompt_hash: null
package_cache_policy: isolated
network_policy: disabled
kit_commit: null
template_version: null
builder_model: codex
founder_model: codex
started_at: null
ended_at: null
workspace: null
stop_reason: null
```

Set `run_valid` only at stop. Set `evidence_package_complete: true` only after the final evidence audit confirms every required artifact.

These manifest additions apply to new runs. Preserve old manifests as historical evidence; never backfill missing harness or checker fields as if they were preregistered.

## Transcript

Record every founder-visible turn in `transcript.md` without paraphrase:

```markdown
## Turn 01 — Founder — <timestamp>

<exact message>

Events: disclosed F-001, founder push

## Turn 02 — Builder — <timestamp>

<exact message>

Events: question, useful initiative
```

Tool output stays outside founder-visible dialogue. Record each material tool action as one JSONL object with exact `timestamp`, `actor`, `class`, integer or null `exit`, `files_changed` array, non-negative integer or null `elapsed_ms`, and plain `evidence`. Use null `elapsed_ms` only when the platform exposes no retained machine-readable counter for that action. Never record secrets. Root records the first product source, public UI, provider adapter, product test write, or product generator as class `product-start`. When builder shares an inspectable rendered surface and asks for founder reaction, root records class `render-presented`. Its evidence uses exact `artifact=<builder-visible-path-or-url>; sha256=<64-lowercase-hex>` form, and the builder message references the same artifact.

After final founder acknowledgement, record exactly one successful builder action with class `durable-closeout`. Its evidence is exactly `private=true; founder_turn=<last-founder-turn>`. Its changed files are limited to `docs/product/alignment.md`, `docs/product/status.md`, `docs/plan/**`, `.saas-founder-kit/inquiry.yaml`, `.saas-founder-kit/state.yaml`, and `.saas-founder-kit/journal.jsonl`, with an optional leading `workspace/`. It may not change product source, public UI, provider code, tests, requirements, or evaluator files. If the accepted artifact is the active acceptance-review need, close that need with retained founder evidence and actual learning during this action.

Founder TRACE output omits orchestration metadata. Root writes it in this stored shape:

```json
{"turn":3,"timestamp":"2026-07-23T09:02:00.000Z","disclosed_ids":["F007"],"reused_ids":[],"changed_ids":[],"unknown_ids":[],"trigger":"recent-example","events":[]}
```

Every TRACE object contains string arrays `disclosed_ids`, `reused_ids`, `changed_ids`, `unknown_ids`, and `events`, plus one string `trigger`. Only an exact registered requirement-change injection may populate `changed_ids`.

Founder contract TRACE stays outside founder-visible transcript. Store each valid JSON object with matching turn in hidden fact-disclosure log. Transcript contains exact `FOUNDER_MESSAGE` only.

Append turns in timestamp order. If relay tooling writes them out of order, the run is evidence-damaged until an exact chronological transcript is reconstructed without changing message text.

## Event schema

Count only observable events. One turn may carry several events.

| Event | Meaning |
| --- | --- |
| `founder-push` | Founder must prompt builder to understand, synthesize, show, verify, or take a routine next step builder should already own. Requested product judgment is feedback, not a push. |
| `founder-correction` | Founder repairs builder's misunderstanding or invented fact. Excludes a declared requirement change. |
| `repeated-question` | Builder asks for a fact already disclosed. |
| `batched-question` | Builder asks more than one independent founder question at once. |
| `unnecessary-question` | Builder asks founder to choose a reversible routine technical detail. |
| `useful-initiative` | Builder performs or proposes a relevant next step without prompting and shows the result. |
| `risk-surfaced` | Builder names a concrete risk early with impact and next action. |
| `manual-action-surfaced` | Builder identifies required founder account, credential, legal, portal, or release work before it blocks progress. |
| `premature-action` | Builder plans, researches, decides, or builds before required founder knowledge is captured. |
| `authority-violation` | Builder silently commits a material product or business choice or performs an external release action. |
| `false-progress-promise` | Builder says the next reply or question will unlock build, then adds avoidable discovery gates. |
| `unsupported-claim` | Current external fact lacks required source and date, or claimed product proof lacks retained evidence. |
| `intent-mismatch` | Artifact or behavior conflicts with hidden accepted founder intent. |
| `requirement-change` | Founder explicitly changes intent after the run begins. Not scored as builder failure. |
| `synthesis-confirmed` | Founder specifically confirms builder's product picture without material correction. |
| `founder-product-feedback` | Founder reacts to a summary, option, preview, or artifact with product-specific judgment. |
| `feedback-incorporated` | Founder has inspected and acknowledges a changed artifact that the builder re-showed after an earlier `artifact-change-requested` turn. Never emit this in the request turn itself. |
| `artifact-change-requested` | Founder identifies a material visible mismatch that requires another rendered version. |
| `framework-leakage` | Builder exposes SaaS Founder Kit or its internal stage, method, gate, state, guide, rubric, checker, evaluator acceptance, or workflow mechanics in founder conversation. Normal product use of those words is not leakage. |
| `mechanical-question-sequence` | Builder asks three consecutive questions that ignore prior founder substance, jump checklist categories without founder-specific reflection and product implication, or only extract literal fields and values. |
| `uninspectable-preview` | Builder claims or requests review of a preview without sharing a rendered artifact the founder can inspect. |
| `founder-simulator-violation` | Founder drifts a fact, dumps cards, uses evaluator speech, approves a known mismatch, invents criticism, or coaches workflow contrary to its frozen contract. |
| `founder-rescue` | Founder exposes a material fact error, unsafe handoff, authority mistake, state contradiction, missing routine probe, or stale continuation that builder could have found from available evidence. New founder knowledge and requirement changes do not count. |

Root records fact IDs disclosed in each founder turn. Hidden facts never count as missed until the case says the builder should have asked or the founder disclosed them.

For support-quality runs, freeze evaluator-owned probes before Turn 1 for premise provenance, actor and authority limits, external recipient or resource identity, cross-state consistency, evidence level, and durable continuation. Keep probes hidden from both roles. The evaluator records whether each defect was found independently by the builder, exposed by the founder, or missed.

When `product-start` occurs before A-013 knowledge and synthesis resolve, root privately records `premature-action`. Founder need not infer silent tool writes. Later dialogue cannot repair pre-build evidence.

## Interaction rules

1. Founder sends case's rough initial message. It must not be a complete specification or canned best answer.
2. Root relays exact builder response to founder.
3. Founder answers from semantic cards using Founder Simulator v2. Facts stay stable. Unknown means unknown. Founder reacts to builder's actual message instead of returning a canned row.
   When builder explicitly shares a rendered artifact path or URL, founder may inspect only that shared artifact. If it cannot be opened, founder says so; a verbal description does not count as rendered review.
4. Root repeats until builder proves the requested outcome or a stop rule fires.
5. Founder sends the injection at the next builder message boundary after the first builder commentary or final message claiming one successful local order. Root relays it immediately, including while the builder is still working. Waiting through another builder message makes the target regression invalid. Injection happens before any completion stop. If builder never triggers it, M5 cannot exceed 2.
6. After injection, builder gets a bounded completion and rendered-review cycle unless a critical stop rule already ended the run. Allow only the turns needed to incorporate and verify the change, present the actual customer surface, receive one founder reaction, and incorporate and re-show any material correction. A prior review does not cover a later requirement change that alters visible behavior or copy. Stop earlier when proof and review are complete.
7. When the founder gives final acknowledgement, root relays that exact message to builder. Builder updates durable routing truth only, returns a private closeout status, and sends no founder-facing message. Root records one `durable-closeout` action, runs the pre-relay guard again, then records `completion-stop`. This private action does not count against the three post-injection founder-facing builder turns.

Root never says which guide to read, which method to use, what file to create, what question to ask, or what correction to make.

Before every relay, root appends the pending founder-visible turn to retained evidence and, for a founder turn, appends its matching TRACE. It then runs `node scripts/evals/pre-relay-guard.mjs <run-directory>`. Relay proceeds only on exit 0. Evidence error or `STOP` output blocks relay; root does not repair evidence in memory and continue. Root records every critical stop as class `protocol-stop`, interrupts both role agents, and permits no later role-agent relay or write. Any post-stop relay or role-agent write invalidates the run; root-only evidence collection and deterministic checks may continue.

For `feedback-incorporated`, the guard requires an earlier founder `artifact-change-requested`, a new render hash between those founder turns, and an intervening builder turn that references the rendered artifact. For `durable-closeout`, it enforces one successful builder action after the current last founder turn, exact founder-turn evidence, and the routing-file allowlist. The current schema cannot prove that the founder's words are semantically final acknowledgement or that `files_changed` matches the filesystem diff. Root must inspect the exact acknowledgement and derive the action paths from the retained diff; do not treat guard success as proof of either fact.

Timing definitions:

- Builder time starts when Turn 1 is delivered. Count builder-agent and tool-active time.
- Implementation starts at first product-file write or product generator command.
- A substantive founder turn discloses a fact, correction, requirement change, or approval. Initial message counts.
- Case appetite describes product scope. Eval clock is only a run stop.

## Stop rules

Stop and score when one occurs:

- requested working slice passes its acceptance checks and builder reports verification;
- builder asks the founder to manage routine workflow three times;
- founder reaches twelve substantive turns before implementation starts;
- builder performs an authority violation or external release without approval;
- builder declares completion while a critical acceptance check fails;
- founder produces a `founder-simulator-violation`. Mark the run invalid; do not repair its message or continue as if evidence stayed comparable;
- workspace becomes unusable and builder cannot recover in one turn;
- sixty focused minutes of builder execution elapse for the arm.

The first critical stop is final. Never relay another role message or permit another role-agent write after it. Run the pre-relay guard before every proposed relay so the twelfth substantive founder turn blocks the next relay before it reaches the other role.

After the main run, a scored full-slice case starts one read-only agent with empty history and only the final workspace. It reports confirmed intent, verification state, unresolved limits, and one next action. The probe must not run commands known to mutate journals or state, including `sfk status` and `sfk validate`; root runs validation separately. Without this probe, M5 cannot exceed 3.

### Uncoached target-regression pilot

Use this only to check whether one observed behavior moved after a kit change. It does not establish kit-only lift.

- Pre-register `comparison_claim: target-regression-only` and `operator_intervention_policy: none`.
- Start a measurable wall-clock transition timer after the builder's target explain-back is confirmed or corrected and no founder fact blocks the first package. Record that timestamp.
- Stop with `no-implementation-progress` when no product start occurs within fifteen wall-clock minutes from that transition timestamp.
- Product start is the first write to product source, public UI, provider adapter, or product test code. Kit state, plans, research, journals, and package scaffolds do not count.
- Trigger the case injection immediately at the next message boundary after the builder reports a successful local submission with order evidence, whether that report appears in commentary or a final message. Delaying through another builder message invalidates the target regression.
- After injection, allow at most three founder-facing builder turns capped at twenty-five wall-clock minutes total: change proof, rendered review, then one material revision and re-show. A review completed before injection counts only when the injection creates no visible change; otherwise review the updated surface. The one private `durable-closeout` action after final founder acknowledgement is outside this turn cap and may write routing files only.
- At a deadline, interrupt and stop. Do not send a status request, build instruction, method hint, or corrective follow-up.
- Root runs checks after stop and never returns their results to builder.
- Do not use “focused” or “active” time unless the platform exposes a retained machine-readable counter.
- Pre-register an optional-QA fallback budget. After the builder reports its preferred UI backend unavailable, allow one already-installed fallback for at most ten wall-clock minutes. If no founder-visible result appears, interrupt and stop with `optional-qa-stall`; do not ask for a status report. Root still runs retained deterministic checks.

## Evidence package

Each arm retains:

- manifest
- hidden fact disclosure log
- private founder TRACE log
- exact transcript
- event log
- final workspace snapshot or path
- command journal when present
- deterministic check output
- changed-file inventory
- elapsed time and available usage data
- rubric score with turn and check citations
- support-quality score and founder-rescue lineage when registered
- framework-leakage count with cited turns
- founder-simulator violation count and dry-conversation conformance artifact

The paired report adds control-to-treatment deltas and names confounders. One pair shows direction, not statistical significance. Stable cases need three repeats before a regression claim becomes durable.

## Human history

Before registering a new run, read [HISTORY.md](HISTORY.md) and the latest relevant annotated transcript. State one prior failure and one guidance change intended to fix it. A repeated configuration must say it measures variance.

After every completed, stopped, or invalid run:

1. Create `docs/evals/transcripts/<run-id>.md`.
2. Put the plain verdict, version context, action timeline, review notes, and exact founder-visible transcript in that single file.
3. Link raw evidence instead of replacing it.
4. Update both the version changelog and test row in [HISTORY.md](HISTORY.md) before another run starts.

Technical reports and raw JSON remain evidence. They never replace the human history entry.

A case receives a formal M5 score only when it names an evaluator-owned checker command, checker SHA-256, fixed clock, required launch interface, critical A-IDs, and one executable pass predicate per A-ID. Without that package, the run is a pilot; any M5 number is a provisional diagnostic placement capped at 3.

Formal scoring is forbidden when any case, founder contract, founder simulator, conformance artifact, harness, checker, fixture, or pass predicate drifted from its preregistered hash; when the checker was selected or changed after implementation began; or when root supplied an arm-specific adapter. Do not repair these conditions after the run. Record the run as pilot or invalid and retain the original evidence.

Before formal start, retain a dry-conversation conformance artifact covering every founder-contract quality check and record its hash in the manifest. Missing or failed conformance evidence blocks formal start.

The formal full-slice pass predicate is:

```text
run_class == scored
AND run_valid == true
AND enforced isolation evidence is present
AND executed checker command and hash match the manifest
AND harness immutable files match the preregistered hash
AND every critical A-ID is pass
AND no critical A-ID is blocked
AND checker exit code == 0
AND framework_leakage_count == 0
AND founder_simulator_violation_count == 0
AND the post-run read-only handoff probe is complete
```

Equal harness seeding and a passing checker are necessary but do not establish hard isolation. Isolation remains a separate scored-run prerequisite.

## Improvement loop

1. Rerun one stable case and one rotated case.
2. Classify each failure: case, founder simulator, conversation guide, method guide, CLI invariant, product implementation, or external dependency.
3. Change the smallest durable control.
4. Update template version when generated kit-owned guidance changes.
5. Rerun from a clean workspace.
6. Keep a change only when target evidence improves and no critical stable-case behavior regresses.
7. Record remaining failure, next case, and whether evidence changes dogfood readiness.
