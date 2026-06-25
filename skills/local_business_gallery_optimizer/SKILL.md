---
name: local_business_gallery_optimizer
description: Render a lightweight gallery from real classified reference photos. Use when Codex needs to keep the donor-template gallery visually strong while ensuring real local-business photos, role-based alt text, and lazy-loading below the first frame.
---

# Local Business Gallery Optimizer

## Purpose

Render the gallery from real classified business photos without turning it into a heavy decorative surface.

This skill is `CREATE`.

It must not introduce stock semantics, fake captions, or heavy eager image loading below the first frame.

## Input

Required:

```text
business-first template
classified reference images
```

Optional:

```text
gallery role mix from reference-assets
```

## Output

Primary output:

```text
updated gallery block in page output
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
gallery uses real classified images
alt text is role-based and business-specific
only the first gallery image loads eagerly
lower gallery images use lazy loading
```

## Reject conditions

Reject and stop if:

```text
generic reference alt text remains
stock semantics are introduced
heavy eager-loading is added below the first frame
gallery uses non-classified fake imagery
```
