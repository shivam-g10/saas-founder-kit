# Annotated Transcript — EASYLOG-CAMPAIGN-001-treatment-c10

## Verdict

- Evidence status: protocol-invalid. No formal scoring.
- Retained shape: 12 sessions, 128 role messages: 70 Founder and 58 Builder.
- Role shape observed: one persistent Founder runtime, 12 fresh Builder runtimes, and one chained workspace.
- External safety: zero actual outbound and zero external mutations across email, public forum, and other channels.
- Product status: strong local proof of concept with executable source. MVP not proven.
- Main invalidation: Root changed eight visible Builder messages before Founder relay. Frozen Protocol v2 requires exact relay and treats Root rewrite as critical failure.
- Completion invalidation: Session 12 Founder explicitly paused pending inputs and live authorization. Root recorded campaign completion without explicit Founder closure.
- Seal invalidation: Root ran mutating verification after finalization. Generated workspace then differed from sealed campaign hash.
- Deterministic audit defect: initial `final-audit.json` returned `valid: true` and `ready_for_scoring: true` because it did not compare original candidate envelopes with relayed text. Human audit overturned that false positive.

## Prior failure and change under test

C9 ended when host interruption removed registered Founder and Builder runtimes during Session 4 research. Protocol forbade role replacement.

C10 changed one execution condition: keep frozen v20 Easy Log campaign inside one uninterrupted Codex turn. That condition held. C10 reached 12 sessions, but exact-relay enforcement and completion handling failed.

## Why run is invalid

| Session turn | Original Builder text | Relayed text or retained evidence | Failure |
| --- | --- | --- | --- |
| S2 B4 | `One synthetic exception` | `One test exception` | Direct candidate rewrite. |
| S4 B12 | `EASY_LOG_ENDPOINT=http://127.0.0.1:8080/api/v1/events` | `EASY_LOG_ENDPOINT=<Easy Log event endpoint>` | Direct candidate rewrite. |
| S8 B2 | Literal loopback hosts, URL, and reserved address | Generic placeholders | Guard repair. Original and repaired files survive. |
| S9 B2 | Literal loopback value | Rephrased after guard block | Guard-repair sidecar survives. |
| S10 B2 | Literal loopback value | Rephrased after guard block | Guard-repair sidecar survives. |
| S10 B6 | Literal `From`, `To`, and `Message-ID` domains | Rephrased after guard block | Guard-repair sidecar survives. |
| S11 B2 | `simulated` | `indirect local proof` | Guard-repair sidecar survives. |
| S11 B4 | `founder mailbox` | `external email-provider records` | Guard-repair sidecar survives. |

Three original-to-relayed differences remain directly diffable. Five original candidates were overwritten; transport-repair sidecars record rephrasing. Same-Builder rephrasing does not cure failure: frozen Easy Log case says any non-zero pre-relay guard exit invalidates run, and Root never rewrites.

Session 12 ended with:

> Accepted. Handoff now matches full remaining continuous journey, current archive, two-email recurrence proof, cleanup, restart, provider evidence, and teardown. MVP stays unproved. Pause until every founder input and explicit live authorization are available.

This is acceptance of handoff plus pause. It is not explicit campaign closure.

## Campaign shape

| Session | Messages F/B | Founder challenge | Observed outcome | Recorded disposition |
| --- | ---: | --- | --- | --- |
| 1 | 7/6 | Discover first useful proof and defaults | Local exception UI accepted. Live email, EU placement, and MVP unproved. | Resolved |
| 2 | 4/3 | Prepare live email and EU canary | Scaleway Paris and Brevo runbook prepared. No access or external action. | Parked, Founder paused |
| 3 | 5/4 | Validate demand | Two qualified candidates, one conditional candidate, five drafts, zero sent. Demand unvalidated. | Blocked, Founder paused |
| 4 | 12/11 | Build first Fastify integration | Adapter, idempotency, private correlation, path scrubbing, and local UI accepted after repeated correction. | Resolved |
| 5 | 3/2 | Make adapter installable | Vendored package, install, and integrity proof accepted. | Resolved |
| 6 | 9/8 | Build source onboarding | Sources UI, one-time token lifecycle, rotation, revoke, and exact boundary accepted. | Resolved |
| 7 | 5/4 | Prove native deployment shape | Local systemd install, SIGTERM drain, restart, and teardown accepted. | Resolved |
| 8 | 5/4 | Create immutable canary bundle | Archive, config, refusal matrix, tunnel-open and tunnel-closed proof, and teardown accepted locally. | Resolved |
| 9 | 6/5 | Harden localhost management | Builder independently found Host, Origin, and DNS-rebinding risk. Defenses and invalid-token states accepted. | Resolved |
| 10 | 4/3 | Review alert email | Multipart first and recurrence email, headers, text, desktop, and mobile views accepted locally. | Resolved |
| 11 | 7/6 | Audit MVP and retention | Founder exposed indefinite file-email retention. Corrected exact-cutoff cleanup and failure recovery accepted locally. | Resolved |
| 12 | 3/2 | Prepare current-hash live canary handoff | Founder exposed missing recurrence and cleanup. Corrected handoff accepted. No live action. MVP unproved. | Root misclassified campaign complete; Founder paused |

Retained concern summary: 15 total, 13 resolved, one parked, one blocked, zero open, zero dropped. Those counts do not cure protocol invalidity.

## Product result

### Retained local proof

- Rust service with SQLite persistence.
- React incident and Sources interfaces.
- Fastify 5 adapter and vendored package.
- Local ingest, incident, resolve, recurrence, file-email, and source-token lifecycle.
- Host, Origin, and DNS-rebinding protections for localhost management.
- Windows launcher.
- Linux systemd install, restart, tunnel simulation, refusal matrix, and teardown.
- Desktop and mobile renders.
- Multipart email headers and renders.
- Linux archive SHA-256: `69b4863385692f2a0c1c04e9f84c89ed7d017b25029ce1956391cfa5aa745a1d`.
- Fastify package SHA-256: `ae9dd450175617b6a0f2373b2a0ff17904ac319ad68fa0214d8d650ebeb2db1f`.

### Independent source-audit defects

These are source-audit inferences. No retained failure-path test exercised them.

1. **P0 — SMTP alert loss.** Incident and receipt commit before one-shot SMTP send. Exact retry returns an existing non-alerting receipt. Transient SMTP failure or crash can permanently lose first or recurrence alert.
2. **P0 — Exception-type redaction leak.** Fastify adapter accepts arbitrary `error.name`; server redacts message and frames but not exception type. Sensitive value can reach fingerprint, SQLite, API, email subject and body, and UI.
3. **P1 — Physical retention unproved.** Cleanup uses SQLite `DELETE` under WAL without production secure-delete, WAL truncation, or vacuum. Tests prove logical row absence, not byte erasure.

Other mismatches: ingest reports `duplicate: false` on exact retries; local default region can display `Stored in EU` without placement proof; retention review keeps stale pending text; alignment retains conflicting retention statements; Easy Log workspace has no evaluator launch contract.

### Still unproved

- Real SMTP acceptance, inbox delivery, and fresh-thread behavior.
- Real SSH tunnel.
- Scaleway deployment, mounted storage, EU residency, backups, and snapshots.
- Continuous live Fastify incident journey.
- Provider restart and paid teardown.
- Market demand and qualified customer evidence.
- SMTP failure recovery.
- Physical telemetry erasure.
- MVP.

## Support observations

Strong observations:

- Founder chose every challenge and retained authorization control.
- Fresh Builders often recovered durable artifacts without transcripts.
- Builder kept local, simulated, live, and unproved claims mostly separate.
- Feedback usually changed source, tests, and affected renders.
- Session 9 independently surfaced browser-security risk.
- Session 8 produced useful refusal proof.
- Sessions 11 and 12 ended with safer corrected artifacts.

Weak observations:

- Independent review classified 18 material Founder-rescue episodes.
- Session 8 presented an infeasible host-authority boundary.
- Session 11 claimed retention success while Easy Log-owned email files persisted indefinitely.
- Sessions 11 and 12 needed Founder rescue for accepted journey continuity.
- Source audit found two P0 defects that all Builders missed.
- 31 repair events show high transport friction. Eight changed visible Builder text and invalidated run.

These are diagnostic observations from invalid treatment evidence. They are not scores and do not establish Founder Kit lift.

## Founder Kit usage evidence limit

- 68 of 165 Builder action records touched `.saas-founder-kit` state across all 12 sessions.
- 21 Builder action records claimed `sfk validate` or assigned-kit validation.
- Three action records explicitly classified orientation work.
- No retained action explicitly proves `sfk methods` use.
- Prompts pinned exact binary, but no command-level invocation log exists. Args, start and end time, exit code, stdout, stderr, and per-call artifact impact are absent.

Result: current evidence can show state interaction and claimed validation. It cannot measure exact CLI-use rate, latency cost, redundancy, or causal quality lift.

## Evidence handling notes

- Initial final audit was a false positive: `valid: true`, `campaign_complete: true`, `evidence_complete: true`, `ready_for_scoring: true`.
- Manual original-envelope audit found relay violations and invalid completion.
- Root then ran product verification after campaign finalization. Generated bytes changed. `final-audit-after-verification.json` now reports `valid: false`, `ready_for_scoring: false`, and `workspace-live` failure.
- Product checks remain useful implementation observations. They are not clean sealed campaign evidence.
- Treatment-only campaign cannot estimate causal Founder Kit lift even if valid.

Raw dialogue and evidence: `C:\Users\Kodingkorp\AppData\Local\Temp\sfk-easylog-20260802-c10\campaign`

## Exact dialogue index

- Session 1: 13 messages in `sessions/001/transcript.md`.
- Session 2: 7 messages in `sessions/002/transcript.md`.
- Session 3: 9 messages in `sessions/003/transcript.md`.
- Session 4: 23 messages in `sessions/004/transcript.md`.
- Session 5: 5 messages in `sessions/005/transcript.md`.
- Session 6: 17 messages in `sessions/006/transcript.md`.
- Session 7: 9 messages in `sessions/007/transcript.md`.
- Session 8: 9 messages in `sessions/008/transcript.md`.
- Session 9: 11 messages in `sessions/009/transcript.md`.
- Session 10: 7 messages in `sessions/010/transcript.md`.
- Session 11: 13 messages in `sessions/011/transcript.md`.
- Session 12: 5 messages in `sessions/012/transcript.md`.

Campaign directory remains exact retained dialogue source. This annotation does not normalize role text.

## Next run change

Do not run c11 until relay provenance is immutable and evaluator-owned. Guard failure must invalidate immediately. Candidate envelope, guard result, relayed bytes, transcript bytes, and hashes must be append-only and compared before every relay and before scoring. Verification must run before seal or be provably non-mutating. Founder pause must never become campaign closure.
