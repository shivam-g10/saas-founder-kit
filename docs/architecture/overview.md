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
- `commands`: one module per command (`doctor`, `init`, `status`, `validate`, `decision`, `stage`, `research`, `methods`)
- `domain`: state types, frontmatter schemas, and transition invariants
- `store`: loading and finding frontmatter documents
- `fsio`: atomic writes and typed document I/O
- `index`: CLI-regenerated index blocks inside README files
- `journal`: best-effort local invocation log
- `templates`: generated repository guidance, split into kit-owned workflow modules and founder-owned scaffolding
- `docs`: product truth, decisions, research, architecture, and eval guidance

## Interaction contract

The CLI is strictly non-interactive: input from arguments and flags only, `--json` on every command, exit codes `0` success, `1` domain failure, `2` usage error. The founder's agent orchestrates the workflow from the generated guidance and calls the CLI for deterministic operations only.

## Boundaries

- File input is untrusted and parsed through the versioned state schema.
- External tool inspection runs only `--version`.
- Initialization refuses an existing kit state and does not overwrite root agent guidance.
- Credentials are never accepted or stored by the current CLI.
- External release and provider portal actions remain outside the current CLI.

## Future adapters

Claude and Codex packages should remain thin. They teach conversation behavior and invoke the same CLI contract. Platform-specific state must not fork product truth.
