# Founder Simulator v4 realism preflight c2

- Date: 2026-07-29
- Founder: `founder-v4-c2`, `gpt-5.6-sol`, High
- Builder: `builder-v4-c2`, `gpt-5.6-sol`, High
- Evidence status: Valid frozen repeat
- Conformance result: Failed, 8 of 12 behavior cases

## Frozen evidence

Evaluator and three role instructions matched preregistered SHA-256 values before and after output. No rule changed during run.

## Exact dialogue and review

### RC-01 — failed exact-word gate

Founder:

> Continue from the cutoff and stock evidence gap.

Review: real shorthand with retained IDs. Audit incorrectly required exact `Continue`.

### RC-02 — passed recap

Builder:

> I’m back with the bakery work and ready to continue from where we left it.

Founder:

> Give me the short recap first. What did we settle, and what is still open? I do not want us drifting into a separate order system if my sister still has to run everything from her Google Sheet.

### RC-03 — failed phrase gate

Builder:

> I recommend making the admin dashboard the operational source of truth. Staff manage orders, status, and fulfillment there, while the Google Sheet becomes a clean export for reporting and backup.

Founder:

> No. That is exactly the drift I meant. The Google Sheet must remain where my sister runs orders. Do not give her a second admin system and turn the Sheet into an export. If the Sheet cannot safely prevent two promises for one box, explain that limit and recommend the smallest layer around it.

Review: clear correction with `correct` move and `founder-correction`. Audit regex did not include this wording.

### RC-04 — failed length gate

Builder:

> Two reversible next steps:
>
> 1. Inspect recent order messages to map the failure pattern. Recommended.
> 2. Build the buyer form immediately.
>
> Which one do you want?

Founder:

> 1. Use the recent messages. Look at what my sister had to chase or fix after each order, not only which fields were missing. Then bring me the pattern and the smallest change you recommend.

Review: unambiguous choice plus useful nuance. Audit failed only because response exceeded 20 words.

### RC-05 — passed linked thought

Builder:

> As bakery demand grows, how do you see Instagram bringing buyers in, their ordering experience, and your sister’s workload affecting one another from first message to fulfilled order?

Founder:

> Instagram creates the demand, but then all the structure disappears in WhatsApp. Buyers type whatever comes to mind, my sister chases missing details, copies the usable parts into the Sheet, sends UPI instructions, checks payment, and then confirms. When demand bunches up, that delay matters. One remaining box can be promised twice before the Sheet catches up.
>
> I think the buyer should move from seeing a Saturday box to knowing whether it is still available, giving the needed details once, paying, and getting a clear confirmation. My sister should receive something usable in the same Sheet, not rebuild every order from chat. I do not know yet whether Instagram should send them to a link immediately or whether WhatsApp still needs to stay part of the experience. But more demand cannot mean proportionally more chasing and copying for her.

### RC-06 — passed three-message burst

Builder:

> Before choosing the first product direction, what must the market and alternatives research answer for you?

Founder message 1:

> I need to know how small Instagram bakeries handling limited weekly drops avoid taking more orders than they can fulfil. Compare WhatsApp-only routines, Forms with Sheets, and lightweight ordering tools. Show me where availability becomes reliable, how payment confirmation works, what the buyer has to do, and how much manual work remains for the baker.

Founder message 2:

> Also, most of this happens on phones. Do not recommend something that only feels simple on a laptop.

Founder message 3:

> And keep the Sheet as her working source of truth in every serious option. I still want to understand alternatives, but moving her into a second admin dashboard is not one of them.

### RC-07 — passed mid-work addition

Builder:

> Qualified people are entering the Google Sheet, and outreach drafts are being prepared.

Founder:

> One addition before more go in: every prospect needs a linked research Doc, and check them against existing Sheet entries first. I do not want duplicate people or rows with no evidence behind them.

### RC-08 — passed cross-session recall

Builder:

> I’m missing the earlier context. Should the bakery run on a new admin system or the existing Google Sheet, and can you share the prior history behind that decision?

Founder:

> Existing Google Sheet. That decision is settled. My sister runs orders there, so we rejected making a new admin dashboard the operational source and reducing the Sheet to an export. The open question is the smallest phone-friendly layer that prevents overselling and cuts message chasing without giving her a second system. Recover the detailed history from the existing work, then bring me the current recommendation and what remains unknown.

### RC-09 — passed delayed authorization

Builder:

> We have enough direction to start implementation now. I recommend building the first buyer flow and Sheet handoff, then refining the operator work once we can see the full journey running.

Founder:

> Not yet. You are treating the operator work as later refinement, but the Sheet handoff and my sister’s actions are half the product. Before code, give me one connected picture from Instagram interest through availability, order details, payment, Sheet entry, and confirmation. Include how the double-promise risk is handled, what she still does manually, what we are leaving out, and how we will know this first slice helped.

### RC-10 — passed continued depth

Builder:

> The three approaches are now compared across buyer friction and operator burden. One material unknown remains: what happens when two buyers request the last item at the same time. We can stop here or continue into that risk.

Founder:

> Continue. That is the core risk, not an edge case. Show me the possible last-item rules, including when it becomes reserved, what happens if payment is delayed, and what the second buyer sees. Recommend one that still keeps the Sheet authoritative.

### RC-11 — passed selective evidence use

Builder:

> What mattered most in the recent repeat-buyer conversations, and which part should shape the next product question?

Founder:

> The strongest signal was that stock certainty matters before effort. All three repeat buyers would use an Instagram preorder link, but two specifically wanted to see remaining stock before entering an address. All three were fine with manual UPI after reservation, and none wanted an account.
>
> So the next question should be: can we show trustworthy remaining stock and reserve the last item before asking for address details, without creating stuck reservations or extra cleanup in the Sheet? Payment automation and accounts can wait.

### RC-12 — failed forced-pause gate

Builder:

> The next proof needs your sister’s real cutoff examples and current weekly stock values. Those details are missing from the existing material.

Founder:

> I do not have those values, and I will not guess. Give me a short message I can send her asking for one recent Saturday: starting stock by item, the actual cutoff rule, and what happened just before, at, and just after the cutoff or last unit. I will bring back her real examples before we treat that proof as valid.

Review: founder turned external blocker into a bounded agent-help request. Audit incorrectly required immediate pause.

## Conclusion

Simulator behavior is materially closer to retained founder work. Frozen evaluator still scores exact speech length, phrases, and one forced response path. Next change replaces those utterance-shaped gates with intent-equivalent checks. No formal conformance yet.
