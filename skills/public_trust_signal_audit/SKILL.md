---
name: public_trust_signal_audit
description: Audit whether the trust block is a faithful public-signal projection. Use when Codex needs checklist verification that rating, review count, source, amenities, and last checked date match MOVA Card and no fake review copy is introduced.
---

# Public Trust Signal Audit

## Purpose

Verify that the trust block reflects public source data only.

This skill is `VERIFY`.

It must reject fake review claims.

## Input

Required:

```text
mova-card.json
page/public/index.html
```

Optional:

```text
report path
```

## Output

Primary output:

```text
PASS/FAIL trust block verdict
```

Evidence output:

```text
trust block audit report JSON
```

## Files touched

Canonical files for this step:

```text
examples/<business>/page/public/index.html
examples/<business>/generated/trust-block-audit.json
```

Tooling file:

```text
packages/card-registry/src/audit-trust-block.mjs
```

## Validation command

```text
node packages/card-registry/src/audit-trust-block.mjs examples/cut_or_die/mova-card.json examples/cut_or_die/page/public/index.html --report examples/cut_or_die/generated/trust-block-audit.json
```

## Evidence

Evidence for completion is:

```text
rating matches MOVA Card
review count matches MOVA Card
source matches MOVA Card
amenities match MOVA Card
last checked date appears when present
```

## Reject conditions

Reject and stop if:

```text
rating/review/source drift
amenities drift
last checked date is missing
fake testimonials or review-style claims appear
```
