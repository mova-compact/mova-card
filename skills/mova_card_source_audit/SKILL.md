---
name: mova_card_source_audit
description: Audit whether mova-card.json is strong enough to act as the business source of truth. Use when Codex needs checklist verification of business identity, services, trust metadata, public links, and external booking action coverage without modifying the card.
---

# MOVA Card Source Audit

## Purpose

Verify that `mova-card.json` is complete enough to drive downstream creation steps.

This skill is `VERIFY` only.

It must not rewrite the card.

## Input

Required:

```text
mova-card.json
```

Optional:

```text
report output path
```

## Output

Primary output:

```text
PASS/FAIL source-of-truth verdict
```

Evidence output:

```text
source audit report JSON
```

## Files touched

Canonical files for this step:

```text
examples/<business>/generated/mova-card-source-audit.json
```

Tooling file:

```text
packages/card-registry/src/audit-mova-card-source.mjs
```

## Validation command

```text
node packages/card-registry/src/audit-mova-card-source.mjs examples/cut_or_die/mova-card.json --report examples/cut_or_die/generated/mova-card-source-audit.json
```

## Evidence

Evidence for completion is:

```text
report exists
errors array is empty
warnings are explicit
```

## Reject conditions

Reject and stop if:

```text
business identity is incomplete
required links are missing
services are incomplete
trust metadata is missing
external booking action or policy is missing
```
