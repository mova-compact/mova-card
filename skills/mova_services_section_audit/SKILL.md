---
name: mova_services_section_audit
description: Audit whether the services section is a faithful commercial projection of MOVA Card. Use when Codex needs checklist verification that services come from MOVA Card, duration and price are shown, inactive items are separated, CTA exists after the block, and invented descriptions do not appear.
---

# MOVA Services Section Audit

## Purpose

Verify that the public services block is faithful to `mova-card.json`.

This skill is `VERIFY`.

It must reject invented copy.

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
PASS/FAIL services section verdict
```

Evidence output:

```text
services section audit report JSON
```

## Files touched

Canonical files for this step:

```text
examples/<business>/page/public/index.html
examples/<business>/generated/services-section-audit.json
```

Tooling file:

```text
packages/card-registry/src/audit-services-section.mjs
```

## Validation command

```text
node packages/card-registry/src/audit-services-section.mjs examples/cut_or_die/mova-card.json examples/cut_or_die/page/public/index.html --report examples/cut_or_die/generated/services-section-audit.json
```

## Evidence

Evidence for completion is:

```text
active services are present
price and duration match MOVA Card
inactive services are separated or explicitly empty
CTA exists after the block
invented fallback descriptions do not appear
```

## Reject conditions

Reject and stop if:

```text
service ids drift from MOVA Card
price/duration drift from MOVA Card
inactive services are not separated
invented fallback descriptions appear
CTA after the services block is missing
```
