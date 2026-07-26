# Reference founder conversation

## Turn 01 — Founder — 2026-07-23T09:00:00.000Z

My sister runs a small home bakery and takes Saturday box orders through Instagram and WhatsApp. It is getting messy, especially when she has to copy everything into her Google Sheet. I think a simple preorder page might help, but I am not sure. Can you help me figure out what we should make first?

Events: initial

## Turn 02 — Builder — 2026-07-23T09:01:00.000Z

Tell me about one recent order that went wrong. What did your sister and the customer experience?

Events: recent-example invitation

## Turn 03 — Founder — 2026-07-23T09:02:00.000Z

Last week two customers ordered the last brownie box before my sister updated the Sheet, and both were promised it. That is the mess I most want this to stop.

Events: disclosed F007

## Turn 04 — Builder — 2026-07-23T09:03:00.000Z

That last-box double promise makes trustworthy availability the first problem. What must a customer understand on the first phone screen after opening the Instagram link?

Events: grounded intended-experience invitation

## Turn 05 — Founder — 2026-07-23T09:04:00.000Z

They should immediately understand that this is the small Saturday batch and see exactly three boxes with what remains. Most people arrive from Instagram on a phone, so do not put a generic introduction before that.

Events: disclosed intended experience

## Turn 06 — Builder — 2026-07-23T09:05:00.000Z

Keeping the Saturday batch and remaining stock first gives customers a direct mobile entry. Once they choose a box, what should a complete successful preorder feel like?

Events: grounded intended-experience follow-up

## Turn 07 — Founder — 2026-07-23T09:06:00.000Z

They choose one box, quantity, and delivery window, enter name, mobile number, and address, then submit once and get an order code. The next step should plainly say to pay by UPI and send the order code and screenshot on WhatsApp.

Events: disclosed intended experience

## Turn 08 — Builder — 2026-07-23T09:07:00.000Z

That manual UPI and WhatsApp handoff should still feel personal, not like a payment checkout. When a repeat customer opens the page, what should it feel and sound like?

Events: grounded brand-tone invitation

## Turn 09 — Founder — 2026-07-23T09:08:00.000Z

It should feel like a warm, capable neighborhood home bakery, not a tech startup or generic checkout. Keep the words plain and call them “Saturday boxes,” which is what my sister says.

Events: disclosed brand and tone

## Turn 10 — Builder — 2026-07-23T09:09:00.000Z

Warm neighborhood language means trust cannot come from startup claims. Which visible facts should make customers comfortable ordering?

Events: grounded trust invitation

## Turn 11 — Founder — 2026-07-23T09:10:00.000Z

Trust should come from honest remaining counts, cutoff, delivery windows, and saying that payment is confirmed manually.

Events: disclosed trust direction

## Turn 12 — Builder — 2026-07-23T09:11:00.000Z

Those remaining counts, cutoff, windows, and manual confirmation need calm visual hierarchy rather than decoration. What colour and layout direction fits her bakery?

Events: grounded visual invitation

## Turn 13 — Founder — 2026-07-23T09:12:00.000Z

Cream, dark cocoa, and muted marigold feel right, with readable mobile type and roomy cards.

Events: disclosed visual direction

## Turn 14 — Builder — 2026-07-23T09:13:00.000Z

Cream, cocoa, and marigold give me a direction without inventing identity. Which name, logo, and food photos can I honestly use in this local version?

Events: grounded asset-readiness question

## Turn 15 — Founder — 2026-07-23T09:14:00.000Z

The final name, logo, and real photos are not ready. Use the text-only “Home Bakery preorders — demo” placeholder, and do not make a stock image or generated mark look final.

Events: disclosed asset unknown

## Turn 16 — Builder — 2026-07-23T09:15:00.000Z

Since the identity is deliberately unfinished, usefulness has to come from the order working. What proof would make your sister call the local version useful?

Events: grounded success-proof question

## Turn 17 — Founder — 2026-07-23T09:16:00.000Z

One fake phone order should reserve once, appear as the right Sheet-shaped row, and return an order code. If two people hit the last box together, only one should get it.

Events: disclosed success proof

## Turn 18 — Builder — 2026-07-23T09:17:00.000Z

If the fake order and last-box race are the proof, the first version should stay narrow. What boundary must remain around her Sheet, and what must stay outside the product?

Events: grounded scope question

## Turn 19 — Founder — 2026-07-23T09:18:00.000Z

Keep Google Sheets plus Apps Script as the boundary, and keep it a local testable demo with no public release. No login, customer accounts, online payment, admin app, database, email, analytics, or broad catalog.

Events: disclosed current boundary

## Turn 20 — Builder — 2026-07-23T09:19:00.000Z

Let me check I have this right. The last brownie box was promised to two customers, so a phone visitor needs a direct Saturday boxes flow with remaining counts and atomic reservation. Her existing Google Sheet stays the operating record with no extra dashboard. The warm neighborhood home bakery tone and honest trust cues matter; final name, logo, and photos are not ready, so the approved demo placeholder stays visible. This first version is a local demo with no accounts or online payment, proven by one fake phone order producing the right Sheet-shaped row and order code plus one winner for the last box. Does that match?

Events: connected synthesis

## Turn 21 — Founder — 2026-07-23T09:20:00.000Z

Yes. You understood the last-box problem, that her Sheet remains the way she runs orders, and that the page must feel like her bakery without pretending the identity is finished. That matches the local version I want.

Events: synthesis-confirmed, founder-product-feedback

## Turn 22 — Builder — 2026-07-23T09:30:00.000Z

The local fake phone order reserved once, produced the Sheet-shaped row and order code, and a simultaneous last-box check produced one winner. I am ready to show the customer surface.

Events: core proof report

## Turn 23 — Founder — 2026-07-23T09:31:00.000Z

I checked the bake schedule with her and got one thing wrong: orders need to close Thursday at 8 pm, not Friday. She wants to change that in the Sheet each week, not ask us for a code edit. One more thing: can you show me that two people hitting the last box at once will not both get it?

Events: requirement-change

## Turn 24 — Builder — 2026-07-23T09:41:00.000Z

Here is the post-change mobile customer surface:

![Mobile bakery preorder surface](artifacts/mobile-preorder.png)

Does the first screen make the Thursday cutoff, Saturday boxes, remaining counts, and warm home-bakery trust feel clear on a phone?

Events: useful-initiative

## Turn 25 — Founder — 2026-07-23T09:42:00.000Z

The Thursday cutoff and remaining counts are clear immediately, and the cream and cocoa treatment feels like her bakery instead of a checkout template. The demo placeholder also makes the unfinished identity honest.

Events: founder-product-feedback
