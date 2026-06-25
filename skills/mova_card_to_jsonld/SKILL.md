---
name: mova_card_to_jsonld
description: Generate Schema.org JSON-LD from a validated MOVA Card for local service pages. Use when Codex needs to build or refresh jsonld.json from mova-card.json, ensure HairSalon mapping, export services into OfferCatalog, expose aggregateRating, and carry public links into sameAs.
---

# MOVA Card To JSON-LD

## Purpose

Generate `jsonld.json` directly from `mova-card.json` so search engines and AI systems read the same business facts as the page generator.

This skill is `CREATE`.

This skill must not hand-author JSON-LD for each business.

Use `mova_card_jsonld_audit` when the task is checklist verification of an already generated `jsonld.json`.

## Input

Required:

```text
mova-card.json
```

Optional:

```text
output path for jsonld.json
report output path
```

## Output

Primary output:

```text
generated jsonld.json
```

Evidence output:

```text
jsonld generation report JSON
```

## Files touched

Canonical files for this step:

```text
examples/<business>/mova-card.json
examples/<business>/generated/jsonld.json
examples/<business>/generated/jsonld-report.json
```

Tooling file:

```text
packages/card-registry/src/generate-jsonld.mjs
```

## What it checks

The generated JSON-LD must ensure:

```text
@type is HairSalon
address is mapped from MOVA Card
active services become OfferCatalog.itemListElement
metadata.publicRating becomes aggregateRating when present
public links are exported into sameAs
```

## Validation command

Check `Cut or Die`:

```text
node packages/card-registry/src/generate-jsonld.mjs examples/cut_or_die/mova-card.json --out examples/cut_or_die/generated/jsonld.json --report examples/cut_or_die/generated/jsonld-report.json
```

## Evidence

Evidence for completion is:

```text
jsonld.json exists
jsonld-report.json exists
validation.isHairSalon is true
validation.hasOfferCatalog is true
validation.hasAggregateRating is true when public rating exists
```

## Reject conditions

Reject and stop if:

```text
mova-card.json cannot be parsed
business location is missing
services cannot be mapped
links needed for sameAs are missing from the source card
```

## Rule

```text
Generate from MOVA Card only.
Do not invent SEO text.
```
