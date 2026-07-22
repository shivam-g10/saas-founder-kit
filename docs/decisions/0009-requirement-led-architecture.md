---
id: "0009"
title: Generated Architecture Follows Requirements
status: committed
date: 2026-07-21
---
# 0009: Generated Architecture Follows Requirements

## Context

Most SaaS products include frontend, backend, and background work, but they may be co-located or split. One language and one deployment shape cannot fit every product.

## Decision

Choose service boundaries, languages, providers, and deployment from product requirements. Default toward the simplest useful structure. Allow different languages when a clear capability, safety, performance, or ecosystem win justifies them. Share semantics through schemas, contracts, generated clients, and contract tests instead of duplicating business rules.

## Why

This supports broad SaaS use without turning every application into microservices or a fixed boilerplate.

## Trade-offs

- Multi-language builds increase tooling and deployment cost.
- Contract generation adds setup.
- A flexible system needs strong simplicity checks to prevent agent overengineering.

## Revisit trigger

Dogfood cannot keep shared semantics consistent or agents repeatedly select needless service boundaries.
