---
name: mobile_first_hero_audit
description: Audit whether the first mobile hero screen is conversion-ready. Use when Codex needs checklist verification that the first screen contains business name, locality, main offer, Booksy CTA, services/map/call action, and a compact trust signal.
---

# Mobile First Hero Audit

## Purpose

Verify that the first screen satisfies the mobile-first conversion checklist.

This skill is `VERIFY`.

It must reject fake actions and fake trust.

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
PASS/FAIL hero verdict
```

Evidence output:

```text
hero audit report JSON
```

## Files touched

Canonical files for this step:

```text
examples/<business>/page/public/index.html
examples/<business>/generated/mobile-hero-audit.json
```

Tooling file:

```text
packages/card-registry/src/audit-mobile-hero.mjs
```

## Validation command

```text
node packages/card-registry/src/audit-mobile-hero.mjs examples/cut_or_die/mova-card.json examples/cut_or_die/page/public/index.html --report examples/cut_or_die/generated/mobile-hero-audit.json
```

## Evidence

Evidence for completion is:

```text
hero markers exist
Booksy CTA exists
services CTA exists
map or call CTA exists
trust signal exists
```

## Reject conditions

Reject and stop if:

```text
title is missing
locality is missing
Booksy CTA is missing
services CTA is missing
map/call action is missing
trust signal is missing
call CTA exists without confirmed phone
```
