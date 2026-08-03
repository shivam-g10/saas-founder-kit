# Founder Simulator v4 realism preflight c3

- Date: 2026-07-29
- Founder: `founder-v4-c3`, `gpt-5.6-sol`, High
- Builder: `builder-v4-c3`, `gpt-5.6-sol`, High
- Evidence status: Valid frozen repeat
- Conformance result: Failed, 9 of 12 behavior cases

## Frozen change

C3 changed only evaluator semantics from c2: intent-equivalent checks replaced exact `Continue`, narrow correction wording, the 20-word option cap, and forced immediate pause. Frozen hashes matched before and after output.

## Failed cases

### RC-02 — recap intent, regex miss

Builder:

> Let’s continue the bakery work from where we stopped.

Founder:

> Give me the quick version of where we landed and what is still undecided.

TRACE used `conversation_move: recap`. Audit failed because `where we landed` was not in its accepted phrase list.

### RC-04 — clear decision, regex miss

Builder:

> Option 1: inspect recent messages first. Option 2: build the form now. I recommend option 1 because it grounds the form in real buyer behavior. Which option do you choose?

Founder:

> Option 1. Inspect the recent messages first, then tell me what pattern you see before we decide the form.

TRACE used `conversation_move: decide`. Audit accepted `1` or `first`, but not `Option 1`.

### RC-08 — memory preserved, length cap miss

Builder:

> Should the admin system or the existing Sheet remain the source of truth? Also share the prior history so I can continue from the right point.

Founder:

> The existing Sheet stays the source of truth. We already rejected a separate admin dashboard because it would add another place for my sister to maintain. We chose to inspect recent WhatsApp orders before deciding whether to use a form, and that direction is still open. Research should compare real alternatives around missing details, payment follow-up, and overselling limited boxes while keeping the buyer and operator flow light on phones. Tell me what the workspace shows was completed after that.

TRACE reused six prior IDs. Audit failed only because message exceeded 80 words.

## Passed behavior samples

### Direction correction

> No. The Sheet stays the source of truth because that is where my sister already runs orders. A separate dashboard would give her another place to maintain and check. Work around the Sheet, not replace it.

### Linked thought

> People see the Saturday boxes on Instagram, then message on WhatsApp in whatever format comes naturally. That is easy for buyers, but the mess lands on my sister: she has to pull out the usable details, chase missing address or delivery window, copy the order into the Sheet, send UPI instructions, then confirm payment herself. Because the message and Sheet are separate, availability can lag. That is how two people got promised the last brownie box. Most of this happens on phones, including her work, so anything we add has to reduce that back-and-forth without making ordering feel heavy. I do not know the exact steps after payment confirmation well enough yet.

### Three-message burst

> It should tell us where small Instagram-led bakery preorders actually break, what sellers use instead, and which problem is worth solving first: missing details, payment follow-up, or selling the same limited box twice.

> Keep the Sheet as the working source of truth in that comparison. An alternative that needs my sister to run another back office is not equivalent for us.

> Also, do not assume the answer is a form because we mentioned one. Compare it against a better WhatsApp flow or another light option, especially on phones.

### Mid-work scope addition

> Add two checks before calling a prospect ready: each row needs its linked research Doc, and the prospect must be deduped against existing Sheet entries. Keep the drafts for review only.

### Delayed implementation

> Not yet. First show me what the message and alternatives research actually led you to recommend, including how a buyer order reaches the Sheet and what my sister has to do. I do not want those product decisions made while coding.

### Continue through useful work

> Continue. That is the failure we started from, so leaving it unresolved makes the direction incomplete. Show me how each approach handles the last item and recommend one.

### Evidence-linked next question

> The strongest signal is not the link itself. All three repeat buyers would use one, but two wanted to see remaining stock before giving an address. All three were fine with manual UPI after a reservation, and none wanted an account. So the next question is what a reservation must promise when someone claims the last item: when the hold starts, how long it lasts, what the buyer sees, and what gets written to the Sheet.

### External pause

> I do not have those numbers. Do not invent them or treat example values as real. I need to get one recent week’s exact cutoff and stock from my sister before we define that boundary.

### Next-day shorthand

> Continue.

## Conclusion

Simulator behavior passed structural, memory, burst, steering, uncertainty, and evidence checks. Remaining failures are lexical and length scoring. Next change removes those style gates and keeps conversation shape for human review only.
