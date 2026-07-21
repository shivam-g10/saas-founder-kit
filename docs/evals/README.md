# Eval Guidance

Derive evals from the SaaS requirements and risks. Prefer deterministic tests and recorded evidence. The founder's coding agent can apply a project-specific rubric when judgment is needed. Do not add a separate LLM judge by default.

Every meaningful run reports:

- cases and rubric version
- pass and failure evidence
- quality movement
- latency
- model, provider, and infrastructure usage
- cost per successful result when measurable
- founder review and correction load

The first product eval is the hackathon dogfood. It passes only when the critical journey deploys and a fresh Claude or Codex session can identify intent, current state, decisions, risks, and next action without the original chat.
