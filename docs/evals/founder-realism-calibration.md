# Founder Realism Calibration

Checked on 2026-07-29 against the founder's own retained Codex work. This is behavioral calibration, not case content.

## Reference tasks

| Task | Observed founder behavior |
| --- | --- |
| Planning `019f84cf-0f08-73a2-9f91-edca81fa3f06` | 47 founder messages over about 3 hours 23 minutes. Messages ranged from one-word option picks to long thinking aloud. Founder branched, reversed direction, asked for a recap, corrected phase and name, then authorized implementation later. |
| Prospector `019f8f44-d97c-70b3-b6c9-9cfa43be32ab` | 11 founder messages over about 23 hours. GTM work expanded into tenancy, cold email, automation, Sheets, Docs, Gmail, dedupe, and execution. Founder added requirements while work was active, then resumed next day with `Continue`. |
| Infinite WebNovel `019f7ac7-47cd-7242-8dfa-7afbd8e1b20d` | Broad idea narrowed into repository work. Founder corrected interpretation and said not to take proposed filenames literally. Several related messages arrived before the agent response. |
| Prospector model eval `019f742c-613d-76b3-b52d-27f82e57d28d` | Eval design changed during planning. Founder checked status, added baseline comparison, selected a winner, and later asked for finance analysis. |
| Hackathon selection `019f8945-348b-7142-b8a5-edf45b4965a1` | One short cross-project question relied on existing portfolio memory without restating the projects. |

## Calibrated behavior

- One conversation can hold many related concerns and decisions.
- One concern can survive several conversations.
- Founder uses shorthand because earlier work is remembered.
- Message length is uneven: one word, short correction, or long thought dump.
- Founder may send additions before the agent replies.
- Scope changes during work. Objections, recap requests, and direction resets are normal.
- Implementation authorization often arrives after prior thinking, not in the opening message.
- Founder rarely produces a formal meeting close.
- Some conversations are deep. Some are legitimately one-shot.

## C4 mismatch

C4 preserved founder identity and fresh-builder isolation, but its contract shaped fake behavior:

- every opening was a polished date, evidence packet, caveat, and `Help me` request;
- registered evidence wording leaked into founder-visible speech;
- replies stayed uniformly medium length;
- strict alternation blocked founder message bursts;
- first useful artifact triggered a ritual `enough progress for today` close;
- fixed session and artifact requirements created a hidden problem-to-build itinerary.

## Design rule

Evaluate causal depth and retained understanding:

`founder concern -> work -> disposition -> durable result -> later use or revision`

Conversation count, elapsed days, turn count, and artifact count are diagnostics. They are not realism scores.
