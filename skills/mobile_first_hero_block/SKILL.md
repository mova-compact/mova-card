---
name: mobile_first_hero_block
description: Compose the first mobile-first hero block for a business-first page from MOVA Card data. Use when Codex needs to ensure the first screen shows business name, locality, main offer, Booksy CTA, services/map/call actions, and a compact trust signal without excess text.
---

# Mobile First Hero Block

## Purpose

Build the first-screen hero so a mobile visitor understands the business and next tap immediately.

This skill is `CREATE`.

It must preserve the existing site visual language while tightening the conversion-first first screen.

## Input

Required:

```text
mova-card.json
business-first template
```

Optional:

```text
brand theme
hero image
```

## Output

Primary output:

```text
updated hero section in business-first page output
```

Evidence output:

```text
page regeneration output
```

## Files touched

Canonical files for this step:

```text
packages/page-generator/src/business-first-template.ts
examples/<business>/page/public/index.html
```

## Validation command

```text
npm run generate:page:cut-or-die
```

## Evidence

Evidence for completion is:

```text
hero contains business name
hero contains locality
hero contains Booksy CTA
hero contains services CTA
hero contains map or call CTA
hero contains compact trust signal
```

## Reject conditions

Reject and stop if:

```text
hero hides the booking action
hero omits locality
hero adds fake call CTA without confirmed phone
hero invents trust claims
```
