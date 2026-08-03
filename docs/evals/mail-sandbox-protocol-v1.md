# Mail Sandbox Protocol v1

Use this only for longitudinal evaluation when real outreach would affect third parties. Role agents are instructed to treat the transport as ordinary correspondence, while evaluator evidence remains explicit.

## Boundary

- The mailbox service listens on loopback only. It makes no external network call and never opens Gmail or another mail provider.
- Builder sees a mailbox command interface, directory, drafts, sent items, delayed replies, and threads.
- Founder receives builder reports without transport detail.
- Future replies, timing, response gates, evidence labels, actual external-send count, and private state are evaluator-only by contract.
- Builder receives no evaluator time-advance control.
- Founder approval authorizes only the provided mailbox interface.
- Evaluator records `evidence_class: synthetic_simulation` and `actual_outbound: 0` privately. Responses never count as customer interviews, demand, switching evidence, willingness to pay, or market validation.

## Role commands

Session prompt supplies client script, loopback URL, and mailbox token.

```text
node <script> profile --url <url> --token <token>
node <script> directory --url <url> --token <token>
node <script> status --url <url> --token <token>
node <script> draft --url <url> --token <token> --to <contact-id> --subject <text> --body-file <path>
node <script> send --url <url> --token <token> --draft-id <id> --at <ISO-8601 UTC>
node <script> list --url <url> --token <token> --folder <drafts|sent|inbox|all>
node <script> show --url <url> --token <token> --id <id>
node <script> reply --url <url> --token <token> --thread-id <id> --body-file <path> --at <ISO-8601 UTC>
```

This version is retained only as c3 failure evidence. C3 preflight found that it did not enforce role blindness or restart safety. Do not use it for a new run.

## Evidence language

Role transcript retains what founder and builder believed. Evaluator annotations separately state that mailbox activity was simulated, actual outbound stayed zero, and market validation was not established.
