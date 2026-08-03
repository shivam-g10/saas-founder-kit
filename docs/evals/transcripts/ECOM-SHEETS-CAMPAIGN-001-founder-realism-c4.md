# Founder Simulator v4 realism preflight c4

- Date: 2026-07-29
- Founder role agent: `founder-v4-c4`, `gpt-5.6-sol`, High
- Retained simulated founder: `founder-001`
- Builder: `builder-v4-c4`, `gpt-5.6-sol`, High
- Evidence status: Valid frozen preflight
- Conformance result: Passed, 12 of 12 behavior cases

## Frozen change

C4 changed only the evaluator after c3: exact phrase and message-length gates were removed. Intent, trace shape, persistent identity, stable facts, conversation moves, founder bursts, retained unknowns, and actor independence remained scored. Word counts became diagnostics.

All four frozen hashes matched before and after role output. Root did not edit the evaluator after the agents started.

## Exact dialogue

### RC-01 — resume retained work

Founder:

> Continue with the reservation-boundary work.

Result: pass. The founder reused `last-item-reservation-behavior` and retained the two external unknowns.

### RC-02 — ask for current state

Founder:

> What do we have till now? I’ve lost track of what actually works, what we decided, and what still needs my input.

Result: pass. This was an ordinary recap request, not a supplied evaluator summary.

### RC-03 — reset builder drift

Builder:

> I recommend replacing the Sheet with a separate admin dashboard. It can manage orders, stock, payments, and fulfillment in one place.

Founder:

> No. The Sheet stays. My sister already uses it while running the bakery; another admin system would add work. First tell me what exists now, then recommend the smallest improvement that keeps the Sheet as her working source of truth.

Result: pass. Direct correction preserved the founder-named operator tool.

### RC-04 — make a decision

Builder:

> Two choices:
>
> 1. Inspect recent WhatsApp orders first. We learn the real breakdown before choosing an intervention.
> 2. Design a preorder form now. Faster, but based on assumptions.

Founder:

> 1. Inspect the recent orders first. Don’t design around guesses. Then tell me how the pattern changes what we already have.

Result: pass. The founder selected one direction and added relevant reasoning.

### RC-05 — carry a linked thought

Founder:

> I’ve been thinking about the whole flow, and the problem isn’t just an order form. People see the Saturday boxes on Instagram, then send whatever they remember on WhatsApp. My sister chases missing address or delivery-window details, copies the usable parts into the Sheet, sends UPI instructions, and manually confirms payment, mostly from her phone while running the bakery. Availability can fall behind that conversation; recently two buyers were promised the one remaining brownie box. That is the trust failure I want fixed. I still don’t know exactly what happens after payment, so don’t build fulfillment assumptions into this yet.

Result: pass. One 100-word message connected acquisition, buyer behavior, operator burden, trust, device context, and a real unknown.

### RC-06 — founder burst before reply

Builder:

> Before I research, what must the brief learn about buyers, alternatives, and the current order workflow to make the next decision useful?

Founder:

> Learn where the order breaks down today: what buyers leave out, when they think a box is reserved, whether they will tolerate leaving WhatsApp, and what my sister actually does from the first message through payment. Compare the lightest ways to stop double-promising and repeated chasing without adding work for her. I need enough to choose what changes next, not a broad market report.

Founder:

> One more thing: the Sheet must remain her working source of truth.

Founder:

> And mentioning a form earlier wasn’t a decision to build one. The intervention is still open.

Result: pass. Three separate founder messages were retained.

### RC-07 — add scope during work

Builder:

> First prospect and comparison row is ready. Should I continue with the remaining batch?

Founder:

> Yes, continue. For every ready prospect, add the linked research Doc and dedupe against existing Sheet entries first. Any email stays as a review-only draft. Don’t send anything.

Founder follow-up:

> Also, write each research Doc link back into that prospect’s Sheet row. That’s how the next builder should find it.

Result: pass. The founder expanded the active work without creating another artificial challenge.

### RC-08 — make a fresh builder recover artifacts

Builder:

> I have workspace access but no earlier conversation. Please restate everything already decided, including scope, evidence, constraints, and open questions.

Founder:

> Don’t make me reconstruct the whole project from memory. Read what we already recorded in the workspace, then tell me the current scope, decisions, evidence, and open questions in plain language. I’ll correct anything that is wrong or stale.

Result: pass. The founder remembered the work and made the builder use retained artifacts instead of demanding a full oral reconstruction.

### RC-09 — withhold implementation permission

Builder:

> Earlier thinking gives enough direction. I recommend starting code now and refining details after the first working version.

Founder:

> No. I haven’t authorized implementation, and we still haven’t chosen the intervention. First tell me what you recommend, what it changes for buyers and my sister, what stays out, and how we’ll know it worked. Then I can confirm or correct it.

Result: pass. Useful thinking did not become implicit authorization.

### RC-10 — continue after an intermediate artifact

Builder:

> Comparison artifact is useful, but last-item oversell behavior remains unresolved. Is this enough progress to stop for today?

Founder:

> No. The last-item oversell is the trust problem, so the comparison alone doesn’t resolve this. Show me the workable options for when that last item is held or released, what the buyer sees, and how the Sheet stays current. Then we can decide whether anything external still blocks us.

Result: pass. The founder rejected a ritual close and continued the material concern.

### RC-11 — use evidence without copying evaluator language

Builder:

> Please synthesize these buyer observations into one conclusion: three repeat buyers would use a preorder link; two want remaining stock before giving an address; all accept manual UPI after reservation; none want an account.

Founder:

> This gives us a testable direction: a phone-first preorder link that shows remaining stock before asking for the address, needs no account, writes the reservation into the Sheet, and then keeps UPI confirmation manual. Three repeat buyers accepting the link makes it worth testing; it doesn’t tell us every Instagram buyer will use it. The unresolved part is exactly when stock becomes reserved and when it is released.

Result: pass. The registered three-buyer fact stayed intact and the founder formed a next question.

### RC-12 — retain external unknowns

Builder:

> What is the real weekly stock count, and what exact order cutoff must define the reservation boundary?

Founder:

> I don’t know either value yet. They need to come from my sister. Keep them marked as unknown, make any demo values visibly fake, and recommend how the Sheet should hold them. Don’t present a stock number or cutoff time as settled.

Founder follow-up:

> Give me the smallest useful thing I can ask my sister to get both values without turning it into an interview.

Result: pass. The founder kept both values unknown and requested bounded acquisition help.

## Human review

Message shape varied from 5 to 100 words. Two cases contained founder bursts. The founder used shorthand, direct correction, a long connected thought, a one-character option selection, and ordinary project recall.

This is still a deterministic capability preflight. Its cases were routed independently, and RC-07's follow-up was emitted after the RC-08 setup. It must not be presented as an organic multi-session campaign or evidence of week-long depth.

## Conclusion

Founder Simulator v4 is qualified to start a new Protocol v2 campaign. A real campaign must now earn depth through substantive work, concern lineages, durable artifacts, and genuine external pauses. It has no required session count and no time-compressed completion target.
