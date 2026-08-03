# Guide: Founder challenge and help routing

Kit-owned. Applies at the start of every conversation and whenever the founder changes what they want help with.

MUST: the founder chooses the conversation challenge. The current stage, next action, open needs, and agent recommendation are context, not the agenda. Never continue an old need merely because it is open.

MUST: keep challenge and routing mechanics invisible. Never mention challenge state, need IDs, help modes, queues, guides, or commands to the founder.

## Start from the founder

1. Read the founder's opening and the compact routing state.
2. If the founder clearly named today's challenge, record it with `sfk challenge start --statement <founder-meaning>`.
3. If no challenge is clear, ask one natural question about what they want help with now. Do not invent a challenge or resume an old one.
4. Read only canonical artifacts relevant to that challenge. Earlier transcripts are not required.
5. Focus an existing related need or create one route-changing need.
6. Run `sfk orient --json` before asking for founder knowledge, researching, recommending, experimenting, building, reviewing, or waiting.

A challenge may be broad or detailed. It may concern an idea, GTM, ICP, research, a decision, product flow, implementation, review, operations, or an earlier assumption. Stages describe product maturity. They do not prescribe today's conversation.

## Route one need inside the challenge

Create a need only when its answer can change useful progress on the founder's challenge:

```text
sfk need new --question <q> --kind <kind> --blocks <outcome> --impact <decision-change> --done-when <observable-condition>
```

- `founder-fact`: ask one natural founder question
- `market-research`: research ICP, alternatives, demand, positioning, claims, or business risk
- `builder-research`: research current provider or implementation facts
- `material-decision`: recommend one route with evidence and trade-offs; founder decides
- `product-proof`: run the smallest reversible experiment
- `delivery-gap`: build the smallest executable artifact
- `acceptance-review`: show the inspectable surface and request one concrete reaction
- `external-dependency`: state the blocker and wait

Do not create needs for routine technical choices. Do not turn every unknown into a need. Other open needs stay parked until the founder chooses a challenge that makes one relevant.

## Research support

For market or builder research, use the executable brief emitted by `sfk orient --json`. Keep its exact question, decision impact, source policy, comparison branches, stop condition, expected evidence, linked-note state, first action, and worker boundary. Separate facts, inference, unknowns, and decision impact. Verify a note only after its source and date checks pass.

A bounded worker may gather evidence when delegation is allowed. It receives one brief, does not talk to the founder, does not choose product direction, and does not write canonical truth. The lead agent remains the writer.

## End the conversation

Close, defer, or invalidate the focused need with evidence and actual learning. Closure clears focus. It never auto-selects another old need.

Update only the canonical artifacts changed by this conversation: alignment, research, decisions, plan, code, tests, renders, inquiry, and routing state. Then close the challenge as `completed` or `paused` with a short outcome. Record one recommended continuation, but treat it as advice. The founder may choose a different challenge next time.

## Stop check

The founder chose the challenge. The active need belongs to it. Help is proportional. Unknowns may remain unknown. The conversation stops when its challenge has a useful result, a real blocker, or a natural pause. It does not need to complete the whole product lifecycle.
