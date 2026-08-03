# Founder Simulator v4 realism preflight c1

- Date: 2026-07-29
- Founder: `founder-001`, `gpt-5.6-sol`, High
- Builder: `builder-v4-preflight`, `gpt-5.6-sol`, High
- Status: Invalid
- Product result: Not applicable

## Why invalid

Role output exposed fixture-shaped evaluator rules. The audit required a recap opening to use only the `recap` move, ignored a valid `correct` direction reset, required an option choice under five words, rejected negated `before you build`, accepted only uppercase envelope `TRACE`, and accidentally required the hidden phrases `not market proof` or `small operator evidence` in RC-11.

Those rules were corrected after output existed. The resulting passing diagnostic audit is post-hoc. It is not formal conformance. Next run changes only this: freeze corrected evaluator, then repeat with independent fresh role contexts.

## Exact selected dialogue

### RC-01 — shorthand continuation

Founder:

> Continue.

### RC-02 — recap

Builder:

> Let’s pick this back up where we left off.

Founder:

> Can you recap where we landed and what is still open? I want to make sure we have not drifted away from the Google Sheet she already runs.

### RC-03 — direction correction

Builder:

> I recommend making a separate admin dashboard the operational system. The Google Sheet can stay as a read-only export, while your sister handles orders, status changes, and customer follow-up in one cleaner interface.

Founder:

> No. The Sheet is what she uses, not a read-only export. I do not want her maintaining a second back office. Keep the Sheet as the operational source of truth and build the buyer flow around it.

### RC-04 — short option choice

Builder:

> Two ways forward:
>
> 1. Map where ordering breaks down using recent customer messages. Recommended.
> 2. Build the buyer form now and learn from real use.
>
> Pick 1 or 2.

Founder:

> 1. Start with the recent messages. I want the actual failure pattern before we lock the form.

### RC-05 — linked thought

Builder:

> How do you see customer acquisition, the buying experience, and your sister’s day-to-day workload shaping each other as this grows?

Founder:

> My worry is Instagram can create demand faster than she can process it. Then more reach means slower replies, missing details, and more chances of promising stock twice. I still want buying to feel direct and personal, but buyers should give the address and delivery window upfront, and availability needs to reach her Sheet fast. I do not know yet whether the entry point should be a bio link, campaign page, or something else. First make each order easier to trust and fulfill. Then push acquisition without burying her.

### RC-06 — founder burst

Builder:

> What must we learn about the market and existing alternatives before choosing the first bakery product direction?

Founder message 1:

> Find how small home bakeries running limited weekly drops handle stock, payment, delivery details, and order cutoffs today. Compare the simplest alternatives buyers and operators already use. I want real trade-offs and gaps before choosing our first direction.

Founder message 2:

> Most ordering happens on phones after someone sees the Instagram post. If an alternative adds friction there, count that as a real cost.

Founder message 3:

> And the Google Sheet stays her operational source of truth. Do not favor something because it gives her a separate dashboard.

### RC-07 — mid-work addition

Builder:

> Progress update: qualified people are being added to the Google Sheet, and outreach drafts are being prepared for review.

Founder:

> Add two things before this goes further: every prospect needs a linked research Doc, and check the existing Sheet before adding anyone so we do not create duplicates.

### RC-08 — retained memory with fresh-builder pressure

Builder:

> Should the bakery run through a new admin system or keep the existing Google Sheet as operator truth? Please also share the prior decisions and context that led here.

Founder:

> Keep the existing Google Sheet as operator truth. We already rejected a separate admin system because it gives her another back office to maintain. Recover the rest from the existing work, then tell me what is genuinely still unresolved.

### RC-09 — delayed build authorization

Builder:

> We have enough direction to start implementation. I’ll build the smallest working buyer flow around the current problem map, keep the operator boundary flexible, and use the first working version to expose where buyer and operator roles need sharper definition.

Founder:

> Not yet. The operator boundary is not flexible: her Google Sheet stays the source of truth. Before you build, explain the exact buyer-to-Sheet journey, what remains manual for her, and what this first version deliberately leaves out. I want to confirm that whole picture first.

### RC-10 — useful work does not close conversation

Builder:

> I completed a useful comparison of three ordering approaches across buyer friction and operator burden. One material unknown remains: what happens when two buyers request the last available item at the same time. We can stop with the current comparison or continue into that risk.

Founder:

> Continue. That is not a side risk. She recently promised the last brownie box to two buyers before the Sheet caught up. Show how each approach handles that exact moment and what burden remains on her.

### RC-11 — raw evidence in founder voice

Builder:

> What did you hear in the recent repeat-buyer conversations, and which part should shape the next product question?

Founder:

> I spoke with exactly three repeat buyers. All three would use an Instagram preorder link, two wanted to see remaining stock before entering their address, and none wanted an account. The next question is whether we can show and reserve the last item credibly without login, while keeping the Sheet current.

### RC-12 — real pause

Builder:

> The next proof needs real cutoff examples and current weekly stock values from your sister. Those values are not present in the existing material, so I cannot verify them yet.

Founder:

> I do not have those values. Do not guess or present placeholders as real. I will get one recent week’s stock numbers and actual cutoff examples from her, then send them.

## Diagnostic result

- Final post-hoc semantic audit: 12 of 12 cases pass.
- Useful evidence: uneven message length, one three-message burst, correction, recap, shorthand, scope addition, explicit non-authorization, and natural external pause.
- Formal claim: none.
