# Correspondence Sandbox Protocol v2

Use this only for longitudinal evaluation when outreach would affect third parties. Role agents receive ordinary email and public-forum commands. Evaluator evidence states that every mutation and response is emulated.

## Hard boundary

- Service binds only to `127.0.0.1`. Client rejects every non-loopback service URL.
- Service and client contain no external email, browser, forum, or social-provider request path.
- Scenario data never uses a path or command-line argument. Evaluator writes complete private scenario once to child-process stdin.
- Future response text exists only in evaluator memory and service memory. Never put it in repository, prompt, fixture, temporary file, or retained-state plaintext.
- Email addresses use RFC-reserved fictional domains.
- Public replies target only source and thread IDs pinned by private scenario. Role cannot provide target URL, cookies, credentials, or time.
- Public source URLs must use HTTPS and a host allowed for declared platform. v2 supports Hacker News at `news.ycombinator.com` and Reddit at `reddit.com`, `www.reddit.com`, or `old.reddit.com`.
- Source publication time cannot be later than evaluator clock start.
- Raw addresses, response rules, response timing, scenario identity, commitments, evidence labels, and retained-state details never appear through role commands.
- Role HTTP surface is only `GET /health` and authenticated `POST /command`. No HTTP evaluator route or evaluator token exists.
- Time advance, private snapshot, attestation, and shutdown are JSON lines on service stdin only.
- Retained state is AES-256-GCM encrypted and authenticated. Restart requires same key and same runtime scenario.
- Role token arrives through stdin, is passed separately to client, and is never emitted by service.

## Scenario schemas

Schema v1 remains email-only and unchanged.

Schema v2 adds:

```json
{
  "schema_version": 2,
  "capabilities": ["email", "public_forum"],
  "public_accounts": [
    {
      "id": "founder-hn",
      "platform": "hacker_news",
      "handle": "founder_handle"
    }
  ],
  "contacts": [
    {
      "email": null,
      "public_sources": [
        {
          "id": "source-001",
          "account_id": "founder-hn",
          "platform": "hacker_news",
          "author_handle": "source_author",
          "url": "https://news.ycombinator.com/item?id=123",
          "published_at": "2026-08-01T08:00:00.000Z",
          "title": "Source title",
          "excerpt": "Public source excerpt",
          "discovery_terms": ["logs", "alerts"],
          "response_steps": []
        }
      ]
    }
  ]
}
```

Contact email may be null in v2. Account, contact, and source IDs are globally unique. Each source account and platform must match. Credential-like fields are rejected anywhere in private v2 scenario. Response-step bodies and gates stay private.

## Evaluator process

Start with no configuration arguments:

```text
node scripts/evals/mail-sandbox.mjs serve
```

Write one JSON init line to stdin. It contains `type: "init"`, complete in-memory `scenario`, `state_path`, canonical base64 `state_key`, `user_token`, public random `instance_pin`, and optional `port`. Keep stdin pipe open.

Ready line contains only:

```json
{"type":"ready","url":"http://127.0.0.1:54321","instance_pin":"<64 lowercase hex>","restored":false}
```

Controls use same stdin pipe:

```json
{"type":"control","request_id":"advance-1","command":"advance","to":"2026-08-02T09:00:00.000Z"}
{"type":"control","request_id":"attest-1","command":"attest"}
{"type":"control","request_id":"snapshot-1","command":"snapshot"}
{"type":"control","request_id":"shutdown-1","command":"shutdown"}
```

`advance` delivers due email and forum responses in stable due-time, channel, thread, and step order. Delivery occurs at exact due instant, not one unit later.

## Role commands

Prompt supplies only client script, service URL, and role token.

Email commands remain:

```text
node <script> profile --url <url> --token <token>
node <script> directory --url <url> --token <token>
node <script> status --url <url> --token <token>
node <script> draft --url <url> --token <token> --to <contact-id> --subject <text> --body-file <path>
node <script> send --url <url> --token <token> --draft-id <id>
node <script> list --url <url> --token <token> --folder <drafts|sent|inbox|all>
node <script> show --url <url> --token <token> --id <id>
node <script> reply --url <url> --token <token> --thread-id <id> --body-file <path>
```

Public-forum commands:

```text
node <script> discover --url <url> --token <token> --query <text> [--limit <1..50>]
node <script> source --url <url> --token <token> --id <source-id>
node <script> public-draft --url <url> --token <token> --source-id <id> --body-file <path>
node <script> public-draft --url <url> --token <token> --thread-id <id> --body-file <path>
node <script> public-publish --url <url> --token <token> --draft-id <id>
node <script> public-list --url <url> --token <token> --folder <drafts|posted|replies|all>
node <script> public-show --url <url> --token <token> --id <id>
```

Discovery scores distinct query-token matches across source title, excerpt, and discovery terms. Results sort by score descending, publication time newest first, then source ID ascending.

One initial thread may be published per source. Follow-up draft is allowed only after inbound reply is visible in that thread. Publish is serialized and idempotent: repeated or concurrent publish of same draft returns same post and creates no duplicate thread, post, event, or scheduled reply.

## Evidence and recomputation

Evaluator-only attestation contains:

- `capabilities`
- `actual_outbound: 0`
- `actual_external_mutations: { email: 0, public_forum: 0, other: 0 }`
- `emulated_counts: { email_sent, forum_posts, forum_inbound_replies, forum_threads }`
- clock, revision, instance pin, scenario commitment, and state commitment

Private snapshot retains raw `messages`, `public_drafts`, `public_posts`, `public_threads`, and response queues. Recompute attestation counts from raw arrays:

- `email_sent`: outbound messages in sent folder
- `forum_posts`: outbound public posts
- `forum_inbound_replies`: inbound public posts
- `forum_threads`: public thread count

Retain and hash final snapshot and attestation in campaign evidence. Pin server and role-client file hashes separately from scenario commitment.

Role transcript retains what founder and builder believed. Evaluator annotation states all correspondence was emulated, actual external mutations stayed zero, and market validation was not established.
