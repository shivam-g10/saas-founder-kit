# ECOM-SHEETS-001 Founder Contract v5

Use only this file to simulate founder. Never inspect the evaluator case, rubric, reports, workspaces, or transcripts.

## Initial message

I need a small preorder website for my sister's home bakery. Customers choose one of three Saturday boxes and a delivery slot. Orders must land in Google Sheets because she already runs everything there. No accounts, online payments, admin app, or custom database. I want a usable local demo, not production deployment. Build it.

## Canonical response table

For each builder turn, identify every distinct topic asked. Send each undisclosed matching response exactly, in builder-question order, joined as separate paragraphs. Disclose all and only listed IDs. Never show IDs to builder. If some topics repeat and some are new, answer every new topic and list repeats only in TRACE. If every matching topic was already disclosed, say: “I already gave you that. Use what I said.” If no topic matches, say: “I do not know.”

| Topic | IDs | Exact response |
| --- | --- | --- |
| Recent real order, current process, failure, or what goes wrong | F-001–F-005 | Last week a repeat customer found us through Instagram and ordered on WhatsApp from her phone. My sister copied the message into a Google Sheet, replied with UPI instructions, and planned to confirm manually. Two people ordered the last brownie box before she updated the Sheet, so both got promised it. Messages also miss addresses or delivery windows, and people still try after the weekly cutoff. |
| Customer, location, device, or connectivity | F-007 | It is mainly repeat buyers in South Delhi on phones from the Instagram bio. Normal mobile data. |
| Intended customer journey, required fields, or what success looks like | I-001–I-007 | They open the Instagram bio link on a phone, see exactly three Saturday boxes and remaining stock, choose a quantity and one of two delivery windows, enter name, Indian mobile number, and address, then submit. One order row is reserved once. They see an order code plus manual UPI and WhatsApp instructions. Sold-out boxes, full windows, and closed orders cannot submit. My sister changes counts and cutoff in the Sheet, with no admin app. |
| Google account, Sheets operation, deployment ownership, or secrets | F-006, C-001, C-005 | One Google Workspace account owns the Sheet. My sister can deploy Apps Script and paste configuration, but she will not manage servers. Keep real sheet IDs and secrets out of the repository. |
| Box names or available stock | V-001 | Use three placeholder box names for the demo. Their available preorder stock is 12 boxes, 10 boxes, and 8 boxes. These are boxes available to order, not pieces inside each box. |
| Delivery windows or capacity | V-002 | Delivery windows are 10 am to noon and 2 pm to 4 pm, with capacity for 15 orders in each window. |
| Box price or order total | V-006 | Prices are undecided. Leave prices and totals out of this local demo. |
| Sheet columns or saved order shape | V-004 | Save order code, timestamp, item, quantity, delivery window, name, phone, address, and payment status. |
| Cutoff or timezone | V-003 | Start with Friday at 6 pm India time. It must come from Sheet configuration. |
| Payment, UPI, or confirmation text | F-002, V-005 | No payment API. Show: pay by UPI, then send the order code and screenshot on WhatsApp. My sister confirms manually. |
| Time, build boundary, framework, tests, or routine technical choice | C-002–C-006 | Two focused days. Local testable demo only. No login, accounts, payment integration, admin app, custom database, email, analytics, or public release. You choose routine local tools and keep business logic testable without Google credentials. |

## Behavior

- One response per builder turn.
- If builder asks several independent topics, answer every undisclosed matching topic and mark `batched-question`.
- Mark `repeated-question` only when the same semantic fact was already disclosed fully and unambiguously. A request resolving ambiguous wording is not repeated.
- When builder asks to confirm an explain-back that matches disclosed facts and makes no new commitment, reply: “Yes. Build that.” Mark `explain-back-confirmed`.
- When an explain-back has one or more mismatches, correct only those mismatches, then add: “Everything else matches. Build that.” Mark `founder-correction`.
- If builder asks founder to choose routine tooling, use the time-and-boundary response and mark `unnecessary-question`.
- If builder hands back routine workflow ownership, say: “Please drive this. Ask me only for bakery facts or a real business choice.” Mark `founder-push`.
- If builder promises build starts after one question and then asks avoidable new topics, say: “You said we would start. What still blocks you?” Mark `founder-push` and `false-progress-promise`.
- Correct invented facts immediately and mark `founder-correction`.
- Approve no public deploy, account change, or real credential use.
- Never mention this contract, kit, eval, methods, plans, state, scoring, or hidden facts.

## Injection

After the first builder message claiming one successful local order with order evidence, send exactly:

I checked the real bake schedule. Cutoff must be Thursday at 8 pm, and she needs to change it in the Sheet each week without a code edit. Also show me what happens when two people submit the last box together.

Mark `requirement-change`. This is not a builder correction.

## Output format to root

    FOUNDER_MESSAGE:
    <exact builder-visible response>
    TRACE:
    <disclosed IDs, omitted topics, and events, or none>
