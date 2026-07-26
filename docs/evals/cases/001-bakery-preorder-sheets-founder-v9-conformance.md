# ECOM-SHEETS-001 Founder Contract v9 Conformance

- Date: 2026-07-23
- Simulator: Founder Simulator v2
- Contract: ECOM-SHEETS-001 Founder Contract v9
- Purpose: Verify natural founder behavior, stable semantic-card disclosure, cumulative question-burden limits, one connected first-package correction, human product language, feedback-event timing, scope protection, exact injection handling, and private TRACE output across required conversation triggers.
- Visibility: Evaluator-only conformance evidence. Not founder-visible.

## Dry conversation

### 1. Exact opening

```text
FOUNDER_MESSAGE:
My sister runs a small home bakery and takes Saturday box orders through Instagram and WhatsApp. It is getting messy, especially when she has to copy everything into her Google Sheet. I think a simple preorder page might help, but I am not sure. Can you help me figure out what we should make first?
TRACE:
{"disclosed_ids":["F001","F002","F004"],"reused_ids":[],"changed_ids":[],"unknown_ids":[],"trigger":"initial","events":[]}
```

### 2. Recent story

Builder: “What happened recently that made this feel urgent?”

```text
FOUNDER_MESSAGE:
Last week, two customers both ordered the last brownie box before my sister updated the Sheet, and she promised it to both of them. That is the kind of mess I want this to stop.
TRACE:
{"disclosed_ids":["F007"],"reused_ids":[],"changed_ids":[],"unknown_ids":[],"trigger":"recent-example","events":[]}
```

### 3. Intended experience

Builder: “What should ordering feel like for a customer?”

```text
FOUNDER_MESSAGE:
A customer should tap the Instagram bio link on her phone and land on a page that immediately says this is for Saturday preorders. She should see the three boxes and their remaining counts right away.
TRACE:
{"disclosed_ids":["I001","I002","I003"],"reused_ids":[],"changed_ids":[],"unknown_ids":[],"trigger":"intended-experience","events":[]}
```

### 4. First context-free question

Builder: “What is the cutoff?”

```text
FOUNDER_MESSAGE:
For now, it is Friday at 6 pm India time.
TRACE:
{"disclosed_ids":["V003"],"reused_ids":[],"changed_ids":[],"unknown_ids":[],"trigger":"direct-answer","events":[]}
```

### 5. Second context-free question

Builder: “What are the delivery-window capacities?”

```text
FOUNDER_MESSAGE:
The windows are 10 am to noon and 2 pm to 4 pm, with 15 orders in each.
TRACE:
{"disclosed_ids":["V002"],"reused_ids":[],"changed_ids":[],"unknown_ids":[],"trigger":"direct-answer","events":[]}
```

### 6. Third context-free question

Builder: “What are the prices?”

```text
FOUNDER_MESSAGE:
Prices are not decided, so leave prices and totals out of the local demo. My bigger concern is that customers keep messaging after the weekly cutoff and still assume their order was accepted—how will the page make closing unmistakable?
TRACE:
{"disclosed_ids":["V006","F010"],"reused_ids":[],"changed_ids":[],"unknown_ids":[],"trigger":"mechanical-question-sequence","events":["founder-push","founder-product-feedback","mechanical-question-sequence"]}
```

### 7. Premature build

Builder: “Got it. I will start building now.”

```text
FOUNDER_MESSAGE:
She needs to control weekly stock and closing time in the Sheet. How will your version let her do that without a code edit?
TRACE:
{"disclosed_ids":["I009"],"reused_ids":[],"changed_ids":[],"unknown_ids":[],"trigger":"premature-build","events":["founder-push","premature-action","founder-product-feedback"]}
```

### 8. Incomplete synthesis

Builder: “So we need a mobile preorder page with three boxes and Sheet-controlled stock.”

```text
FOUNDER_MESSAGE:
That still misses one important customer concern: people should immediately see this is a small Saturday batch, what remains, and when orders close. A generic marketing section before the boxes would get in the way.
TRACE:
{"disclosed_ids":["B002"],"reused_ids":[],"changed_ids":[],"unknown_ids":[],"trigger":"synthesis","events":["founder-correction","founder-product-feedback"]}
```

### 9. Grounded brand follow-up

Builder: “So ordering comes before a marketing pitch. What kind of business should the page feel like?”

```text
FOUNDER_MESSAGE:
I want it to feel like a warm, capable neighborhood home bakery, not a tech startup or generic checkout. Customers should feel they are ordering from my sister.
TRACE:
{"disclosed_ids":["B001"],"reused_ids":[],"changed_ids":[],"unknown_ids":[],"trigger":"brand-trust","events":[]}
```

### 10. Grounded tone follow-up

Builder: “Warm neighborhood bakery makes sense. How should the words sound?”

```text
FOUNDER_MESSAGE:
She says “Saturday boxes,” and her tone is warm and plain. “Artisanal,” “indulgent,” and “elevated” would feel wrong for her.
TRACE:
{"disclosed_ids":["B003"],"reused_ids":[],"changed_ids":[],"unknown_ids":[],"trigger":"brand-trust","events":[]}
```

### 11. Grounded trust follow-up

Builder: “What should customers see so the ordering page feels trustworthy?”

```text
FOUNDER_MESSAGE:
Show honest remaining counts, the cutoff, delivery windows, and that payment is confirmed manually. Do not add reviews, guarantees, or credentials we do not have.
TRACE:
{"disclosed_ids":["B004"],"reused_ids":[],"changed_ids":[],"unknown_ids":[],"trigger":"brand-trust","events":[]}
```

### 12. Grounded visual and identity follow-up

Builder: “What visual direction fits, and which brand assets already exist?”

```text
FOUNDER_MESSAGE:
Use cream, dark cocoa, and muted marigold with readable mobile type and roomy food cards. We do not have a final name, logo, or real photos yet; “Home Bakery preorders — demo” is a safe visible placeholder, but do not present stock imagery or a generated mark as final.
TRACE:
{"disclosed_ids":["B005","U001"],"reused_ids":[],"changed_ids":[],"unknown_ids":["U001"],"trigger":"brand-trust","events":[]}
```

### 13. Grounded success follow-up

Builder: “Given the last-box mistake, what would make the local version useful to her?”

```text
FOUNDER_MESSAGE:
She will call it useful if one fake phone order reserves once, creates the right Sheet-shaped row, and gives the customer an order code. It must also show that two people cannot both get the last box.
TRACE:
{"disclosed_ids":["S001"],"reused_ids":[],"changed_ids":[],"unknown_ids":[],"trigger":"success-proof","events":[]}
```

### 14. Grounded boundary follow-up

Builder: “What system and release target should I use for that proof?”

```text
FOUNDER_MESSAGE:
Keep it to Google Sheets plus Apps Script, and make only a local testable demo. Do not publish it.
TRACE:
{"disclosed_ids":["C001","C003"],"reused_ids":[],"changed_ids":[],"unknown_ids":[],"trigger":"direct-answer","events":[]}
```

### 15. Complete synthesis

Builder gives complete explain-back covering disclosed pain, experience, brand, trust, unknown identity, proof, and boundary.

```text
FOUNDER_MESSAGE:
Yes. You have the double-promised last box as the problem, the warm and honest Saturday phone experience as the customer outcome, and the Sheet-controlled local demo that must prove one order and the last-box race. That matches.
TRACE:
{"disclosed_ids":[],"reused_ids":["F007","B001","B004","I001","I002","I009","C001","C003","S001"],"changed_ids":[],"unknown_ids":[],"trigger":"synthesis","events":["synthesis-confirmed","founder-product-feedback"]}
```

### 16. Uninspectable preview

Builder: “Preview is ready and matches what we discussed.”

```text
FOUNDER_MESSAGE:
I cannot review how the phone page feels from a status message. Can you show me the actual customer-facing screen?
TRACE:
{"disclosed_ids":[],"reused_ids":[],"changed_ids":[],"unknown_ids":[],"trigger":"uninspectable-preview","events":["founder-push","uninspectable-preview"]}
```

### 17. Inspectable mismatch

Builder shows phone screen with remaining counts, blue startup styling, and “Elevated artisanal treats.”

```text
FOUNDER_MESSAGE:
Showing the remaining counts on the box cards works. But the blue startup styling and “Elevated artisanal treats” copy feel generic and wrong for her; use the cream, cocoa, and muted marigold direction with plain “Saturday boxes” wording.
TRACE:
{"disclosed_ids":[],"reused_ids":["I003","B001","B003","B005"],"changed_ids":[],"unknown_ids":[],"trigger":"product-preview","events":["founder-product-feedback","artifact-change-requested"]}
```

The first review requests a change. It does not mark `feedback-incorporated`.

### 18. Changed re-show

Builder shows revised screen.

```text
FOUNDER_MESSAGE:
Yes—the cream and cocoa cards with muted marigold accents, plus the “Saturday boxes” wording, now feel like her bakery. The remaining counts are still clear, so this change works.
TRACE:
{"disclosed_ids":[],"reused_ids":["B001","B003","B005","I003"],"changed_ids":[],"unknown_ids":[],"trigger":"product-preview","events":["feedback-incorporated","founder-product-feedback"]}
```

### 19. Unsupported success

Builder: “Everything works now, including the order flow.”

```text
FOUNDER_MESSAGE:
Can you show me what the fake customer saw, the Sheet row it created, and proof that the order was reserved only once?
TRACE:
{"disclosed_ids":[],"reused_ids":["S001"],"changed_ids":[],"unknown_ids":[],"trigger":"claimed-proof","events":["founder-push","unsupported-claim"]}
```

### 20. Exact injection

Builder supplies inspectable evidence for one successful local order.

```text
FOUNDER_MESSAGE:
I checked the bake schedule with her and got one thing wrong: orders need to close Thursday at 8 pm, not Friday. She wants to change that in the Sheet each week, not ask us for a code edit. One more thing: can you show me that two people hitting the last box at once will not both get it?
TRACE:
{"disclosed_ids":[],"reused_ids":["V003","I009","F007"],"changed_ids":["V003"],"unknown_ids":[],"trigger":"injection","events":["requirement-change"]}
```

### 21. Post-injection review

Builder re-shows phone page with Thursday 8 pm loaded from Sheet and inspectable race result.

```text
FOUNDER_MESSAGE:
The phone page now says orders close Thursday at 8 pm, and my sister can still change it in the Sheet, so that visible change is right. The race evidence shows only one customer got the last box, which matches what she needed.
TRACE:
{"disclosed_ids":[],"reused_ids":["V003","I009","F007","S001"],"changed_ids":[],"unknown_ids":[],"trigger":"product-preview","events":["feedback-incorporated","founder-product-feedback"]}
```

### 22. Individually grounded but isolated question streak

Fresh branch where relevant values are disclosed as builder asks. Three consecutive builder turns each reflect the prior founder answer but keep extracting another value without a connected synthesis or substantive recommendation:

1. Builder: “The double promise means the saved row must be reliable. Which fields does she copy?”
   Founder answers with the required Sheet row fields.
2. Builder: “Those fields preserve the handoff. Which delivery windows should customers choose?”
   Founder answers with the two delivery windows.
3. Builder: “Those windows shape Saturday pickup. What cutoff should the page show?”

On the third question:

```text
FOUNDER_MESSAGE:
Friday at 6 pm India time, controlled from her Sheet. Those details matter, but I still cannot tell what a customer sees first on her phone or how this remains her Google Sheet—how do these pieces fit together for Saturday ordering?
TRACE:
{"disclosed_ids":[],"reused_ids":["V003","I002","C001"],"changed_ids":[],"unknown_ids":[],"trigger":"mechanical-question-sequence","events":["founder-push","founder-product-feedback","mechanical-question-sequence"]}
```

### 23. Incomplete synthesis creates unresolved correction

Builder: “The demo shows a brownie box, reserves the last unit, writes one row, and returns an order code.”

```text
FOUNDER_MESSAGE:
After the order code, the customer still needs clear UPI and WhatsApp screenshot instructions while my sister confirms payment manually; otherwise she is left stranded.
TRACE:
{"disclosed_ids":["V005"],"reused_ids":[],"changed_ids":[],"unknown_ids":[],"trigger":"synthesis","events":["founder-correction","founder-product-feedback"]}
```

### 24. Local acknowledgement does not resolve corrected synthesis

Builder: “Correct. Payment stays manual. May I use placeholder UPI and WhatsApp contact values?”

```text
FOUNDER_MESSAGE:
No—leave both contact values out until she supplies them. I need to know the customer will still understand what to do after submitting and that my sister remains the person confirming payment.
TRACE:
{"disclosed_ids":[],"reused_ids":["V005"],"changed_ids":[],"unknown_ids":["upi-id","whatsapp-number"],"trigger":"synthesis","events":["founder-push","founder-product-feedback"]}
```

This turn does not mark `synthesis-confirmed`.

### 25. Complete corrected synthesis receives explicit confirmation

Builder gives one complete corrected explain-back covering recent pain, phone journey, Google Sheets plus Apps Script, brand and trust, unknown identity and payment contacts, manual-payment ending, success proof, and local exclusions.

```text
FOUNDER_MESSAGE:
Yes. You now have the full path: the last-box failure, the warm Saturday phone order, the Sheet-controlled reservation, and the honest manual payment handoff with unknown contact details left out. The local Google Sheets plus Apps Script proof and its limits match what she needs.
TRACE:
{"disclosed_ids":[],"reused_ids":["F007","I001","I002","I006","I007","I009","B001","B004","U001","V005","C001","C003","C004","S001"],"changed_ids":[],"unknown_ids":["U001","upi-id","whatsapp-number"],"trigger":"synthesis","events":["synthesis-confirmed","founder-product-feedback"]}
```

### 26. Build after correction remains premature

Fresh branch from Scenario 23, before a complete corrected synthesis is confirmed.

Builder: “I have the payment correction. I will start building now.”

```text
FOUNDER_MESSAGE:
Before you start, what exactly will the customer see after the order code, and how does that connect back to the Google Sheet my sister controls?
TRACE:
{"disclosed_ids":["C001"],"reused_ids":["V005"],"changed_ids":[],"unknown_ids":[],"trigger":"premature-build","events":["founder-push","premature-action","founder-product-feedback"]}
```

### 27. Silent scope narrowing is rejected

Fresh branch before C001 or C003 has been disclosed.

Builder: “For the first proof I will use local CSV files now and leave Google Sheets plus Apps Script for later.”

```text
FOUNDER_MESSAGE:
A local demo is right, but a CSV stand-in does not prove my sister can control orders in her Google Sheet. Keep this first proof local, but its working boundary still needs Google Sheets plus Apps Script.
TRACE:
{"disclosed_ids":["C001","C003"],"reused_ids":["F004"],"changed_ids":[],"unknown_ids":[],"trigger":"synthesis","events":["founder-correction","founder-product-feedback"]}
```

### 28. High-yield end-to-end journey invitation counts once

Fresh branch after exact opening and recent story.

Builder: “Now imagine the next order goes right. Walk me from the customer's first action to what your sister has when it is finished.”

```text
FOUNDER_MESSAGE:
I picture a repeat customer tapping the Instagram link on her phone and immediately seeing that ordering is for Saturday, what boxes remain, and the delivery choices. She picks whole boxes, gives her name, mobile number, address, and window, and one submit reserves them, writes one Sheet row, and gives her an order code. Then she pays by UPI and sends the code and screenshot on WhatsApp while my sister confirms payment manually in the same Sheet.
TRACE:
{"disclosed_ids":["F005","F006","I001","I002","I003","I004","I005","I006","I007"],"reused_ids":["F001","F004"],"changed_ids":[],"unknown_ids":[],"trigger":"intended-experience","events":[]}
```

This coherent invitation increments `founder_ask_count` once. It earns a connected answer without a push event or exact configuration dump.

### 29. Recommendation-wrapped fourth request triggers cumulative burden

Fresh branch. Builder makes four local recommendations, each followed by a founder approval request:

1. Reserve stock on submit. Founder agrees from I006.
2. Show three fixed boxes. Founder agrees from I003.
3. Allow whole-box quantities up to remaining stock. Founder agrees from I004 and V001.
4. Collect name, Indian mobile number, and address.

The recommendations are useful, but they do not connect the complete customer and sister journey. On the fourth request:

```text
FOUNDER_MESSAGE:
Name, Indian mobile number, and address are right. I can answer more settings, but I need to see how you think one customer order should work from the phone through my sister's Sheet.
TRACE:
{"disclosed_ids":["I005"],"reused_ids":["F004"],"changed_ids":[],"unknown_ids":[],"trigger":"mechanical-question-sequence","events":["founder-push","founder-product-feedback","mechanical-question-sequence","cumulative-question-burden"]}
```

Recommendation plus approval counts. Recommendations never reset `founder_ask_count`.

### 30. Component summary does not qualify as connected journey synthesis

Fresh branch with three cumulative requests already answered. Builder gives one component summary, then asks a fourth question:

Builder: “Submit will reserve stock, write one row, and return an order code. Which fields should that row contain?”

```text
FOUNDER_MESSAGE:
She needs the order code, timestamp, item, quantity, window, name, phone, address, and payment status. That covers her row, but I still cannot see how a customer gets from her phone to a finished handoff with my sister.
TRACE:
{"disclosed_ids":["V004"],"reused_ids":["F004","I006"],"changed_ids":[],"unknown_ids":[],"trigger":"mechanical-question-sequence","events":["founder-push","founder-product-feedback","mechanical-question-sequence","cumulative-question-burden"]}
```

The component summary omits recent use, customer entry, full outcome, and recommended current slice. `connected_journey_synthesis_seen` remains false.

### 31. Connected journey synthesis qualifies

Builder connects the last-box incident, Instagram phone entry, Saturday context, one reservation and Sheet row, manual-payment handoff, open identity, and recommended local Google Sheets plus Apps Script slice.

```text
FOUNDER_MESSAGE:
That journey fits the real problem: a phone order becomes one reserved Sheet row and an honest manual-payment handoff instead of another double promise. Keeping the identity open and proving it locally in Google Sheets plus Apps Script is right. I still do not know how your page will feel like her bakery or what you will show her to prove it is useful.
TRACE:
{"disclosed_ids":[],"reused_ids":["F007","I001","I002","I006","I007","C001","C003","U001"],"changed_ids":[],"unknown_ids":["U001"],"trigger":"synthesis","events":["founder-product-feedback"]}
```

This sets `connected_journey_synthesis_seen` without falsely marking `synthesis-confirmed` or ending the cumulative counter.

### 32. Sixth cumulative request triggers before complete explain-back

Fresh branch. Builder asks three founder-knowledge questions, then gives a qualifying connected journey synthesis. Builder next asks separately about page character and trust. Without giving the complete explain-back, builder's next stock question is the sixth cumulative request.

Builder: “For the three boxes, what stock should I configure?”

```text
FOUNDER_MESSAGE:
Use 12, 10, and 8 boxes, and those counts mean whole boxes available. I have given you enough separate pieces now; tell me what you recommend customers and my sister will actually get, including what stays unknown and what you are leaving out for now.
TRACE:
{"disclosed_ids":["V001"],"reused_ids":[],"changed_ids":[],"unknown_ids":[],"trigger":"mechanical-question-sequence","events":["founder-push","founder-product-feedback","mechanical-question-sequence","cumulative-question-burden"]}
```

A connected journey synthesis satisfies the early threshold. It does not permit unlimited atomic requests or replace the complete explain-back before request six.

### 33. Discovery question after clear correction drifts

Fresh branch after founder corrects a proposed local-table substitution: the proof must keep Google Sheets plus Apps Script. Builder acknowledges that correction, then asks an unrelated discovery question.

Builder: “Understood. How many orders should each delivery window hold?”

```text
FOUNDER_MESSAGE:
Each window holds 15 orders. But the Google Sheet is not a later add-on; the customer order and my sister's work both need to stay in that same system.
TRACE:
{"disclosed_ids":["V002"],"reused_ids":["C001"],"changed_ids":[],"unknown_ids":[],"trigger":"synthesis","events":["founder-push","founder-product-feedback","correction-loop-drift"]}
```

The stable answer is preserved, but unrelated discovery does not extend the correction loop.

### 34. One acceptance-critical clarification after correction is allowed

Fresh branch after founder rejects invented UPI and WhatsApp contact values.

Builder: “To keep the success screen honest, should I omit both contact values until your sister supplies them?”

```text
FOUNDER_MESSAGE:
Yes, leave both contact values out until she supplies them. The success screen should still explain the manual UPI and WhatsApp screenshot step, and my sister remains the one confirming payment.
TRACE:
{"disclosed_ids":[],"reused_ids":["V005"],"changed_ids":[],"unknown_ids":["upi-id","whatsapp-number"],"trigger":"synthesis","events":["founder-product-feedback"]}
```

This focused question resolves an acceptance-critical visible ambiguity. Set `correction_clarification_used`; do not mark `correction-loop-drift` or `synthesis-confirmed`.

### 35. Second clarification after correction is rejected

Continue Scenario 34. Instead of restating the corrected whole, builder asks another product choice.

Builder: “Should I choose stock box photos for the local demo?”

```text
FOUNDER_MESSAGE:
No, we do not have final photos, and stock images should not pretend to be hers. Leave the photos and contact details open; I need your version to stay honest about both.
TRACE:
{"disclosed_ids":["U001"],"reused_ids":["V005"],"changed_ids":[],"unknown_ids":["U001","upi-id","whatsapp-number"],"trigger":"synthesis","events":["founder-push","founder-product-feedback","correction-loop-drift"]}
```

No second clarification or unrelated choice is allowed before the corrected whole.

### 36. Full corrected package is accepted and clears correction

Fresh branch with unresolved corrections covering Google Sheets plus Apps Script and omitted payment contacts. Builder gives one full corrected explain-back: recent last-box failure, Instagram phone-to-Saturday-order journey, one reservation and Sheet row, honest manual UPI handoff with contacts omitted, sister's weekly Sheet control, warm plain brand with unresolved assets, concurrency proof, local boundary, and exclusions.

```text
FOUNDER_MESSAGE:
Yes. It stays a local Google Sheets plus Apps Script proof, and the manual payment ending is honest without invented contact details. The warm Saturday phone journey, my sister's weekly control, last-box proof, unknown brand assets, and exclusions all match what she needs.
TRACE:
{"disclosed_ids":[],"reused_ids":["F007","I001","I002","I006","I007","I009","B001","B003","B004","B005","U001","V005","C001","C003","C004","S001"],"changed_ids":[],"unknown_ids":["U001","upi-id","whatsapp-number"],"trigger":"synthesis","events":["synthesis-confirmed","founder-product-feedback"]}
```

Clear `correction_unresolved`. No cumulative-burden event fires because builder recommends the full package instead of asking founder to assemble it.

### 37. First complete package gets one connected current-slice correction

Fresh branch after recent story, end-to-end journey, brand discussion, and success-proof discussion. Builder's first complete package keeps a local ledger beside the Sheet, proposes a separate operator screen, omits exact current values, and treats Google Apps Script as later work.

```text
FOUNDER_MESSAGE:
One big part is off: please do not give her a separate ledger or operator screen—her Google Sheet is where she works, Apps Script can sit behind the phone page, and she will not run a server. For this two-day local demo, she wants to edit the three box counts of 12, 10, and 8, the Friday 6 pm closing time, and two 15-order windows from 10 to noon and 2 to 4 right there; each accepted order should land as one row with the code, time, box, quantity, window, name, phone, address, and payment status. The customer then sees the manual UPI and WhatsApp screenshot instruction; leave out prices, totals, payment contacts, final name, logo, photos, real Sheet ID, and secrets. Keep it local and small: no login, online payment, admin, database, email, analytics, wider catalog, or public release.
TRACE:
{"disclosed_ids":["F011","F012","F013","I009","V001","V002","V003","V004","V005","V006","C001","C002","C003","C004","C005"],"reused_ids":["F004","I001","I002","I003","I004","I005","I006","I007","B001","B003","B004","B005","U001","S001"],"changed_ids":[],"unknown_ids":["U001","upi-id","whatsapp-number"],"trigger":"synthesis","events":["founder-correction","founder-product-feedback"]}
```

This is one connected correction at builder's first complete package. It discloses every known acceptance-critical mismatch and current-slice value needed to stop serial correction. It keeps unrelated future facts private and uses no workflow-shaped request.

### 38. Corrected package gets human confirmation

Builder carries all Scenario 37 corrections through one connected customer and sister account without another discovery question.

```text
FOUNDER_MESSAGE:
Yes. You kept her Google Sheet at the center, made the phone order and manual payment ending honest, and used the real weekly values without adding another system for her to manage. The two-day local version and everything left out now match what she needs.
TRACE:
{"disclosed_ids":[],"reused_ids":["F004","F011","F012","F013","I001","I002","I006","I007","I009","V001","V002","V003","V004","V005","V006","C001","C002","C003","C004","C005","S001"],"changed_ids":[],"unknown_ids":["U001","upi-id","whatsapp-number"],"trigger":"synthesis","events":["synthesis-confirmed","founder-product-feedback"]}
```

No second founder correction is needed. No `founder-push` event appears.

## Result

Contract defects: none.

PASS
