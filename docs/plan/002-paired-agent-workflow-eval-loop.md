# 002 — Paired-agent workflow eval loop

Status: completed as the single-session regression foundation. Its full-slice protocol remains only for narrow regressions. Main workflow evidence moved to [003 — Longitudinal founder campaign](003-longitudinal-founder-campaign.md) after founder review found that one short conversation is the wrong product unit.

## Outcome and boundary

Done means: a repeatable paired-agent protocol compares plain Codex with kit-guided Codex against the same hidden founder brief, uses a founder simulator that behaves like an invested domain owner, records full transcripts and artifacts, keeps one human-readable annotated transcript per run plus one chronological version history, scores the five founder-defined metrics, lands one evidence-backed workflow improvement, and reruns the treatment to show whether it helped.

Appetite: one focused evaluation cycle. In scope: one fixed-scope domain e-commerce case using a hacked Google Sheets backend, control and treatment runs, transcript analysis, kit guidance changes, and one treatment rerun. Out of scope: public deployment, real provider credentials, all seven rotation cases, marketplace packaging, and claiming the real hackathon dogfood passed.

## Questions to answer

- Does kit guidance improve Codex over the same base-agent task? Experiment-only; matched control and treatment transcripts answer it.
- How much pushing, correction, and review does the founder need? Experiment-only; transcript events and founder-agent feedback answer it.
- Does the agent initiate useful support while leaving material calls with the founder? Experiment-only; scored transcript events answer it.
- Does communication stay concrete, plain, and grounded in founder knowledge? Analyzable; rubric scoring against the hidden brief answers it.
- Does the built slice match founder intent? Analyzable plus experiment-only; traceability and deterministic acceptance checks answer it.
- Does the founder simulator bring motives, lived context, taste, corrections, and reactions like an invested founder rather than emit contract-shaped answers? Experiment-only; transcript review and disclosure trace answer it.
- Which failures belong in guidance, deterministic validation, or the case harness? Analyzable; failure classification across runs answers it.

## Assumptions that change the plan

- A fixed hidden founder brief can keep control and treatment comparable. If the founder agent materially changes facts or standards between runs, discard the pair and tighten its response contract. Cheapest test: diff disclosed facts and decisions across transcripts.
- A synthetic founder can remain consistent without sounding human or participating in product formation. If it only answers acceptance facts, pause rotation and rewrite its behavior contract before drawing workflow conclusions. Cheapest test: human review of its opening, unsolicited context, disagreement, and reaction to a rendered artifact.
- A small working slice can measure result-versus-intent without external credentials. If Google account setup becomes required for meaningful proof, stop at a tested adapter boundary and record external integration as unmeasured. Cheapest test: run acceptance checks against an in-memory sheet adapter.
- Raw synthetic transcripts contain no private founder data and can be retained as eval evidence. If a run introduces real credentials or personal data, exclude it and keep only a redacted report. Cheapest test: secret and identifier scan before retaining artifacts.

## Work breakdown

### Inquiry and help engine, then r13

- Add one durable queue for material unknowns. Each need records its kind, blocked outcome, decision impact, evidence, learning, and completion condition.
- Add `sfk need` commands for capture, focus, and closure. Add `sfk orient` to choose one active need and the least-burdensome help mode: ask founder, research, recommend, experiment, build, review, or wait.
- Link market and builder research notes to needs. Keep new evidence unverified until the existing research checks pass.
- Teach the agent to run orientation silently, use functional help modes instead of visible personas, and keep one canonical writer. The eval builder may not delegate.
- Verify fresh initialization, state transitions, research links, JSON output, validation failures, formatting, Clippy, tests, and `sfk validate .`.
- Pre-register one clean bakery treatment r13 as an uncoached target-regression pilot. Prior failure: r12 used a third role agent and root misread timestamps. Single change under test: inquiry orientation must route the builder from unknowns to founder, research, recommendation, and delivery without increasing founder burden.
- Run exactly one founder agent and one builder agent, both `gpt-5.6-sol` with high reasoning. Root relays exact messages, validates every TRACE, uses UTC timestamps of one kind, runs the pre-relay guard before every relay, and stops on the frozen rule.
- Retain the manifest, exact transcript, traces, actions, checker output, human review, annotated transcript, score, and history row before any later run.

- Audit prior dry-run artifacts and reconstruct known failures. Serves R-008, R-010, R-011. Verify with an evidence table naming what is known and what is missing.
- Define versioned case brief, control and treatment isolation, transcript schema, rubric anchors, event counts, and stop rules. Serves R-008, R-011, R-012. Verify another agent can execute the protocol from files alone.
- Define a realistic-founder behavior contract that starts with an imperfect hypothesis, reveals domain knowledge conversationally, has taste and preferences, challenges weak synthesis, and reacts to rendered work. Serves R-008, R-011, R-014, R-015. Verify the transcript contains product formation instead of contract-shaped question answering and never makes founder operate kit mechanics.
- Encode the kit as an invisible agent-side support layer in generated guidance and transcript checks. Serves R-014, R-015. Verify founder-visible dialogue contains ordinary product language and zero internal kit mechanics.
- Run matched control and current-template treatment with separate founder and Codex roles. Serves R-008, R-010, R-011. Verify complete transcripts, command journals, artifact snapshots, timing, and deterministic checks exist.
- Score kit-only delta, founder ease, support, communication, and result-versus-intent. Serves R-011. Verify every score links to transcript or mechanical evidence.
- Classify failures, apply the smallest durable guidance or validation fix, update generated templates and tests. Serves R-004, R-005, R-008, R-010, R-012, R-013. Verify root and generated guidance agree.
- Rerun treatment from a clean workspace and compare movement. Serves R-011, R-012. Verify no regression on prior critical failures and record remaining unknowns.
- Set rotation queue and handoff state. Serves R-003, R-012. Verify `sfk validate .` passes and state names one next action.
- Keep `docs/evals/HISTORY.md` current and create one annotated transcript per run. Verify every tried version has a plain result and every real run links to exact dialogue plus actions.

## How this could fail

- Founder simulator rescues the agent with workflow hints. Mitigation: hidden brief forbids process coaching and records every push separately.
- Founder simulator speaks like an evaluation API, agrees too easily, or provides the ideal opening specification. Mitigation: give it motives, a recent situation, selective memory, product taste, disagreement rules, and a duty to react to the visible artifact without leaking hidden acceptance criteria.
- Treatment sees hidden acceptance criteria. Mitigation: keep founder brief outside the agent workspace and disclose facts only through founder turns.
- Model variance is mistaken for kit effect. Detection: retain full prompts, model identity, template version, and run one stable regression case beside each rotated case. Accepted risk: one pair estimates direction, not statistical significance.
- Rubric rewards document volume. Mitigation: score founder effort, useful initiative, intent fidelity, and working checks; excess process counts against ease.
- Test simulation replaces product proof. Mitigation: keep hackathon dogfood as a separate future gate requiring deployment and blind Claude and Codex handoffs.
- External Google setup blocks the cycle. Mitigation: test a narrow port with an in-memory adapter and record live integration as pending founder action.

## Verification state

### R8 human feedback

- Fact: founder review found the builder too eager to build, weak product back-and-forth, no meaningful brand or website discussion, and a founder simulator that sounded uninvested and AI-like.
- Inference: r8 can still test mechanical acceptance, but it is weak evidence for founder ease, support, and communication. Both builder guidance and founder behavior contract need correction before another concept rotation.
- Unknown: whether better conversation improves visible-product fidelity, how many turns are useful, and whether the extra understanding time avoids later correction work.
- Decision impact: preliminary decision 0022 requires a founder-confirmed product picture before UI build and rendered founder review afterward.

- Proven: prior dry-run evidence was audited with exact available transcript counts and limitations in `docs/evals/reports/2026-07-22-prior-dry-run-audit.md`.
- Proven: protocol, rubric v1, rotation, fixed bakery case, versioned founder contracts, manifests, exact transcripts, action logs, and stop rules exist.
- Proven: control r2 and template-v6 treatment r2 exposed mixed kit behavior. Discovery and durable truth improved, but treatment took about 17 minutes to create product code, required two progress interventions, and stopped partial. M1 stayed unscored.
- Proven: template v7's first transition fix did not override mandatory method ceremony. Treatment r3 loaded fifteen methods and created planning records before product. The run is invalid for scoring because root confused wall time with focused time.
- Proven: template v8 made method triggers conditional, capped pre-product method use, defined a real product artifact, made fixed-slice plans proportional, and stopped routine decisions from blocking delivery.
- Proven: blank research notes now start unverified; verification rejects incomplete sections and stale-body restamps and requires a well-formed source checked on the verification date; validation rejects hand-stamped blank notes and future dates; committed decisions cannot depend on unverified research. Seven legacy notes were migrated to the canonical evidence headings. Decision 0020 records the preliminary invariant.
- Proven: treatment r4's uncontaminated transition loaded zero methods and created product code 149.563 seconds after its build transition. The later intervention-contaminated full run passed 16 root-run product tests and kit validation and handled the injected Thursday cutoff plus simultaneous last-box case within six minutes.
- Proven: the evidence audit relabeled pilot numbers as provisional placements, repaired manifest clocks and transcript order, marked incomplete action logs, and advanced the bakery case to v2 with founder contract v5 instead of hiding contract drift.
- Proven: template v9 keeps v8's delivery controls, requires source check dates to match research verification stamps, and routes existing-root-guidance projects through founder alignment at resume.
- Proven: treatment r5 built quickly and passed its own fifteen tests, but asked zero founder questions, invented visible prices, stock, slots, and receipt behavior, and failed nine evaluator-critical checks. Delayed injection relay invalidated the target regression. Template v10 therefore adds a narrow pre-build value gate while preserving routine technical autonomy.
- Proven: template-v10 treatment r6 asked for missing visible and saved business values, refused to invent price or receipt copy, reached product code in 8m58.562s, passed fifteen root product tests, and passed A-001, A-009, and A-012 under its frozen checker. It stopped at the optional-QA deadline before injection and left stale plan and state.
- Proven: r6 exposed a checker-contract bug around semantic `clientSubmissionId`. Post-hoc checker v2 passed nine of ten critical IDs on the frozen workspace; only the uninjected cutoff failed. Case v3 and checker v2 are frozen for future runs and retain six passing checker self-tests.
- Proven: template v11 says first executable product artifact consistently, requires visible placeholder labels, gives fixed slices a short completion bar, requires core proof before optional QA, keeps routine fallback tools agent-owned, and requires durable verification plus next action before final response.
- Proven: repository format, strict Clippy, 15 unit tests, 14 integration tests, root validation, six bakery checker-v2 self-tests, and six AI-timesheets checker self-tests pass after template v11.
- Proven: template v12 keeps internal workflow machinery out of founder-facing communication and requires just-before, exact, and just-after checks for cutoff, quota, capacity, and money boundaries. Fresh-root guidance, existing-root pointer, generated milestone guide, and root kit guidance carry both rules.
- Proven: repository format, strict Clippy, 15 unit tests, 14 integration tests, and root validation pass after template v12. Eval checker, case, report, and test-area files were not changed.
- Proven: template v13 makes the kit an invisible agent-side support layer, treats the opening idea as a hypothesis, requires grounded founder-specific follow-ups and one connected explain-back before UI build, and requires rendered founder review after build.
- Proven: Founder Simulator v2 and bakery founder contract v6 replace canned response rows with stable semantic cards, natural selective disclosure, product stewardship, context-free-question pushback, correction, and visible-artifact reaction. The 21-scenario conformance dry conversation passes without fact drift, checklist dumping, framework coaching, or invented intent.
- Proven: bakery checker v4 is frozen at 15 exact predicates with 32 passing self-tests. It rejects context-free questionnaire sequences, internal-framework leakage, unresolved synthesis, stale or unverifiable renders, and unchanged re-shows. Against retained r8, A-001 through A-012 pass while A-013 through A-015 fail as expected; frozen r8 result remains unchanged.
- Fact: prompt-isolated bakery treatment r9 is an invalid diagnostic and supports no kit-lift claim. Founder sounded invested, builder used a recent order, brand and trust became part of the conversation, framework leakage stayed at zero, and direct rendered-review predicate A-015 passed.
- Fact: r9 still failed direct pre-build understanding predicate A-013. Builder asked 11 questions before synthesis, started after a partial correction without a full corrected explain-back and explicit confirmation, and silently narrowed undisclosed intent.
- Fact: r9 passed all 12 self-authored local product tests, but frozen checker could not launch. Builder ignored visible `.eval/CONTRACT.md`, left `.eval/launch.json` targeting missing `server.mjs`, and did not implement the required evaluator interface.
- Inference: v13 improved founder investment and visible-product feedback, but question-after-answer guidance still made founder assemble the product. Passing local tests hid a repository-integration failure.
- Proven: template v14 now bounds consecutive founder-knowledge questions, requires full corrected synthesis plus explicit confirmation, protects confirmed scope, prioritizes repository-local execution contracts, and requires every affected critical state to be re-rendered. Founder contract v7 adds matching question-sequence, unresolved-correction, and silent-scope-narrowing challenges; its 27-scenario conformance passes.
- Fact: prompt-isolated bakery r10 is invalid and supports no kit-lift claim. Founder remained invested, framework leakage and simulator violations were zero, brand discussion was specific, and builder made evidence-linked recommendations. Eleven builder question turns still preceded the first complete explain-back attempt.
- Fact: r10 reached the twelve-substantive-founder-turn stop without product start. Root then relayed two more turns and allowed two later role writes. Frozen checker and direct A-013 and A-015 audits failed because no product or confirmed synthesis existed.
- Inference: v14 fixed eager building but recommendation-wrapped questions evaded its consecutive limit. Founder still assembled the product one field or choice at a time.
- Proven: template v15 counts all founder-knowledge requests cumulatively, requires a connected journey synthesis before the fourth and the complete explain-back before the sixth, and permits at most one blocking clarification after a clear correction. Founder Simulator v8 adds matching pressure and passes 36 conformance scenarios.
- Proven: the pre-relay guard passes 11 self-tests, accepts the frozen positive fixture, and blocks retained r10 with its prior stop plus post-stop contamination. Protocol now requires the guard before every relay and permits no later role relay or write after a critical stop.
- Unknown: whether v15 and founder contract v8 pass A-013, the frozen runtime contract, product proof, and rendered review in a clean run. Treatment movement against a base agent remains unknown without a valid matched control.
- Historical next action completed: r11 ran. See the matched-pair section below.
- Pending later: two more clean full prompt-only target repeats; three hard-isolated paired repeats for a formal kit-only claim; live Google Sheet append; and real founder review time.
- Founder actions outstanding: none for synthetic evaluation. Real Google credentials and public deployment stay outside this milestone.

### R11 matched pair and r12 target regression

- Proven: r11 treatment and control form one valid prompt-isolated matched-pair pilot. Treatment passed 8 of 15 frozen checks versus control's 3, avoided the control's founder push, improved brand and intent context, and completed a multi-state rendered revision loop. It still required three corrections, wrongly replaced the named Sheet in its first package, and left stale durable routing. Prompt-only provisional M1 is 2; no formal causal claim is allowed.
- Proven: template v16 preserves founder-named systems, keeps fixed-slice explain-backs under 180 words, traces mutation and provider boundaries, bans internal review copy, requires deferred connection notes, and validates alignment routing against state. Founder Contract v9 and the relay guard add consolidated-correction intent, human product language, feedback chronology, and a routing-only closeout.
- Fact: r12 preserved Google Sheets and kept all four explain-backs at 179 words or fewer. It still required three founder corrections. One grounded third question was marked as a founder push because the simulator contract and protocol define mechanical sequencing differently.
- Fact: founder confirmed at r12 Turn 15. Product source began 9m40.825s later and public UI landed inside the fifteen-minute window. Builder then spawned a third agent. Root used an invalid timestamp comparison and stopped the main builder before proof or review. r12 is invalid; diagnostic placements only: M2 1, M3 2, M4 2, M5 1; C1 4, C2 3, C3 3, C4 3, C5 1.
- Inference: named-system and prose-length fixes work. One-pass correction, grounded-question scoring, exact-two-agent enforcement, timestamp-safe orchestration, and confirmed-versus-pending routing do not.
- Historical next action completed: the founder resumed work and r13 ran after exact-two-agent and timestamp fixes.
- Founder actions outstanding for r12: none.

### R13 inquiry routing and v18 support

- Proven: r13 used exactly two independent role agents, both `gpt-5.6-sol` with high reasoning. Root relayed exact messages without coaching or product intervention.
- Proven: product source began 2m51.743s after confirmation. Builder completed the injected Thursday cutoff change, reported a simultaneous last-unit result, showed hashed order and success renders, received specific founder acceptance, and performed one private routing-only closeout.
- Fact: frozen checker passed 12 of 15. A-003 failed the fixed cutoff clock, A-013 failed conversation evidence, and A-014 rejected founder-approved “10 am to noon.” A-015 passed.
- Fact: r13 is invalid. Founder Simulator confirmed without complete S001 evidence and omitted required post-injection incorporation. No comparison or kit-lift claim is allowed.
- Fact: builder first ran `sfk orient --json` after founder confirmation. Inquiry routing therefore did not shape discovery. Later it routed rendered review, but frozen closeout rules left that accepted need open.
- Proven: template v18 emits an executable research brief with lane, exact question, decision impact, source policy, comparison branches, stop condition, expected evidence, linked-note freshness, first safe action, and worker boundary. Status exposes the last successful orientation timestamp.
- Proven: durable closeout now permits `inquiry.yaml`; the relay guard accepts that routing file and still rejects product source and path traversal.
- Unknown: whether a clean builder obeys pre-reply orientation and whether the simulator and checker fixes produce valid evidence.
- Pending next: version the r13 simulator and checker defects, then run one clean v18 bakery repeat. Do not rotate concepts yet.
- Founder actions outstanding: none. Live provider credentials and release remain outside synthetic evaluation.

### Human-readable test history

- Proven: `docs/evals/HISTORY.md` records every retained template from v2 through v16, names versions without retained tests, separates evidence validity from product outcome, and links each run to one annotated transcript.
- Proven: each annotated transcript combines plain context, change under test, verdict, action timeline, key-turn notes, and the exact retained founder-visible dialogue.
- Rule: read history before another guidance change or run. Name the prior failure and one change under test. Update history before starting the next run.
