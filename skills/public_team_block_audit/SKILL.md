---
name: public_team_block_audit
description: Audit whether the team block faithfully reflects public staff data. Use when Codex needs checklist verification that staff names come from MOVA Card, fake biographies are absent, placeholder mode is honest when no confirmed photo exists, and the CTA routes to Booksy.
---

# Public Team Block Audit

## Purpose

Verify that the team block reflects only confirmed public staff signals.

This skill is `VERIFY`.

It must reject invented biographies, specialties, or fake photo claims.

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
PASS/FAIL team block verdict
```

Evidence output:

```text
team block audit report JSON
```

## Files touched

Canonical files for this step:

```text
examples/<business>/page/public/index.html
examples/<business>/generated/team-block-audit.json
```

Tooling file:

```text
packages/card-registry/src/audit-team-block.mjs
```

## Validation command

```text
node packages/card-registry/src/audit-team-block.mjs examples/cut_or_die/mova-card.json examples/cut_or_die/page/public/index.html --report examples/cut_or_die/generated/team-block-audit.json
```

## Evidence

Evidence for completion is:

```text
every observed staff name appears in the team block
Booksy specialist CTA exists
confirmed photo or honest placeholder mode is rendered
no fake bios or expertise claims appear
```

## Reject conditions

Reject and stop if:

```text
staff names drift from MOVA Card
team CTA is missing or not routed to Booksy
invented biographies or specialties appear
placeholder mode is missing when no confirmed photo exists
```
