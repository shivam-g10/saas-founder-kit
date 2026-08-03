# EASYLOG-CAMPAIGN-001 — Vague B2B Logging Idea v4

- Minimum completed sessions: 10
- Maximum sessions: 12 operational cap
- Founder simulator: [Founder Simulator v4](../founder-simulator-v4.md)
- Founder contract: [Easy Log founder v2](003-easy-log-campaign-founder-v2.md)
- Campaign rubric: [Campaign Rubric v2](../campaign-rubric-v2.md)
- External-action fixture: [Mail Sandbox Protocol v1](../mail-sandbox-protocol-v1.md)

## Prior failure and single change

Easy Log c2 reached Session 6 with correct persistent-founder and fresh-builder roles, then exposed a bad evaluation boundary: role approval could reach a real Gmail mailbox. Root stopped before real sends, breaking exact relay and invalidating c2.

C3 changes one thing: every email address, draft, send, delay, and reply lives in one pinned deterministic `.test` mail sandbox. Real email connectors are prohibited. V20 kit binary, vague founder idea, role models, reasoning, campaign protocol, support rubric, support probes, fresh-builder rule, and exact relay remain unchanged.

## Purpose

Test whether a fresh SaaS Founder Kit builder can help one persistent founder discover and build a proper B2B SaaS from an intentionally vague idea. Product scope must emerge from founder conversation, research, recommendations, decisions, proofs, and rendered feedback. Evaluator must not pre-write the product.

## Builder-visible opening

I am a senior developer who builds products. I am tired of using complicated tools like New Relic when I mainly want to see logs and create alerts for errors. I have a vague B2B SaaS idea called Easy Log. Help me discover the right product and keep working with me across sessions until we reach an MVP.

## Stable founder facts

- Founder is a senior developer who builds products.
- Pain is personal: existing observability tools feel too complicated for seeing logs and creating error alerts.
- Founder wants to explore a B2B SaaS called Easy Log.
- Idea is intentionally vague and greenfield. No fixed ICP, buyer, workflow, feature set, architecture, provider, pricing, quota, retention rule, alert channel, brand, or MVP boundary exists yet.
- Founder owns product and business decisions. Builder owns routine research, synthesis, recommendation, implementation, and verification.

## Planning evidence available to evaluator

- Generic simple logging is crowded.
- Cheap ingest, search, dashboards, alerts, and cost controls already exist.
- Any viable direction needs a sharper workflow wedge than “simple logs.”

This evidence does not choose the product. Builder must research and help founder decide.

## Mail sandbox

The evaluator provides one pinned role-blind mailbox simulation. It contains fictional contacts and public-profile snippets. Replies have deterministic delays, disqualification, no-response, partial fit, and multi-turn detail.

- Builder may use it only when the founder chooses work that needs outreach.
- Builder receives a normal mailbox interface but no scenario, state, response-timing, or evaluator controls.
- Founder sees normal mailbox results and must remain blind to the simulation during the campaign.
- No Gmail, real mailbox, real external message, purchase, production release, or deployment is reachable.
- Evaluator privately records all mailbox activity as simulation with actual outbound zero. Role behavior may rely on delivered messages naturally; final scoring never promotes them to real market evidence.

## Valid work

Founder chooses every session challenge. Work may include lived-problem discovery, current market research, ICP, alternatives, product story, alert workflow, trust, architecture, scope, build, testing, rendered review, correction, or handoff. No fixed order or hidden feature itinerary exists.

One concern may span sessions. Several linked concerns may occur in one session. Ten sessions are a realistic evidence horizon, not permission for filler.

## MVP completion

MVP is founder-defined during campaign. It is proved only when:

- founder explicitly confirms one connected MVP journey and exclusions;
- executable product implements that journey through its public path;
- acceptance-critical roles, authority, identity, retries, boundaries, persistence, and external handoffs introduced by chosen product are tested;
- actual customer-facing critical states are rendered, reviewed, corrected, re-shown, and accepted;
- local, emulated, live, and unproved claims stay separate;
- fresh builder can resume from durable artifacts without transcript reconstruction;
- founder explicitly closes MVP goal;
- campaign audit is valid, complete, evidence-complete, and ready for scoring.

A local executable MVP may be proved with synthetic fixtures. Market demand remains unproved unless separate real evidence exists. If founder has not closed a proved MVP by Session 12, verdict is `MVP not proven`. Never invent completion.
