---
name: location_booking_block_renderer
description: Render a direct location and booking block from public business data. Use when Codex needs a short action-oriented section with address, area, Booksy, Google Maps, and concise booking instructions without extra narrative.
---

# Location Booking Block Renderer

## Purpose

Render the bottom booking block as a direct conversion surface.

This skill is `CREATE`.

It must stay short, factual, and action-oriented.

## Input

Required:

```text
mova-card.json
business-first template
```

## Output

Primary output:

```text
updated location/booking block in page output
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
address is shown
locality/area is shown
Booksy CTA is shown
Google Maps CTA is shown when available
instructions are short and practical
```

## Reject conditions

Reject and stop if:

```text
address/locality drift from MOVA Card
Booksy or Maps CTA is missing
copy becomes long or philosophical
```
