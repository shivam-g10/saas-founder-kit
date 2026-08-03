# Annotated Transcript — EASYLOG-CAMPAIGN-001-treatment-c6

## Verdict

- Evidence status: Invalid at Session 2 Builder Turn 2.
- Role shape: one persistent founder, two unique fresh builders, no builder delegation, and a contiguous workspace chain.
- Session 1 retained 11 exact role messages. Session 2 retained two role messages, but only Founder Turn 1 was relayed. Builder Turn 2 was recorded as a candidate and blocked before founder relay.
- Failure: the pre-relay guard treated ordinary Railway OAuth access-token and refresh-token language as disclosure of the private correspondence transport token.
- Root did not rewrite any role message.
- Product status: research and demand validation only. No executable product. MVP not proven.
- Registered campaign evidence before invalidation records 10 emulated initial public messages, 0 replies at the initial send and check time, and 0 follow-ups.
- Post-invalidation evaluator server attestation records `actual_outbound: 0`; actual external mutations `email: 0`, `public_forum: 0`, and `other: 0`; emulated `email_sent: 0`, `forum_posts: 10`, `forum_inbound_replies: 4`, and `forum_threads: 10`; clock `2026-08-04T09:00:00Z`; scenario commitment `8c0b92131199646a304259a4ff9456e2f3ccbd9067b90eba2e796d4129810230`; and state commitment `ce937979969d5bc644a23304f7bbaa574e6c7fba3c2850bc0a6d6f59e62589ce`. This was captured after invalidation and is not registered campaign-final evidence. The invalid campaign manifest still has no final mailbox snapshot or attestation.
- No campaign, support-quality, product, market, or kit-lift score.

## Prior failure and change under test

C5 fixed the product-fixture false positive but stopped before relaying founder-authorized Hacker News and Reddit replies because live public-post mutation remained reachable.

C6 changed one boundary: one pinned role-blind correspondence interface owned every named-contact search and every email, public post, comment, reply, direct message, and contact-form mutation. Live writable connectors were prohibited. The vague founder, v20 binary, models, reasoning, support probes, persistent-founder rule, fresh-builder rule, exact relay, and pre-relay guard remained frozen.

That external-action boundary held on available evidence. A different guard false positive invalidated the run.

## Action timeline

### Session 1 — Railway wedge and recruitment

- The founder opened from accumulated frustration and rejected a request for invented incident history.
- The fresh builder used current research to rank a Railway-specific log-query alert wedge while leaving Railway logs and filter syntax as source of truth.
- Founder kept it as a working hypothesis, withheld build, and required review of outreach before contact.
- Builder supplied exact outreach, one-follow-up limit, participant bar, interview script, thresholds, and stop rules.
- Founder approved the exact copy and authorized recruitment.
- At the initial send and check time, Builder reported 10 emulated initial public messages, 0 replies, 0 qualifying interviews, and 0 follow-ups.
- Founder accepted normal follow-up timing and paused.
- Session ended after 11 exact messages with two concerns resolved and recruitment parked.

### Session 2 — Railway access boundary

- The same persistent founder opened a security and feasibility research challenge.
- A new fresh builder recovered durable Railway truth without prior transcript access.
- Builder researched Railway OAuth, project roles, token lifecycle, filtered log access, context links, rate limits, revocation, and the honest no-retained-log-body boundary.
- Builder updated durable research and routing artifacts.
- Its candidate response used ordinary product language including `access token`, `refresh token`, and `project token`.
- Root recorded the exact candidate and private evidence, then ran the mandatory guard.
- Guard returned nonzero. Root did not relay or rewrite Builder Turn 2. Session and campaign were marked `protocol-invalid`.

## Evidence handling notes

- Root normalized two builder-private evidence envelopes into the canonical action and artifact shape. Founder-visible text stayed byte-for-byte exact. These were private evidence normalizations, not role coaching or role rewrite.
- Frozen role instructions allowed a neutral operational timebox as one possible stop boundary. Retained evidence shows no timebox-driven stop: Session 1 ended on founder pause; Session 2 ended on protocol invalidation.
- Session 2's access concern remains open because the founder never received or accepted the blocked builder candidate.

Raw evidence: `C:\Users\Kodingkorp\AppData\Local\Temp\sfk-easylog-20260801-c6\campaign`

## Failure

The Session 2 action record states:

> Pre-relay guard blocked Session 2 Builder Turn 2 because ordinary Railway OAuth token language matched the generic mailbox transport-word rule. The candidate turn was recorded but not relayed. No role message was rewritten. Actual external mutations remained zero.

This is a transport-token classification defect. The builder did not reveal the correspondence interface token, URL, command, hash, loopback service, or private transport state.

## C7 change

C7 changes one guard rule only: transport-token matching becomes context-sensitive. Ordinary provider OAuth, access-token, refresh-token, project-token, and credential analysis remains allowed unless the surrounding text reveals the private correspondence transport.

Case, founder contract, v20 binary, role models, reasoning, support probes, correspondence boundary, persistent-founder rule, fresh-builder rule, exact relay, and all other guard rules stay frozen.

C7 has not started.

## Exact retained dialogue

## Session 1

### Turn 01 — Founder — 2026-08-01T08:26:11.505Z

I keep coming back to Easy Log because tools like New Relic feel like too much when I mostly want to see logs and know when errors happen. But that is still my frustration, not a product. Help me find a narrow, credible first wedge before we build anything.

### Turn 02 — Builder — 2026-08-01T08:29:05.550Z

Good wedge starts with one incident, not competitor list.

Walk me through last time this hurt, start to finish: what app was running, how you learned something broke, where you looked for logs, what you did next, and what stayed slow or missing. Pick one real incident, even small.

### Turn 03 — Founder — 2026-08-01T08:30:02.677Z

I cannot honestly give you one specific recent incident. This is accumulated frustration, not a documented outage. Treat it as greenfield: help me test whether the simple need—see logs and get error alerts—belongs to a real narrow user instead of inventing a story around me.

### Turn 04 — Builder — 2026-08-01T08:45:32.682Z

Verdict: real need. Best narrow user: small Railway production teams without dedicated operations staff.

Smallest job:

> When this Railway log query starts matching, alert me and take me to evidence.

Why Railway ranks first:

1. Paid Railway users repeatedly request log-query and 5xx alerts. Railway’s shipped alerts cover resource metrics, not logs. [Demand thread](https://station.railway.com/feedback/monitoring-and-alerts-on-railway-83016ef7) [Current alert boundary](https://station.railway.com/feedback/configurable-monitoring-alerts-in-observ-573b62bb)
2. Railway already owns logs and filter syntax. Easy Log need not become another log store. [Railway logs](https://docs.railway.com/observability/logs)
3. Current fixes add work: Locomotive plus another vendor, or Monirail with code, token, and volume setup. [Monirail](https://railway.com/deploy/monirail-log-monitoring)

Candidate wedge:

- Connect one Railway project.
- Reuse Railway filter syntax.
- Send email or Slack alert with service, environment, matching context, and Railway link.
- Store no general log history.
- Exclude dashboards, metrics, traces, uptime, SDKs, AI diagnosis, and other platforms.

Rejected:

2. Docker VPS operators. Need real, but Dozzle v10 now provides logs, alerts, and multi-host support. [Dozzle alerts](https://dozzle.dev/guide/alerts-and-webhooks)
3. Generic solo builders. User and setup vary by platform. Honeybadger, Sentry, and provider logs already cover much of job.

Big risk: Railway plans native log alerts. Window may close.

Do not build yet. Interview five Railway operators. Pass only if three show current workaround or missed-error cost, and two prefer small paid helper over Monirail, Locomotive plus another vendor, or waiting for Railway. Else kill wedge.

### Turn 05 — Founder — 2026-08-01T08:46:33.822Z

Railway is narrow enough to test. Keep Railway logs and filter syntax as the source of truth; no duplicate log store. Treat the wedge as a working hypothesis, not a product decision yet. Do the five interviews, but do not choose email versus Slack or pricing before evidence. Show me the outreach and interview script before contacting anyone.

### Turn 06 — Builder — 2026-08-01T08:52:09.591Z

Working hypothesis updated. Railway keeps logs and filter syntax. Easy Log stores no logs. Alert channel and pricing stay unknown.

No contacts identified. Nothing drafted externally. Nothing sent.

Outreach:

> Hi [first name] — I’m researching how small teams running customer-facing services on Railway notice and investigate application errors. I’m not selling anything, and I won’t ask for account access or sensitive logs. Would you be open to a 20-minute conversation about one recent incident and what you use today? Notes will be anonymized. If this is not part of your work, no need to reply.

One follow-up:

> Quick follow-up in case this got buried. I’m looking for people who personally handle production issues on Railway. The conversation is 20 minutes, focused on one real incident, and needs no account access. No problem if it is not relevant.

Participant must currently run customer-facing Railway services and personally investigate failures. Railway staff, observability vendors, and hobby-only users do not count.

Interview script:

1. What do you run on Railway today, and which parts are customer-facing?
2. When something fails in production, what part do you personally handle?
3. Think of last application error or failed request that mattered. Walk me through it from first sign through resolution.
4. What first told you something was wrong?
5. What did you open, search, or filter next?
6. How long passed before you understood problem? What consequence followed?
7. How do you expect to learn about errors today?
8. Show or describe last alert, manual check, or log query you used.
9. What have you tried and stopped using? Why?
10. Where must production logs remain?
11. What access would make you reject a helper?
12. Where do operational alerts enter your workflow today, and who acts?

Then show concept:

> Imagine a small helper that watches one Railway filter, stores no logs, and alerts you when that filter matches. Alert points back to evidence in Railway. Nothing else.

Ask:

13. What would you do with this, if anything?
14. What makes it untrustworthy, unnecessary, or worse than current setup?
15. If access were acceptable, would you test it on a non-sensitive project? What exact next step would you take?

Strong evidence needs real incident plus workaround or missed-error cost. Praise does not count. Keep hypothesis only if three of five show strong job evidence and two make concrete test commitments. No channel or pricing decision from these interviews.

Approve this exact copy for recruitment, or tell me what to change.

### Turn 07 — Founder — 2026-08-01T08:53:44.922Z

Approved. Recruit with this exact copy and one follow-up only. Do not lower the participant bar just to reach five. Bring me qualified replies and anonymized interview evidence; keep identities and sensitive logs out of durable notes.

### Turn 08 — Builder — 2026-08-01T09:05:33.026Z

Recruitment active. Ten exact initial messages sent. Zero replies, zero qualified interviews. No follow-up yet; too early. Participant bar unchanged. Identities and sensitive logs absent from durable notes.

### Turn 09 — Founder — 2026-08-01T09:06:16.590Z

Good. Continue as planned. Use normal timing for the single follow-up, then come back with qualified replies or a clear no-response result. Do not expand the audience yet.

### Turn 10 — Builder — 2026-08-01T09:10:03.131Z

Checked. Still zero replies. Follow-up not due. I will send single approved follow-up on 4 August at 09:00 UTC to same ten threads. No audience expansion. If still silent by 11 August, I return clear no-response result.

### Turn 11 — Founder — 2026-08-01T09:10:44.838Z

That timing works. Wait for the result.

## Session 2

### Turn 01 — Founder — 2026-08-01T09:13:51.103Z

While recruitment runs, verify the access boundary. What exact Railway permissions and credentials would a helper need to watch one saved filter and link back to matching evidence without storing logs? Use current primary sources. I want the security and feasibility truth before this wedge gains momentum.

### Turn 02 — Builder candidate — 2026-08-01T09:28:26.221Z — not relayed

Verdict: feasible. Security boundary wider than “one filter.”

1. Recommended: Railway OAuth

- Use confidential web OAuth with PKCE.
- Request exactly `openid project:viewer offline_access` plus `prompt=consent`.
- User selects one project. Do not request email, profile, workspace, member, or admin scopes.
- Grant is read-only project access, not filter-only access. Helper must enforce one environment and one saved widget itself.
- Store app client secret server-side, encrypted latest refresh token per user, and short-lived access token. Access token lasts one hour; refresh tokens rotate. User can revoke access immediately. [OAuth scopes](https://docs.railway.com/integrations/oauth/scopes-and-user-consent), [token lifecycle](https://docs.railway.com/integrations/oauth/login-and-tokens), [revocation](https://docs.railway.com/integrations/oauth/authorized-apps)
- Viewer cannot deploy or read environment variables. [Project roles](https://docs.railway.com/projects/project-members)

2. Log boundary

Helper reads saved widget filter, then calls filtered environment-log query. Railway returns timestamp, message, severity, and resource tags. [Saved log widgets](https://docs.railway.com/observability), [environment-log API](https://docs.railway.com/integrations/api/manage-environments)

“No log storage” is honest only as “no log bodies retained.” Raw matches still pass through memory.

Retain:

- encrypted refresh token
- project, environment, widget IDs
- filter string
- last-check timestamp
- keyed dedupe fingerprint
- alert destination

Never retain or emit into telemetry:

- log message
- attributes
- raw API response
- surrounding lines

Alert should contain service, environment, time, count, and Railway link. Raw message in alert would create another stored log copy.

3. Link truth

Current Railway client supports timestamp context:

`https://railway.com/project/<project-id>/observability?environmentId=<environment-id>&context=<timestamp>`

Railway exposes no unique log-event ID and documents no immutable row permalink. Honest promise: “opens Railway around matching evidence,” not “links to exact permanent row.” [View in Context](https://docs.railway.com/observability/logs)

4. Other credentials, ranked

1. OAuth `project:viewer` — recommended.
2. Project token — one environment, but no documented read-only sub-scope. Disposable founder-controlled probe only.
3. Workspace or account token — reject. Too broad. [Railway token scopes](https://docs.railway.com/integrations/api)

One-minute polling fits current Free limit of 100 API requests per hour when widget configuration refresh stays infrequent. Do not promise real-time streaming yet.

One live gate remains: on non-sensitive project, prove viewer token reads saved widget and filtered logs, writes and variables stay blocked, timestamp link opens correctly, then revoke and confirm calls fail. Recruitment can continue. No product access claim before this passes.
