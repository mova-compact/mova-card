---
name: mova_services_section_renderer
description: Render the commercial services section from MOVA Card data. Use when Codex needs a business-first services block that lists active services with duration and price, separates inactive items honestly, keeps a booking CTA after the block, and avoids invented descriptions.
---

# MOVA Services Section Renderer

## Purpose

Render the public services section as a commercial catalog from `mova-card.json`.

This skill is `CREATE`.

It must not invent service descriptions.

## Input

Required:

```text
mova-card.json
business-first template
```

Optional:

```text
brand theme
```

## Output

Primary output:

```text
updated services section in page output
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
active services are rendered from MOVA Card
price and duration are visible
inactive services are separated or explicitly empty
CTA exists after the block
no invented service descriptions appear
```

## Reject conditions

Reject and stop if:

```text
services are manually rewritten outside MOVA Card
price/duration drift from MOVA Card
inactive services are mixed into active catalog
invented descriptions are added
CTA after the block is missing
```
