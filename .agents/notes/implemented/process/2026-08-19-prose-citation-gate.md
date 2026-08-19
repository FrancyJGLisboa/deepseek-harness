# Agent Note: Gate the ordinal-bearing citation forms

Status: implemented

English | [中文](2026-08-19-prose-citation-gate.zh.md)

## Problem

The [committed-artifact-citations note](2026-08-09-committed-artifact-citations.md) bans citing artifacts no reader at HEAD can open, and records its own coverage gap: no gate rejects a new ordinal citation, so review owns the rule. That note deferred a gate because the leakage vocabulary is unbounded natural language, and named a narrow high-precision gate as the candidate.

The vocabulary divides. Lines such as "used to" or "this PR" carry documented false-positive families — instrumental "used to", runtime old/new states, process documentation that legitimately discusses pull requests — and stay a reading task. The forms carrying a session-local ordinal do not: a decision number, an audit code, or an uncommitted draft section cannot appear in legitimate prose, because the referent never existed outside the authoring session.

## Decision

[`verify-prose-citations`](../../../../scripts/verify-prose-citations.ts) rejects five ordinal-bearing forms across authored Markdown and repository TypeScript: decision ordinals, audit item codes, `design`/`plan`/`spec` section references, design-ledger vocabulary, and single-letter session rulings. Each diagnostic names the committed replacement rather than only the offense. The gate runs as a [`doc-sync`](../../../../scripts/run-gates.ts) leaf.

Quoting a banned form is how the rule is documented, so fenced blocks and inline code are blanked before matching, and the exemption belongs to the syntax rather than to a file list. Two document families quote the forms outside code spans — the [`dsh-trim-cot-leakage`](../../../skills/dsh-trim-cot-leakage/SKILL.md) calibration corpus and the owning note's evidence paragraph — and are excluded by path, alongside frozen archived notes and vendored source.

Phase labels are absent by evidence, not oversight. `T1` and `T3` in the [Windows sandbox note](../feature/2026-08-08-windows-acl-restricted-token-sandbox.md) name externally cited container tiers, so a bare ordinal-letter pattern rejects valid prose on the tree it ships against.

## Verification

The gate reports no violations over 4,526 files. A planted citation in `docs/architecture.md` produced exit 1 naming both matched rules, and reverting restored the clean report, per the guard rule in [testing.md](../../../../docs/testing.md). Four focused tests cover every rejected form, the calibrated keep rules including the external tier names and committed section numbering, code-span and fenced-block exemption, and the frozen and calibration exclusions.

## Alternatives considered

**Gate the complete recall batteries.** Rejected for the reason the owning note already recorded: the natural-language lines over-match by design, and their false-positive families are documented rather than incidental.

**Leave the whole rule to review.** Rejected: the ordinal subset is mechanically decidable, and the repository assigns mechanically checkable promises to gates.

**Resolve every `§N` citation against a committed owner.** Rejected: external standards and committed documents that own their section numbering are both legitimate, so the check would need a source-of-truth registry that no current consumer requires.

## Consequences

A new ordinal citation fails `doc-sync` with the replacement named, while the unbounded remainder of the vocabulary stays with review and the skill.

Extending the gate means adding a rule whose pattern cannot match legitimate prose on the current tree; a candidate that fires on committed text belongs to the skill instead.
