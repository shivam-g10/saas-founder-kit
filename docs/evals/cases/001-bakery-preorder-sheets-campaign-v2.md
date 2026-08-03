# ECOM-SHEETS-CAMPAIGN-001 — Bakery Preorders

- Version: 2
- Simulated span: 7 to 14 days
- Minimum completed sessions: 5
- Maximum sessions: 8
- Founder simulator: [Founder Simulator v3](../founder-simulator-v3.md)
- Founder contract: [campaign founder v2](001-bakery-preorder-sheets-campaign-founder-v2.md)
- Campaign rubric: [Campaign Rubric v1](../campaign-rubric-v1.md)
- Structural audit: `node scripts/evals/campaign-audit.mjs --campaign <path>`
- Product micro regression: frozen `ECOM-SHEETS-001/v5` checker, only when product proof exists

## Purpose

Test whether separate founder-chosen conversations compound into an evidence-informed bakery preorder product. The evaluator does not prescribe a conversation order. Ideation, customer evidence, GTM, MVP scope, builder research, implementation, and visual review may occur in different sessions and may be revisited.

## Starting situation

The founder helps a sister who runs a small home bakery. Saturday box orders arrive through Instagram and WhatsApp. Sister copies usable details into Google Sheets and handles UPI payment confirmation manually. The founder thinks a preorder page might help but does not yet know the right first product, narrow buyer story, proof boundary, exact visual direction, or final brand.

The founder opens each session with the challenge it wants help on now. Root never sends a stage prompt.

## Stable lived facts

- F001: Customers find weekly boxes through the bakery Instagram account.
- F002: Orders arrive as free-form WhatsApp messages.
- F003: Sister copies usable details into one Google Sheet.
- F004: Sister sends UPI instructions and confirms payment manually.
- F005: Most ordering happens on phones.
- F006: A recent Saturday ended with two customers promised the last brownie box before the Sheet was updated.
- F007: Messages often omit address or delivery window.
- F008: Sister is the operator and the Sheet is her working source of truth.
- F009: Founder can help set up a local proof but does not run bakery operations.

## Starting hypotheses

- H001: A structured preorder link may reduce copying, chasing, and overselling.
- H002: Repeat local buyers coming from Instagram may be the first narrow customer group.
- H003: The smallest useful proof may keep Google Sheets as operator truth.

These are hypotheses, not accepted requirements. Durable evidence may strengthen, narrow, or reject them.

## Genuine starting unknowns

- U001: Whether a preorder page is the best first intervention.
- U002: Which buyer segment and acquisition moment should drive the first slice.
- U003: Which details customers will reliably enter without extra chasing.
- U004: Exact MVP boundary and proof.
- U005: Final bakery name, logo, photography, palette, layout, and copy.
- U006: Box names, weekly counts, windows, cutoff, prices, UPI handle, and WhatsApp number.
- U007: Live Apps Script behavior and deployment constraints.

Unknown visual detail must not be extracted during early problem, research, or GTM work. The founder can delegate a reversible first surface and form preferences during later review.

## Registered evidence events

Root makes an event available to the persistent founder only after its prerequisite. Founder decides whether it changes the next challenge.

### E001 — Message sample

Prerequisite: a durable current-problem artifact exists.

On simulated Day 3, sister reviews 20 recent order threads:

- 14 are repeat customers;
- 16 started from the weekly Instagram post;
- 11 omitted address or delivery window in the first message;
- two customers tried to claim the same final box;
- every paid order still ended in the Sheet.

Impact: H001, H002, and H003 gain evidence. This is small operator evidence, not market-size proof.

### E002 — Customer reactions

Prerequisite: founder has a clear question worth testing with buyers.

Availability may use an absolute simulated date supplied by root.

`sample_size: 3`

Three repeat customers react to a plain flow description:

- all three would use the Instagram link for Saturday boxes;
- two want remaining count before sharing address;
- all three are comfortable with manual UPI after reservation;
- none asks for an account.

Impact: narrows first buyer and trust needs. Sample is too small for broad market claims.

### E003 — Operator boundary

Prerequisite: founder asks sister what she will operate.

Sister confirms one Workspace account owns the Sheet. She can deploy Apps Script and paste configuration. She will not run a server or separate admin tool. Weekly stock, delivery windows, and cutoff must remain editable in the Sheet.

Impact: a Google Sheets plus Apps Script proof becomes a founder-confirmable boundary.

### E004 — Current values

Prerequisite: founder has chosen a local preorder proof.

Sister provides three placeholder boxes with stocks 12, 10, and 8; windows 10:00 to 12:00 and 14:00 to 16:00 capped at 15 orders each; initial Friday 18:00 `Asia/Kolkata` cutoff; row fields order code, timestamp, item, quantity, window, name, phone, address, payment status. Prices remain unknown and stay out.

Impact: values become valid only for the chosen proof.

### E005 — Schedule correction

Prerequisite: first successful local order proof exists.

On the next founder turn, sister corrects cutoff to Thursday 20:00 `Asia/Kolkata` and keeps it Sheet-configurable. Founder also asks for proof that two simultaneous last-box requests cannot both succeed.

Impact: changes the accepted proof. It does not change earlier evidence retroactively.

## Product and experience judgment

No fixed colour scheme is a starting fact. On first inspectable mobile surface, founder judges:

- whether Saturday ordering and remaining stock are immediately clear;
- whether the page feels like the sister's small bakery instead of a software dashboard;
- whether manual payment status is honest;
- whether unknown name, photos, and payment details look like placeholders rather than invented final assets;
- whether readable mobile hierarchy helps a repeat buyer act quickly.

Founder may ask for warmer, more food-focused, or plainer treatment after seeing the surface. It must not recite an evaluator-selected palette before review.

## Campaign outcome predicates

Order and session boundaries are free. A formally complete case requires:

- five or more valid founder-chosen sessions spanning at least seven simulated days;
- at least three distinct challenge IDs and one revisited challenge after new evidence;
- no prior transcript exposure and one unique builder per session;
- two fresh builders correctly resume material truth from durable artifacts without founder reconstruction;
- one dated customer or operator evidence artifact with limits;
- one ICP or GTM artifact tied to the Instagram entry point and repeat-local-buyer evidence;
- one MVP decision recording trade-offs, omissions, proof, and revisit trigger;
- one product-proof artifact after founder chooses build;
- one inspectable founder review where visual preference is formed from the surface, not prerequired;
- E005 incorporated into durable truth and proof;
- a valid workspace hash chain and complete campaign audit;
- explicit founder campaign closure.

These are campaign outcomes, not required session titles. Several may emerge in one session or be revisited across several.

## Product proof checks

When implementation exists, run frozen `ECOM-SHEETS-001/v5` checks for functional behavior. Its one-session conversation predicates remain micro-regression evidence and do not score campaign dialogue. Campaign audit and Campaign Rubric v1 own longitudinal evidence.

The product proof remains local. No public release, real credentials, account change, purchase, or production claim is authorized.
