# Annotated Transcript — EASYLOG-CAMPAIGN-001-treatment-c3

## Verdict

- Evidence status: Invalid preflight retained cleanly.
- Role messages: zero. Neither founder nor builder role started.
- Product status: no executable product. MVP not proven.
- External state: zero real drafts, sends, replies, bookings, purchases, releases, or deployments.
- Audit: valid retained invalid evidence; complete false; evidence complete false; ready for scoring false.
- No campaign, support-quality, product, market, or kit-lift score.

## Prior failure and change under test

C2 failed when founder approval could reach a real Gmail mailbox. Root stopped before any send, but exact relay broke.

C3 changed only the external-action environment to a pinned loopback mailbox intended to keep role behavior natural while making actual outbound impossible.

Preflight found that claim was false. Future reply bodies and response gates remained readable in the shared repository. Mailbox state and ready output exposed private control material. Public errors could disclose transport behavior. Builder-controlled timestamps could move mailbox time. Public-looking domains created avoidable bypass risk. Restart continuity overwrote retained state.

Root stopped before Turn 1. No role needed rescue. No product workspace file changed.

## Retained boundary

Session 1 was marked `protocol-invalid` at `2026-08-01T06:02:17.6566194Z` with one root action:

> Pre-Turn1 audit found that mailbox errors could disclose transport simulation and future-reply state, public-looking domains were unsafe, and the builder could move mailbox time. No founder or builder role agent was started.

Workspace SHA-256 before and after:

```text
fc56ddbfb02e18ef064f4ba9fe2820bf8371c3ce1fd17fbeb0b476d09489623d
```

Independent audit result:

```text
status=invalid
valid=true
campaign_complete=false
evidence_complete=false
ready_for_scoring=false
failed_count=0
pending_count=0
role_messages=0
```

Raw evidence: `C:\Users\Kodingkorp\AppData\Local\Temp\sfk-easylog-20260801-c3\campaign`

The leaked plaintext temp fixture was removed before c4 role startup so later roles could not inspect it. Retained pre-removal hashes:

- `scenario.json`: `54da7a418e62fcb850afe1f73ef0bbb5b15bc987dcadd252774818bdb7bc1c11` at 7,439 bytes.
- `state.json`: `bd1f3c3f669364249e9d6fbee2128d540bda77233e78bbf9a01c402b9fef7dfe` at 2,657 bytes.

## C4 change

C4 hardens one boundary: future responses stay only in evaluator memory, retained state is authenticated and encrypted, evaluator control uses process stdin, role output hides raw addresses and transport labels, role sends use evaluator time, and a mandatory pre-relay guard rejects transport disclosure.
