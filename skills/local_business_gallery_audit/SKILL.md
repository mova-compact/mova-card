---
name: local_business_gallery_audit
description: Audit whether the gallery block uses real local-business images with correct alt and lightweight loading behavior. Use when Codex needs checklist verification that rendered gallery images are real, not generic, and do not front-load unnecessary weight.
---

# Local Business Gallery Audit

## Purpose

Verify that the gallery block stays honest and lightweight.

This skill is `VERIFY`.

It must reject generic alt text, missing rendered images, and heavy non-lazy lower frames.

## Input

Required:

```text
page/public/index.html
page/public/
```

Optional:

```text
report path
```

## Output

Primary output:

```text
PASS/FAIL gallery verdict
```

Evidence output:

```text
gallery audit report JSON
```

## Files touched

Canonical files for this step:

```text
examples/<business>/page/public/index.html
examples/<business>/generated/gallery-audit.json
```

Tooling file:

```text
packages/card-registry/src/audit-gallery-block.mjs
```

## Validation command

```text
node packages/card-registry/src/audit-gallery-block.mjs examples/cut_or_die/page/public/index.html examples/cut_or_die/page/public --report examples/cut_or_die/generated/gallery-audit.json
```

## Evidence

Evidence for completion is:

```text
gallery block marker exists
gallery renders real images
alt text is non-generic
all lower images use lazy loading
rendered gallery image sizes stay under the lightweight threshold
```

## Reject conditions

Reject and stop if:

```text
gallery has no real images
generic or stock alt remains
lazy loading is missing below the first image
rendered gallery images are oversized
```
