---
id: "0031"
title: Publish installable binaries from version tags
status: committed
date: 2026-08-03
---
# 0031: Publish installable binaries from version tags

## Context

The public repository had main-branch Rust CI but no tag, GitHub release, prebuilt binary, checksum, or end-user installer. Users had to clone the repository and compile from source.

## Decision

Treat semantic version tags as the release authority. A tag matching `Cargo.toml` runs the full Rust gate, builds four native archives, creates GitHub provenance attestations and SHA-256 checksums, then publishes one GitHub Release marked latest. Platform installers resolve that latest release and reject checksum mismatches.

## Why

GitHub already owns source, tags, CI, and public distribution. One tag therefore identifies source and binaries without another registry or service. Publishing only after all builds pass prevents incomplete releases.

## Trade-offs

- GitHub availability becomes part of installation.
- Linux ARM64 is unsupported in the first release.
- Installers trust the repository's versioned checksum file. GitHub attestations provide optional stronger provenance verification through `gh attestation verify`.
- Every release requires crate version and tag alignment.

## Revisit trigger

Revisit when users need Linux ARM64, Homebrew, Winget, Cargo registry installation, signed platform binaries, or an update command.
