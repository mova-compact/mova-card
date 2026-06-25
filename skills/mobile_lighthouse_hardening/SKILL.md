---
name: mobile_lighthouse_hardening
description: Harden the business-first page for mobile performance using real Lighthouse feedback. Use when Codex needs targeted speed improvements such as lighter images, non-blocking fonts, removal of runtime animation dependencies, and better lower-page lazy loading.
---

# Mobile Lighthouse Hardening

## Purpose

Improve mobile performance without redesigning the business-first page.

This skill is `CREATE`.

It should use real Lighthouse findings, not generic optimization advice.

## Input

Required:

```text
page generator
generated public bundle
```

Optional:

```text
lighthouse report
```

## Output

Primary output:

```text
hardened page generator and lighter public bundle
```

Evidence output:

```text
new Lighthouse report
```

## Files touched

Canonical files for this step:

```text
packages/page-generator/src/business-first-template.ts
packages/page-generator/src/copy-static.ts
packages/page-generator/src/generate-page.ts
packages/page-generator/static/*
examples/<business>/page/public/*
```

## Validation command

```text
npm run build:page-generator
npm run generate:page:cut-or-die
npm run audit:performance:cut-or-die
```

## Evidence

Evidence for completion is:

```text
mobile Lighthouse score improves
LCP improves
offscreen image loading is deferred
font loading is non-blocking
no external animation scripts remain
```

## Reject conditions

Reject and stop if:

```text
page content becomes hidden after animation runtime removal
key business sections regress
hardening is justified only by theory and not by measured findings
```
