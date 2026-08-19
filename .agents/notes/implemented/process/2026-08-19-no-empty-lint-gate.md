# Agent Note: Gate the empty-block convention with `no-empty`

Status: implemented

English | [中文](2026-08-19-no-empty-lint-gate.zh.md)

## Problem

[`AGENTS.md`](../../../../AGENTS.md) requires an empty `catch` to name what it swallows and why nothing else can reach it, and no command enforced it.

A repository scan found the convention already held: zero empty `catch` blocks across `packages`, `apps`, `examples`, `scripts`, `website`, and `native`. Current compliance is not a guarantee about the next contribution, and this repository already decided that mechanically checkable promises belong to gates rather than review ([quality gates](2026-06-11-quality-gates.md)).

## Decision

Enable `no-empty` as an error in the shared strict override in [`.oxlintrc.json`](../../../../.oxlintrc.json), so it applies to package sources, tests, apps, examples, scripts, and website alike.

Oxlint's `no-empty` accepts a block containing a comment, so the enabled rule admits exactly the documented form and rejects the bare one. The convention and the check therefore share a single definition, with no rule-specific option to keep aligned.

The one pre-existing report was a deliberate empty `while` body in the agent-loop driver, where `turn()` performs the step and reports whether another is owed. It now carries that sentence as its comment.

## Verification

`oxlint -A all -D no-empty` over `packages apps examples scripts website native` reports no violations. The `dsh-agent-loop` package suite passes: 18 files, 329 tests.

## Alternatives considered

**Leave the rule to review.** Rejected: it is the class of promise this repository already assigns to gates, and a scan proving today's compliance says nothing about the next empty block.

**A `catch`-specific rule.** Rejected: `no-empty` covers `catch` and every other empty block under one contract, so a narrower rule would add configuration and leave the remaining blocks unowned.

**`allowEmptyCatch`.** Rejected: the option exempts precisely the construct `AGENTS.md` requires a comment for.

## Consequences

A new empty block fails lint until it states what it swallows, so the explanation is written while its author still knows the reason.

The rule reports empty blocks that are not `catch`, which the repository treats as the same obligation: an empty body states why it is empty.
