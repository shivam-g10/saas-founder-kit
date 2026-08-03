# Inquiry and Help Engine

The engine keeps uncertainty explicit without turning the founder conversation into a workflow UI.

```mermaid
flowchart TD
    F["Founder chooses conversation challenge"] --> N["One explicitly focused knowledge need"]
    N --> K{"Need kind"}
    K -->|"Founder fact"| A["Ask founder"]
    K -->|"Market or builder fact"| R["Research"]
    K -->|"Material choice"| D["Recommend; founder decides"]
    K -->|"Product proof"| E["Experiment"]
    K -->|"Delivery gap"| B["Build"]
    K -->|"Acceptance"| V["Rendered review"]
    K -->|"External dependency"| W["Wait"]
    A --> P["Evidence and actual learning"]
    R --> P
    D --> P
    E --> P
    B --> P
    V --> P
    W --> P
    P --> C{"Completion condition met?"}
    C -->|"No"| N
    C -->|"Yes"| X["Resolve, defer, or invalidate"]
    X --> Y["Update canonical artifacts and close or pause challenge"]
    Y --> F
```

## Boundaries

- Rust owns IDs, state transitions, one active focus, research links, deterministic help selection, and the executable research brief.
- Rust never chooses the conversation challenge or auto-focuses an old need. The supported agent records the founder's challenge and explicitly focuses a related need.
- The supported agent owns need framing, conversation, research quality, recommendations, implementation, and plain-language translation.
- The founder supplies domain facts and product judgment and retains material decision authority.
- A functional specialist may gather bounded evidence only when platform and repository contracts allow. It never talks to the founder or writes canonical state.
- Research verification proves minimum evidence shape and freshness, not factual truth. Product proof remains executable evidence.

## Persistence

`inquiry.yaml` is compact agent-only routing state. It retains the active founder challenge and open needs, not a conversation transcript. Need closure retains evidence references and learning so a fresh agent can distinguish original expectation from observed result. Research frontmatter carries zero or more need IDs. `sfk validate` checks both directions remain structurally sound.

For a research need, orientation also emits the lane, exact decision impact, source policy, comparison branches, stop condition, expected evidence, linked-note freshness, first command or refresh action, and worker boundary. This is generated at use time so research does not begin as an open-ended persona prompt.

Acceptance review is not complete until its need closes. Durable closeout may update `inquiry.yaml` beside alignment, plan, state, and journal so a fresh agent cannot be routed back to an accepted screen. Closing focus does not select the next queued need; the founder chooses the next challenge first.
