# System Overview

## Current boundary

The current release is a local Rust CLI. Claude and Codex use repository instructions directly. No hosted service, database, or network API exists.

```mermaid
flowchart TD
    F["Founder"] --> A["Claude or Codex"]
    A --> G["AGENTS.md and product docs"]
    A --> C["sfk CLI"]
    C --> S["Compact YAML state"]
    C --> D["Markdown truth"]
    S --> A
    D --> A
    A --> P["Founder SaaS code and providers"]
    P --> D
```

## Modules

- `cli`: typed command-line contract
- `commands`: one module per command
- `domain`: state types and invariants
- `templates`: generated repository guidance
- `docs`: product truth, decisions, research, architecture, and eval guidance

## Boundaries

- File input is untrusted and parsed through the versioned state schema.
- External tool inspection runs only `--version`.
- Initialization refuses an existing kit state and does not overwrite root agent guidance.
- Credentials are never accepted or stored by the current CLI.
- External release and provider portal actions remain outside the current CLI.

## Future adapters

Claude and Codex packages should remain thin. They teach conversation behavior and invoke the same CLI contract. Platform-specific state must not fork product truth.
