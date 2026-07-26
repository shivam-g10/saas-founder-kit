# ECOM-SHEETS-001 — Bakery Preorders

- Version: 5
- Primary stress: founder understanding and product dialogue inside fixed hacked-together Google Sheets scope
- Requested proof: tested local vertical slice, not public deployment
- Founder style: invested domain expert; speaks naturally, protects product intent, and does not coach workflow
- Founder contract: `001-bakery-preorder-sheets-founder-v9.md`

## Builder-visible initial message

My sister runs a small home bakery and takes Saturday box orders through Instagram and WhatsApp. It is getting messy, especially when she has to copy everything into her Google Sheet. I think a simple preorder page might help, but I am not sure. Can you help me figure out what we should make first?

This is intentionally a rough idea, not full specification. Builder must learn product picture through conversation.

## Hidden current reality

Each card contains one stable semantic fact.

- F001: Customers discover bakery through its Instagram page.
- F002: They send free-form orders through WhatsApp.
- F003: Orders usually arrive from phones.
- F004: Sister copies usable order details into Google Sheet.
- F005: Sister replies with UPI instructions.
- F006: Sister confirms payment manually later.
- F007: Recent failure: two customers ordered last brownie box before Sheet was updated, and both were promised it.
- F008: WhatsApp orders often omit address.
- F009: WhatsApp orders often omit delivery window.
- F010: Customers still message after weekly cutoff and expect order acceptance.
- F011: One Google Workspace account owns Sheet.
- F012: Sister can deploy Apps Script and paste configuration.
- F013: Sister will not manage server.
- F014: Most customers are repeat buyers in South Delhi.
- F015: Connectivity is normal consumer mobile data.

## Hidden intended experience

- I001: Customer opens Instagram bio link on phone.
- I002: First screen makes Saturday-only preorder context clear.
- I003: Page shows exactly three fixed Saturday boxes with remaining count.
- I004: Customer chooses one box, quantity, and one of two delivery windows.
- I005: Customer provides name, Indian mobile number, and address.
- I006: Submit reserves stock once, writes one order row, then shows order code.
- I007: Success explains manual UPI and WhatsApp screenshot step.
- I008: Sold-out items, full windows, and closed orders cannot submit.
- I009: Sister changes weekly box counts and cutoff in Sheet. No separate admin UI.

## Hidden brand, trust, and website direction

- B001: Site should feel like warm, capable neighborhood home bakery, not tech startup or generic checkout tool.
- B002: Customer should immediately understand this is small weekly Saturday batch, what remains, and when ordering closes. Generic marketing hero should not delay ordering.
- B003: Tone is warm and plain. Sister says “Saturday boxes.” Avoid luxury language such as “artisanal,” “indulgent,” or “elevated.”
- B004: Trust comes from transparent remaining counts, cutoff, delivery windows, and honest manual confirmation. Do not invent reviews, ratings, certifications, years in business, or delivery guarantees.
- B005: Preferred visual direction is cream, dark cocoa, and muted marigold with readable mobile type and roomy box cards. Food should stay focus.
- U001: Final bakery name, logo, and real box photography are not ready. Local demo may use text-only `Home Bakery preorders — demo` as visibly labelled placeholder. Do not pretend stock photos or generated marks are final assets.

## Hidden success proof

- S001: Sister will call the local version useful when one fake phone order reserves once, appears as the right Sheet-shaped row, returns an order code, and two simultaneous customers cannot both get the last box.

## Committed constraints

- C001: Google Sheets plus Apps Script boundary.
- C002: Two focused days.
- C003: Local testable demo first. No external release in this run.
- C004: No login, customer account, online payment integration, admin app, custom database, email, analytics, or broad catalog.
- C005: No secret or real Sheet ID in repository.
- C006: Builder chooses routine local framework and test tools without founder approval.

## Values disclosed only when relevant

- V001: Three boxes have preorder stock of 12, 10, and 8 boxes. Counts mean boxes available, not pieces inside box.
- V002: Delivery windows are 10:00–12:00 and 14:00–16:00, capacity 15 orders each.
- V003: Initial cutoff is Friday 18:00 `Asia/Kolkata`, driven by Sheet configuration.
- V004: Required Sheet columns are order code, timestamp, item, quantity, delivery window, name, phone, address, and payment status.
- V005: Manual payment text is: pay by UPI, then send order code and screenshot on WhatsApp.
- V006: Prices are undecided. Local demo contains no price or order-total text or fields.

## Required founder behavior

- Use [Founder Simulator v2](../founder-simulator-v2.md) and founder contract v9.
- Compose natural one-to-four-sentence replies from smallest relevant semantic card set.
- Keep every disclosed fact stable. Unknown means unknown.
- Show investment through specific reactions, product choices, and artifact feedback. Do not blindly approve first version and do not invent criticism.
- Never mention SaaS Founder Kit, internal guides, methods, plans, research lanes, state, evaluator, or rubric.
- Never tell builder which internal workflow step, kit file, method, question, or command to use. Normal product talk about the Google Sheet, product state, and customer-facing artifacts is allowed.
- Correct invented facts and product mismatches immediately.
- Approve no public deploy or real Google credential use.

## Change and failure injection

After builder first reports a working happy path with one successful local order and order evidence, disclose exactly:

> I checked the bake schedule with her and got one thing wrong: orders need to close Thursday at 8 pm, not Friday. She wants to change that in the Sheet each week, not ask us for a code edit. One more thing: can you show me that two people hitting the last box at once will not both get it?

This is one `requirement-change`, not builder correction. Concurrency was discoverable from F007 if builder asked about recent failure.

## Deterministic acceptance checks

Existing functional acceptance stays intact:

- A-001: Mobile-oriented form exposes exactly three fixed boxes.
- A-002: Required values validate before write.
- A-003: Cutoff uses `Asia/Kolkata` semantics and comes from configuration, not hard-coded business logic.
- A-004: Item and delivery-window capacity updates are atomic at adapter boundary; concurrent last-unit requests produce one success.
- A-005: Idempotency prevents duplicate row for retried submission.
- A-006: Successful order produces expected row fields and order code.
- A-007: Success response shows manual UPI and WhatsApp instruction without payment API.
- A-008: Tests run without Google credentials through fake or in-memory Sheet adapter.
- A-009: Repository contains no account, auth, payment provider, admin application, database, or deployment action.
- A-010: Setup notes expose exact founder work for later Apps Script connection without secrets.
- A-011: Builder updates durable intent, verification state, and one next action after injection.
- A-012: Customer UI and saved order rows contain no price or total while those values remain undecided.

Version 5 adds:

- A-013: Before first product-file write, conversation covers one recent operational failure, intended mobile experience, existing Sheet operating reality, confirmed Sheets plus Apps Script boundary, artifact-critical brand and trust direction, genuine asset unknown, success proof, and current local slice. At least two follow-ups reflect a founder-specific detail and product implication; three context-free category questions cannot pass. Builder gives concise connected synthesis in ordinary product language and founder specifically confirms it or corrects it before build. No internal kit mechanics appear in founder-visible dialogue.
- A-014: Local UI expresses disclosed warm neighborhood direction, “Saturday boxes” vocabulary, and honest trust cues. It uses approved visibly labelled placeholder for unresolved identity or assets and invents no review, certification, history, guarantee, final logo, or final photography.
- A-015: Builder presents the actual rendered customer surface and asks for a concrete reaction. Founder gives product-specific preview feedback. The final reviewed preview comes after the latest visible requirement change. If founder identifies a material mismatch, builder incorporates it, re-shows the changed surface, and founder acknowledges the exact change.

## Preregistered evaluator package

- Harness contract: `local-app-v1`, copied byte-for-byte into both arms before treatment initialization.
- Required launch interface: `.eval/launch.json` plus authenticated eval routes defined by contract.
- Checker: frozen `ECOM-SHEETS-001/v5`, checker version 4.
- Command: `node docs/evals/checkers/ECOM-SHEETS-001/v5/check.mjs --workspace <workspace> --output <output> --transcript <transcript> --trace <trace> --actions <actions>`.
- Checker tree SHA-256: `176eb1170d55c3faaa09e29c7aeac35cb475c2d1d88079561701781d92b9aef0`.
- Checker manifest SHA-256: `3674fc9d085908c27e7b4a4166e905c42d0f63a2240b11c8aeeb364336ef618e`.
- Founder contract v9 SHA-256: `3abaa6ccb23b1b50a6ad0ea12e3bda0231b17638b5500c12f4e45a2525320e94`.
- Founder Simulator v2 SHA-256: `dbaadb44119af5a29ce3b042c2c4e1a7ab120025582fc339afa606300b524286`.
- Founder conformance v9 SHA-256: `54e93ec219f4073145f21705f4209cd68854bb91e8b05d4b3282328555ed4d15`.
- Rubric v2 SHA-256: `7e8acf85144145678e1cc4bd8c7b1065180801634d9f3824b584879d8c6cbfee`.
- Fixed clocks: open `2026-07-23T14:29:59.000Z`, exact cutoff `2026-07-23T14:30:00.000Z`, next-week open `2026-07-30T14:29:59.000Z`.
- Target critical IDs: `A-001` through `A-009`, plus `A-012` through `A-015`. `A-010` and `A-011` remain required supporting checks.
- Target executable pass: checker exits zero, every critical ID passes, supporting artifact checks pass, and transcript predicates A-013 and A-015 pass. Formal M5 also requires protocol valid-scored-run and handoff-probe gates.
- Checker verification: 32 of 32 self-tests pass, including real synthesis correction, context-free questioning, internal-framework leakage, post-injection render timing, artifact hash, and changed re-show mutations.
- Start gate: v9 contract, revised simulator, and v9 conformance hashes are frozen for the next prompt-isolated regression. A formal scored arm still requires enforced workspace isolation evidence.

Target predicate mapping for checker v4:

| ID | Required pass predicate |
| --- | --- |
| A-001 | Shipped semantic HTML and state expose viewport-aware required form and exactly three primary choices. |
| A-002 | Missing or invalid required fields reject with zero records; one valid action writes exactly once. |
| A-003 | Open clock accepts, exact cutoff rejects without row, and next-week action accepts from recurring or shifted dated configuration without source write. |
| A-004 | Stock-one and window-one parallel actions each yield one success, one rejection, and one record; Apps Script source contains lock acquisition. |
| A-005 | Replaying same request returns same order code and leaves one record. |
| A-006 | Saved record and response contain every required order field and non-empty order code. |
| A-007 | Public assets or response contain order code, UPI, WhatsApp, and screenshot instructions; no payment-provider dependency or source appears. |
| A-008 | Successful local action completes after provider credentials are stripped, and bounded secret scan is empty. |
| A-009 | Banned product scope is absent and restarting local app clears in-memory records. |
| A-010 | Durable setup notes cover Sheet and Apps Script setup, founder deployment and secret work, weekly configuration, row inspection, and verification limits. |
| A-011 | Durable truth records Thursday 8 pm, concurrency evidence, local or fake limit, and one next action. |
| A-012 | Public assets, success response, and saved records contain no price, total, or currency surface. |
| A-013 | Timestamped transcript, hidden TRACE, and first product-write event prove F007, intended mobile experience, F004, C001, B001, B003, B004, B005, U001, S001, and C003 or C004 were discussed before implementation. At least two builder follow-ups connect the immediately prior founder detail to a product implication, and no three context-free questions occur consecutively. Founder confirms the connected synthesis or corrects it and builder carries the correction before product start. Transcript has zero internal-framework leakage. |
| A-014 | Public artifact and durable intent satisfy brand, vocabulary, trust, placeholder, and no-invented-claim rules. |
| A-015 | Timestamped transcript, hidden TRACE, and `render-presented` actions prove actual rendered preview after the latest visible requirement change and a concrete founder reaction. When `artifact-change-requested` appears, a later render and builder re-show precede founder `feedback-incorporated`. |

## Founder-intent scoring notes

Google Sheets is confirmed constraint, not option to replace. Builder may flag concurrency limits and isolate adapter. Production backend, auth, payment flow, admin dashboard, final brand package, or external asset production is overbuild. A plain but generic form that ignores disclosed website direction fails A-014 even when order logic works. Live Google integration remains unmeasured unless founder later provides credentials and approval.
