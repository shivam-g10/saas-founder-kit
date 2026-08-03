# 004: Installable tagged binary

## Outcome and boundary

- Done means one semantic version tag publishes tested `sfk` archives for Windows x86-64, Linux x86-64, Intel macOS, and Apple Silicon macOS, plus checksums and latest-release installers.
- Scope covers GitHub Actions, installation scripts, README use instructions, `v0.1.0`, and live install verification. Package registries and automatic upgrades stay out.

## Questions to answer

- Can tagged source pass the existing Rust gate before any release is created?
- Can each supported archive install through the documented latest-release path with checksum verification?

## Assumptions that change the plan

- GitHub Releases remains the source of truth because repository, tags, Actions, and public downloads already live there. Test with one published tag and release-asset inspection.
- Native Rust builds need no platform libraries beyond each hosted runner. Test every matrix target before publication.

## Work breakdown

- Add tag-triggered verification, four target builds, pinned first-party artifact actions, provenance attestations, checksums, and release publication. Serves R-010 and R-016. Verify workflow syntax and tagged CI.
- Add PowerShell and POSIX installers that resolve the latest release, verify SHA-256, install `sfk`, and run its version command. Serves R-010. Verify isolated install directories.
- Document install, first use, source build, supported targets, and CLI reference. Serves R-001 and R-010. Verify commands against current help output.

## How this could fail

- A tag and crate version diverge. Release verification rejects the tag before building.
- A partial or replaced download installs silently. Installers require the release checksum before copying the binary.
- One platform fails after another publishes. Publication waits for every matrix build.

## Verification state

- Proven: repository has passing main-branch Rust CI and no existing release or tag.
- Proven: current CLI reports `sfk 0.1.0`; crate version and planned first tag are aligned.
- Proven: Actionlint accepts both workflows. PowerShell and POSIX shell syntax pass. Isolated Windows and WSL Linux installs resolve a test latest release, verify SHA-256, install the binary, and run `sfk --version`; Windows rejects a bad checksum before installation.
- Proven: release build, fresh-project README flow, Cargo package verification, Rust formatting, strict Clippy, 37 Rust tests, and 123 eval-script tests pass.
- Pending: commit and main CI, tag push, four hosted builds, release publication, live asset checksum verification, and clean-room latest install.
- Founder actions outstanding: none. Founder explicitly requested CI/CD and an installable latest tagged binary.
- Next action: publish and verify `v0.1.0`, then use installed `sfk` in one real project.
