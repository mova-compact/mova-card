---
name: public_team_block_renderer
description: Render the team block from confirmed public names and optional confirmed team photos. Use when Codex needs to show only observed staff, avoid invented bios, fall back to an honest placeholder when no team photo exists, and route specialist choice to Booksy.
---

# Public Team Block Renderer

## Purpose

Render the team section from public source data only.

This skill is `CREATE`.

It must not invent biographies, specialties, or photo identity claims.

## Input

Required:

```text
mova-card.json
business-first template
```

Optional:

```text
classified team photos
```

## Output

Primary output:

```text
updated team block in page output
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
staff names come from MOVA Card observed staff
no invented bios or specialties are added
confirmed team photos are used only when classified as team
placeholder is rendered honestly when no confirmed team photo exists
CTA routes specialist choice to Booksy
```

## Reject conditions

Reject and stop if:

```text
invented biographies or expertise claims are added
unconfirmed people are introduced
placeholder is disguised as a real photo
team CTA does not point to Booksy
```
