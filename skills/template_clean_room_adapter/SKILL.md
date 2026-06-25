---
name: template_clean_room_adapter
description: Strip donor-template residue out of the generated business-first page. Use when Codex needs a minimal single-page output without extra donor pages, icon packs, loader artifacts, or animation libraries that are no longer necessary.
---

# Template Clean Room Adapter

## Purpose

Adapt the donor template into a clean-room output bundle for the business-first single page.

This skill is `CREATE`.

It removes donor residue instead of redesigning the page.

## Input

Required:

```text
donor template skeleton
page generator static copy layer
```

## Output

Primary output:

```text
cleaner generated public bundle
```

Evidence output:

```text
page regeneration output
```

## Files touched

Canonical files for this step:

```text
packages/page-generator/src/copy-static.ts
packages/page-generator/static/component-loader.js
packages/page-generator/static/global.js
examples/<business>/page/public/*
```

## Validation command

```text
npm run generate:page:cut-or-die
```

## Evidence

Evidence for completion is:

```text
no donor pages in output
no giant icon pack in output
no loader component in output
no donor page-specific js/css in output
no gsap/lenis cdn references in index.html
```

## Reject conditions

Reject and stop if:

```text
single-page navigation breaks
required navbar/footer loading breaks
already-audited business sections regress
```
