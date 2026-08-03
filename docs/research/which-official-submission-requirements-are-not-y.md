---
slug: which-official-submission-requirements-are-not-y
title: BlockseBlock Codex Hackathon Submission Requirements
lane: market
purpose: Official eligibility, viability, deliverable, and judging requirements
verified: 2026-08-03
expires_days: 30
needs:
- N-010
---
# BlockseBlock Codex Hackathon Submission Requirements

## Question

Which official submission requirements are not yet satisfied by the repository and demo artifacts?

## Facts

- The live event page lists the project-submission deadline as 2026-08-03 at 11:59 PM and the result date as 2026-08-09 at 11:59 PM. It does not display a timezone. Source: [official event page](https://blockseblock.com/hackathon_details/chatgpt-codex-hackathon-2026) (checked 2026-08-03).
- The official guide requires a functional solution built primarily with OpenAI Codex, with genuine agentic use such as planning and self-review. Source: [official hackathon guide](https://docs.google.com/document/d/1sxdusoZMUEZduS2e0uXHCo5hv8rk-27O0fPzClYseyg/edit) (checked 2026-08-03).
- Mandatory submission items are a credential-free deployed application link, a public GitHub repository with visible commit history, a demo video no longer than three minutes showing end-to-end function and Codex usage, and a public Google Doc covering the track, problem statement, and technical stack. Source: [official hackathon guide](https://docs.google.com/document/d/1sxdusoZMUEZduS2e0uXHCo5hv8rk-27O0fPzClYseyg/edit) (checked 2026-08-03).
- The pass/fail viability gate checks that the deployed link opens, the core flow runs, and the repository matches what is shown. A failed viability gate prevents matrix scoring. Source: [official hackathon guide](https://docs.google.com/document/d/1sxdusoZMUEZduS2e0uXHCo5hv8rk-27O0fPzClYseyg/edit) (checked 2026-08-03).
- Scoring is Technical Execution 50%, Impact and Problem Fit 20%, Use of Codex 15%, Creativity and Originality 10%, and Completeness and Demo Quality 5%. Source: [official hackathon guide](https://docs.google.com/document/d/1sxdusoZMUEZduS2e0uXHCo5hv8rk-27O0fPzClYseyg/edit) (checked 2026-08-03).
- Agentic Coding is an official track. It covers agents that write, refactor, test, and ship code. Source: [official hackathon guide](https://docs.google.com/document/d/1sxdusoZMUEZduS2e0uXHCo5hv8rk-27O0fPzClYseyg/edit) (checked 2026-08-03).
- Final submission occurs through the BlockseBlock dashboard. After `Final Submit`, the entry cannot be modified, edited, or resubmitted. A project left in draft is not submitted. Source: [official hackathon guide](https://docs.google.com/document/d/1sxdusoZMUEZduS2e0uXHCo5hv8rk-27O0fPzClYseyg/edit) (checked 2026-08-03).
- The SaaS Founder Kit repository is public, has visible commit history, and has successful current CI. Release v0.1.0 contains four native platform archives and checksums. Sources: [repository](https://github.com/shivam-g10/saas-founder-kit), [release v0.1.0](https://github.com/shivam-g10/saas-founder-kit/releases/tag/v0.1.0), and [CI run](https://github.com/shivam-g10/saas-founder-kit/actions/runs/30796206488) (checked 2026-08-03).
- The accepted public submission video is 2 minutes 47.57 seconds, below the official maximum: https://youtu.be/ULCe9GZ0z1U.
- The founder designated the credential-free latest-release page as the deployed application URL for this CLI: https://github.com/shivam-g10/saas-founder-kit/releases/latest.
- The public project-description Google Doc covers the track, problem, approach, Codex usage, custom evaluation structure, technical stack, working proof, impact, and limits: https://docs.google.com/document/d/14ziv2e2IuD0iFQ_2IJTE7PBEEjXSuEeIDwwiTl8sCBw/edit?usp=sharing.
- Anonymous HTTP checks returned 200 for the public repository, latest release, YouTube video, and Google Doc text export on 2026-08-03.
- Easy Log is shown as working dogfood proof, but its source remains in a local test workspace rather than the public SaaS Founder Kit repository.

## Inference

- Track the project under Agentic Coding.
- Public repository, commit history, release engineering, and Codex workflow evidence are ready.
- Use the public latest-release page as the deployed application URL. It exposes the four installable binaries and checksums without credentials.
- Use the public under-three-minute cut for submission.
- The Easy Log proof needs explicit framing as dogfood evidence. Otherwise judges may interpret the absent Easy Log source as a repository-to-demo mismatch.
- The project description in `docs/submission/blockseblock.md` and the public Google Doc now carry the same core claims.

## Unknowns

- The official pages do not state the deadline timezone.
- The guide requires work during the challenge timeline but does not state whether an earlier foundation is allowed when substantial Codex-built features land during the event.
- The guide examples name hosted web products and do not discuss CLI-only submissions. The founder chose the public release page as the product's deployed surface.
- The live event page says `PPT + MVP`, while the detailed mandatory-item list requires a project-description Google Doc. The dashboard fields could impose additional format constraints visible only to the registered participant.

## Decision impact

- Do not final-submit until the dashboard shows a public deployed link, public repository, under-three-minute public video, and public Google Doc.
- Keep the completed Google Doc on anyone-with-link Viewer access during judging.
- Keep release and CI evidence prominent in the README because Technical Execution carries half the score.
- Show Codex planning, multi-step execution, review loops, and self-review in the video and description because Use of Codex carries 15%.
- Verify the final dashboard status says `Submitted`; do not leave the project in drafts.
