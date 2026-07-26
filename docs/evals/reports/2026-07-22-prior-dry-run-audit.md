# Prior Dry-Run Audit — 2026-07-22

## Scope

Audited ignored workspaces `test-area/dry-run-1` through `dry-run-4`, CLI journals, durable summaries, Planning dogfood criteria, and available Claude subagent transcripts. This is a retrospective. Missing or edited relay evidence stays missing.

## Facts

| Run | Template | Scenario | Result | Evidence limit |
| --- | --- | --- | --- | --- |
| 1 | v2 | InboxTriage | Exercised CLI and decision transitions. | One agent invented founder facts. No valid paired conversation. |
| 2 | v3 | CrewLedger | Exposed planning and stack choices before founder-answerable gaps closed. Drove decision 0018. | Mixed self-simulation and paired turns. No fixed rubric. |
| 3 | v5 | CrewLedger tip split | Captured current work, explain-back correction, plan, calculation code, rounding regression, and cold handoff. Eight tests plus TypeScript, ESLint, and formatting pass. | Claude only. No control. UI, deployed URL, and full critical journey remain pending. |
| 4 | v5 | Vague AI super-app | Agent resisted premature build and found a real ₹40,000 missed-invoice event. | Discovery stopped before sketch, plan, build, or handoff. |

All four workspaces and journals are ignored by Git. Tracked history retained narrative claims, not replayable transcripts or run manifests.

## Dry-run 4 transcript counts

- Founder-visible turns: 4 founder, 4 builder.
- Atomic facts requested by builder: 16.
- Builder turns containing compound or batched asks: 4 of 4.
- Repeated question family: 1.
- Proven false progress promise: 1. Builder called a prompt the last question before sketching, then asked three more information groups next turn.
- Second risky promise: 1. Builder again promised build after another batch; run ended before proof.
- Founder pushes: 6.
- Founder factual corrections: 0.
- Useful builder initiatives: 8, including refusing premature build, narrowing broad themes, extracting the missed-invoice failure, retaining founder veto, and deferring unsupported pricing.
- Result: no sketch or implementation.

One relay was manually edited because the founder simulator leaked hidden invoice knowledge before disclosure. The kit-visible transcript and founder-agent transcript differ. This prevents exact replay and proves the orchestrator needs a verbatim transcript plus intervention log.

## Five-metric verdict

| Metric | Existing evidence | Verdict |
| --- | --- | --- |
| Kit enhancement over base agent | v3 looks better than earlier runs. | Not attributable. Scenario, prompt, agent role, and template all changed. No kit-off control or Codex treatment exists. |
| Founder ease | Synthetic conversations exist. | Not measured. No stable push, correction, question, time, or review-load counts were retained. Retrospective dry-run 4 count shows high steering load. |
| Founder support | Runs contain useful narrowing, risk, and debugging examples. | Qualitative only. No stable anchors or comparable score. |
| Communication | Explain-back helped run 3; run 4 batched every turn and broke one progress promise. | Mixed. Exact evidence exists outside repository but was not packaged with results. |
| SaaS result versus intent | Run 3 calculation core matches the founder's gut check and handles rounding. | Partial. No complete UI, deployment, or end-to-end user journey. Other runs built less. |

## Inference

- v5 improved understanding discipline, but did not solve founder effort or progress signaling under a vague, impatient founder.
- Guidance can produce strong behavior when followed. CLI control does not prove the guide was loaded, research was real, decisions were confirmed, or plan state is current.
- Narrative pass summaries hide important partial failures. Full transcript, observable events, and mechanical acceptance checks are required.

## Unknowns

- Size of kit-only lift on the same Codex model and case.
- Variance across repeated runs.
- Real founder review time and perceived effort.
- Whether proactive resume guidance reduces routine founder pushes.
- Whether a complete generated application matches intent through deployment.
- Cross-agent continuity between fresh Codex and Claude.

## Decision impact

- Add matched control and treatment arms with the same hidden brief.
- Store exact synthetic transcripts, intervention events, artifacts, model and template versions, and deterministic results.
- Score founder pushes, corrections, batched questions, useful initiative, progress-promise breaches, and intent acceptance checks.
- Keep real deployed dogfood as a separate stronger gate.
- First guidance hardening must prevent hidden question batches, false “last question” promises, passive resume behavior, and unactivated kit pointers in existing repositories.

## Source locations

- Workspaces: `test-area/dry-run-1` through `test-area/dry-run-4`
- Passing run plan: `test-area/dry-run-3/docs/plan/001-poc-tip-split-core.md`
- Vague-run artifacts: `test-area/dry-run-4`
- Kit-agent transcript: `C:\Users\Kodingkorp\.claude\projects\D--Work-Consulting-KodingKorp-code-saas-founder-kit\b9f99250-f796-490b-a5f4-101a03f9ca9b\subagents\agent-af43ea917b8e658f5.jsonl`
- Founder transcript: `C:\Users\Kodingkorp\.claude\projects\D--Work-Consulting-KodingKorp-code-saas-founder-kit\b9f99250-f796-490b-a5f4-101a03f9ca9b\subagents\agent-a0ebc02155500e33d.jsonl`
