---
name: local_service_faq_builder
description: Build a short local-service FAQ from confirmed business data. Use when Codex needs 5–8 real booking questions with short answers, rendered on the page and mirrored into JSON-LD when enabled.
---

# Local Service FAQ Builder

## Purpose

Build a short FAQ block that reduces booking hesitation and supports local SEO.

This skill is `CREATE`.

It must stay factual, short, and tied to existing business data.

## Input

Required:

```text
mova-card.json
business-first template
jsonld generator
```

## Output

Primary output:

```text
updated faq section in page output
updated FAQPage node in jsonld.json
```

Evidence output:

```text
page regeneration output
jsonld regeneration output
```

## Files touched

Canonical files for this step:

```text
packages/page-generator/src/business-first-template.ts
packages/card-registry/src/generate-jsonld.mjs
examples/<business>/page/public/index.html
examples/<business>/generated/jsonld.json
```

## Validation command

```text
npm run generate:jsonld:cut-or-die
npm run generate:page:cut-or-die
```

## Evidence

Evidence for completion is:

```text
faq contains 5-8 real questions
answers are short
questions are grounded in business data
FAQPage is present in JSON-LD
```

## Reject conditions

Reject and stop if:

```text
faq uses filler copy
answers become long
questions are invented beyond known business surface
jsonld faq diverges from page faq
```
