---
name: public_trust_signal_renderer
description: Render the public trust block from verified source data in MOVA Card. Use when Codex needs to show rating, review count, source, amenities, and last checked date without inventing testimonial copy or fake reviews.
---

# Public Trust Signal Renderer

## Purpose

Render the trust section from public source fields in `mova-card.json`.

This skill is `CREATE`.

It must not generate fake reviews or invented testimonials.

## Input

Required:

```text
mova-card.json
business-first template
```

Optional:

```text
public amenities
public rating
```

## Output

Primary output:

```text
updated trust block in page output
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
rating is shown from MOVA Card
review count is shown from MOVA Card
source is shown from MOVA Card
amenities are shown from MOVA Card
last checked date is shown from trust.lastCheckedAt
```

## Reject conditions

Reject and stop if:

```text
fake testimonial text is added
rating/review/source drift from MOVA Card
last checked date is omitted when present
```
