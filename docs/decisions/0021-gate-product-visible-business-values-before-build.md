---
id: "0021"
title: Gate product-visible business values before build
status: preliminary
date: 2026-07-23
---
# 0021: Gate product-visible business values before build

## Context

Bakery treatment r5 asked no founder questions, created product code quickly, and passed fifteen builder-owned tests. It also invented visible prices, stock, delivery slots, customer fields, and receipt behavior. The evaluator checker failed nine critical acceptance checks. Guidance that called a small build reversible let reversible code stand in for unknown founder intent.

## Decision

Before the first product artifact, inspect the current package's UI, saved records, validation, and acceptance behavior. Every product-visible or acceptance-critical business value must be a founder-confirmed fact, explicitly omitted because unknown, or a founder-approved placeholder that is visibly labelled where users see it. Routine framework, code, and internal architecture choices remain agent-owned. Ask about one highest-impact unresolved founder topic at a time.

## Why

Fast implementation is useful only when the artifact represents founder intent. This gate blocks silent business commitments without turning the interview into a questionnaire or making routine technical choices founder work.

## Trade-offs

The agent may need more founder turns before product code. Poorly scoped use could recreate analysis stalls. The gate therefore applies only to values visible to users or critical to acceptance in the current package.

## Revisit trigger

Revisit after three clean stable-case repeats, or sooner if the gate still permits invented founder facts or repeatedly delays a fixed build without changing its artifact.
