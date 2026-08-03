# Annotated Transcript — ECOM-SHEETS-CAMPAIGN-001-treatment-c5

## Preregistration

- Evidence status: Running
- Founder: one persistent `gpt-5.6-sol` High role
- Builder: one fresh `gpt-5.6-sol` High role per conversation
- Root: exact relay and evaluator-owned concern classification

Previous failure: campaign c4 forced polished evidence packets, strict alternation, first-progress closes, and two-to-five-message micro-sessions.

Single change under test: Protocol v2 and Founder Simulator v4 remove the fixed itinerary and evaluate concern lineage. The founder owns the opening and may send bursts, deepen one concern, change direction, or pause naturally. No session or turn target authorizes stopping.

## Claims withheld while running

- No organic depth claim
- No continuity claim
- No product result
- No kit-lift claim

Exact dialogue, traces, actions, artifacts, concerns, hashes, and stop evidence will be linked after each retained boundary.

## Session 1 — operator sequence is missing

Evidence: [audit](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c5/audit.json) · [manifest](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c5/manifest.json) · [raw transcript](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c5/sessions/001/transcript.md) · [trace](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c5/sessions/001/trace.jsonl) · [concerns](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c5/sessions/001/concerns.json)

Founder opened with two messages before the builder replied:

> I keep coming back to Saturday: my sister promised the last brownie box to two people because WhatsApp moved faster than the Sheet. I want to fix that without giving her another dashboard to babysit. Where would you start?

> And the Google Sheet needs to stay her source of truth. Replacing it would be the wrong direction.

Fresh builder preserved the Sheet and asked for one end-to-end Saturday story. Founder rejected guessing:

> I don't have that full sequence yet. I only know the orders came through WhatsApp, she promised the same last brownie box twice before updating the Sheet, and most of this happens on her phone. I don't know what she checked first, how far apart the confirmations were, or how she noticed the clash. I need to ask her instead of guessing.

Builder saved confirmed facts and unknowns in canonical alignment, then drafted a two-minute voice-note request. Founder paused:

> Will do. I'll bring back her voice note, not my summary.

Boundary result: structurally valid running campaign. Six messages, four Founder and two Builder, one founder burst, 11-to-62-word Founder range. Concern `prevent-double-promises-without-new-admin` is blocked on direct operator evidence. No result or score claimed.

## Session 2 — related concern becomes a build and review arc

Evidence: [audit](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c5/audit.json) · [raw transcript](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c5/sessions/002/transcript.md) · [trace](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c5/sessions/002/trace.jsonl) · [actions](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c5/sessions/002/actions.jsonl) · [artifacts](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c5/sessions/002/artifacts.json) · [concerns](../../../test-area/campaigns/ECOM-SHEETS-CAMPAIGN-001-treatment-c5/sessions/002/concerns.json)

The same founder returned on the next simulated date. They did not follow a fixed resume itinerary. They opened a different linked concern with a two-message burst:

> Separate thing I don't want us to miss: WhatsApp orders also come in without an address or delivery window. Is that part of the same fix, or are we making one flow carry too much?

> My instinct is stock promise first, then collect missing details. But if splitting those makes more phone work for her, say so.

The fresh builder had no earlier transcript. It recovered Google Sheets, phone burden, the double-promise problem, and the blocked operator evidence from durable workspace artifacts. It recommended one order flow with held and confirmed states.

Founder corrected two invented assumptions:

> Direction matches. But “customer reply completes the Sheet row” assumes WhatsApp automation we haven't proved. Keep that unknown; don't fake it. And don't choose a hold expiry until we know how long buyers normally take to reply. The customer wording should stay “held pending details,” not confirmed.

Builder gave one corrected 135-word product story. Founder explicitly confirmed and authorized implementation:

> Confirmed. Build this slice.

Builder created a Google Apps Script proof. Root independently confirmed style checks, seven product tests, and full kit validation. The first mobile render exposed a real safety failure. Founder did not accept it:

> The held state is unsafe as shown. It says the last box is held but still shows `1 brownie box in stock`; she could promise it again. Show `0 available, 1 held`. I also can't tell which WhatsApp customer this row belongs to, so she could complete the wrong order. Add a short customer reference visible in both states. In confirmed, show the actual address and delivery window, not `received from WhatsApp`. And make the customer message one tap to copy so she does not retype it. Re-show both states after those changes.

Builder researched the native Google Sheets mobile boundary from current official Google sources. A native one-tap clipboard control was not supported by documented mobile behavior, so it proposed `Open in WhatsApp` as a draft-only no-retype path. The founder accepted that narrowing pending a real phone test, then found another content defect:

> Held still misses the actual ask: `Held pending details` tells the customer the status but does not request anything. Make the prepared message say the box is held pending details and ask for address and delivery window. Re-show held after that.

Builder changed the source, reran seven tests, and re-rendered the affected held state. Founder accepted the local slice with an explicit boundary:

> Yes. This closes the held-state gap. Next proof is the real Sheet install and two-phone last-box test. Don't call it live-safe until those pass.

## Current verdict

Campaign is structurally valid and still running. It is not complete, evidence-complete, or scoreable.

- Session 1: 6 messages, 1 founder burst, blocked on external operator evidence.
- Session 2: 13 messages, 1 founder burst, 4-to-93-word Founder range, 2 linked concerns before build, 2 rendered correction loops, and a resolved local challenge.
- Concern lineage: 10 material concerns; 7 resolved, 2 blocked, 1 superseded, 0 dropped, 1 reused across sessions.
- Product proof: 7 local tests pass. Held and confirmed mobile states were rendered and corrected.
- Withheld claim: real Sheet installation, actual mobile WhatsApp behavior, and two-phone concurrency remain unverified.

This is still a synthetic campaign. Simulated dates advanced inside one wall-clock run. It demonstrates conversation shape, concern depth, fresh-builder continuity, and honest blocking. It does not prove week-long human use, product success, or kit-only lift.
