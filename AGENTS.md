# AGENTS

## Mission

Build a small, dependable Rust CLI that helps Claude and Codex support a solo founder from idea through SaaS delivery.

## Read first

1. `docs/product/vision.md`
2. `docs/product/alignment.md`
3. `.saas-founder-kit/state.yaml` when present
4. Relevant decision and research note

## Rules

- Founder owns product and business decisions. Do not judge idea quality.
- Facts, inference, unknowns, and decision impact stay separate.
- Keep market research separate from builder research.
- Current provider claims need dated primary sources.
- Record why a material decision exists, its trade-offs, and revisit trigger.
- Use progressive commitment. Do not force future decisions into the current stage.
- Agent-only state stays compact. Human docs stay plain.
- KISS and DRY. Strong types. Logical modules. Runtime validation at boundaries.
- Test critical and stable behavior. No coverage target.
- Run format, Clippy, and tests. Do not substitute `cargo check` for Clippy.
- Detect OS before generating automation.
- Update flow documents when conceptual systems change.
- Never write secrets. Never perform external release actions without founder approval.
