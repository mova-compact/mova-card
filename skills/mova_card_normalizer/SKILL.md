# MOVA Card Normalizer

## Purpose

Bring a business card file to a normalized machine-safe format before schema validation, page generation, JSON-LD generation, or deployment work.

This skill does not invent business facts.

This skill is `PREPARE`.

Use it to fix formatting drift and explicit low-risk defaults.

Use `mova_card_source_audit` when the task is checklist verification without edits.

## Input

Required:

```text
mova-card.json
```

Optional:

```text
approved reference links
business notes
known trust metadata
```

## Output

Primary output:

```text
normalized mova-card.json when `--write` is used
```

Evidence output:

```text
normalization report JSON
```

## Files touched

Canonical files for this step:

```text
examples/<business>/mova-card.json
examples/<business>/generated/mova-card-normalization-report.json
```

Tooling file:

```text
packages/card-registry/src/normalize-mova-card.mjs
```

## What it checks before writing

The skill must verify that `mova-card.json` is usable as business source of truth:

```text
business.name
business.category
business.location.address
business.location.city
business.location.country
```

Required links:

```text
links.booksy
links.googleMaps
links.facebook
links.instagram
```

Service completeness:

```text
id
name
durationMinutes
price.amount
price.currency
active
```

Trust/action completeness:

```text
metadata.publicRating.value
metadata.publicRating.reviewCount
trust.lastCheckedAt
DEEP_LINK action for external booking
policy for that external booking action
```

## Allowed normalization

The skill may:

```text
trim strings
uppercase country
uppercase currency
default missing service.active to true
rewrite formatting only
```

The skill must not:

```text
invent rating
invent links
invent address
invent services
invent phone/email/opening hours
invent booking API
```

## Validation command

Check only:

```text
node packages/card-registry/src/normalize-mova-card.mjs examples/cut_or_die/mova-card.json --report examples/cut_or_die/generated/mova-card-normalization-report.json
```

Normalize in place:

```text
node packages/card-registry/src/normalize-mova-card.mjs examples/cut_or_die/mova-card.json --write --report examples/cut_or_die/generated/mova-card-normalization-report.json
```

## Evidence

Evidence for completion is:

```text
normalization report JSON exists
errors array is empty
warnings are explicit
```

## Reject conditions

Reject and stop if:

```text
required business identity fields are missing
required links are missing
services are incomplete
trust metadata is missing
external booking action is missing
policy for external booking is missing
```

## Rule

```text
Normalize formatting.
Do not normalize by hallucination.
```
