---
slug: rust-cli-practices
title: Rust CLI implementation practices
lane: builder
purpose: Current crate choices and CLI conventions for the sfk implementation
verified: 2026-07-21
expires_days: 30
---

# Rust CLI Implementation Practices

## Facts

- `serde_yaml` is unmaintained: the repository was archived on 2024-03-25 with final release 0.9.34 and the README states the project is no longer maintained. Source: <https://github.com/dtolnay/serde-yaml> (checked 2026-07-21).
- `serde-saphyr` is an actively maintained YAML serde library: 1.0.0-rc.1 released 2026-07-18, ~3M total downloads, supports both serialization (`to_string`) and deserialization (`from_str`), and emphasizes panic-free parsing and good error reporting. Sources: <https://crates.io/crates/serde-saphyr>, <https://docs.rs/serde-saphyr> (checked 2026-07-21).
- `jiff` (BurntSushi) is the current-generation date-time crate: 0.2.34 released 2026-07-19, 144M downloads, Temporal-inspired. `chrono` remains maintained. Source: <https://crates.io/crates/jiff> (checked 2026-07-21).
- `clap` 4.5 with derive remains the standard argument parser; community guidance recommends errors on stderr, conventional exit codes, respecting `NO_COLOR`, and `assert_cmd` + `predicates` + `tempfile` for CLI integration tests. Sources: <https://rust-cli.github.io/book/>, clap docs (checked 2026-07-21).

## Inference for this product

- Replace `serde_yaml` with `serde-saphyr` for `state.yaml` and frontmatter. An unmaintained parser at the trust boundary contradicts the quality bar.
- Keep `chrono`: usage is UTC timestamps and day arithmetic only, already a dependency. `jiff` is the better choice if timezone or calendar complexity ever appears.
- Hand-roll frontmatter splitting (`---` fences) instead of adding a frontmatter crate: the CLI writes and reads its own format, so twenty lines of owned code beat a dependency.
- Write files atomically: temp file in the destination directory, then rename (`tempfile` as a runtime dependency). Prevents truncated state on crash.
- Exit codes stay `0` success, `1` domain failure, `2` usage (decision 0010); clap supplies `2` natively.

## Unknowns

- When `serde-saphyr` 1.0 finalizes and whether its YAML output formatting stays byte-stable across versions, which matters for deterministic diffs.
- Whether frontmatter round-tripping through serde reorders keys in ways that create diff noise.

## Decision impact

- Dependency changes land in the frontmatter-model step of the current milestone.
- No effect on committed product decisions.
