# MOVA Card Schema v1.1 Candidate

## Status

MOVA Card Schema v1 is currently locked for active deployment and visibility testing.

This document does not change the active schema.

This document describes a candidate extension set for a future backward-compatible `v1.1`.

The current rule is:

```text
do not change active v1 until visibility results are observed
```

## Core constraints

All proposed `v1.1` fields in this document must be optional.

No existing `v1` card should break.

No existing `v1` validator should require these fields.

No deployed `v1` page should depend on these fields before formal promotion.

## Why document v1.1 now

The current deployed stack already proves:

- `mova-card.json`
- JSON-LD
- OpenAPI
- public discovery endpoints
- AI discovery manifests

At the same time, external ecosystems expose useful identifiers and provenance hints that are not yet represented in the core MOVA Card schema.

The goal of `v1.1` is to capture those additions in a disciplined way without destabilizing the working `v1` line.

## Candidate optional fields

### `sourceOfTruth`

Purpose:

```text
explicitly mark MOVA Card as the canonical machine-readable business profile
```

Example:

```json
{
  "sourceOfTruth": true
}
```

Why it may matter:

- gives generators and crawlers an explicit machine signal
- clarifies that derivative artifacts are projections, not the canonical object

### `externalIds`

Purpose:

```text
store identifiers from external ecosystems
```

Example:

```json
{
  "externalIds": {
    "google": {
      "placeId": "ChIJ1e1sp6lx_UYRDdrpc_L5NJ0",
      "cid": "15392271319207869325"
    },
    "booksy": {
      "profileUrl": "https://booksy.com/...",
      "shortUrl": "https://cutordie.booksy.com"
    }
  }
}
```

Notes:

- Google Place ID belongs to the Google Places / Maps ecosystem.
- Google CID belongs to the Google Search / Maps business-card ecosystem.
- These are external identifiers, not MOVA identifiers.
- MOVA keeps its own internal business identifier in `business.id`.

Why it may matter:

- helps connect discovery evidence across ecosystems
- helps future refresh/reconciliation logic
- keeps external identifiers explicit instead of hiding them in notes or URLs

### `provenance`

Purpose:

```text
record where data blocks came from
```

Example:

```json
{
  "provenance": {
    "business": ["Booksy", "Google Maps"],
    "services": ["Booksy"],
    "location": ["Google Maps", "Booksy"],
    "rating": ["Booksy"],
    "social": ["Facebook", "Instagram"]
  }
}
```

Why it may matter:

- shows source lineage by data block, not just global source links
- helps humans audit what came from where
- supports future confidence scoring and refresh policy

### `visibility`

Purpose:

```text
describe intended public visibility and crawler policy
```

Example:

```json
{
  "visibility": {
    "mode": "PUBLIC",
    "allowSearchIndexing": true,
    "allowAICrawlers": true
  }
}
```

Why it may matter:

- aligns business intent with crawler-facing artifacts
- can become an explicit input for generators and deploy policy later

### `freshness`

Purpose:

```text
state when public data was last checked and when it should be checked again
```

Example:

```json
{
  "freshness": {
    "lastCheckedAt": "2026-06-09T00:00:00+02:00",
    "recommendedRecheckDays": 30
  }
}
```

Why it may matter:

- separates source freshness from deploy freshness
- supports future maintenance and revalidation loops

### `confidence`

Purpose:

```text
record confidence per business data block
```

Example:

```json
{
  "confidence": {
    "business": "high",
    "services": "high",
    "location": "high",
    "openingHours": "missing",
    "photos": "human_approved"
  }
}
```

Why it may matter:

- makes uncertainty explicit instead of implicit
- supports safe downstream behavior in generators and agents
- helps distinguish missing data from low-confidence data

### `sameAs`

Purpose:

```text
provide canonical sameAs links aligned with Schema.org style
```

Example:

```json
{
  "sameAs": [
    "https://booksy.com/...",
    "https://www.facebook.com/...",
    "https://www.instagram.com/...",
    "https://share.google/..."
  ]
}
```

Why it may matter:

- gives a compact canonical cross-platform identity list
- maps cleanly to common structured-data conventions

## Explicit separation

The following are candidate MOVA Card data fields:

- `sourceOfTruth`
- `externalIds`
- `provenance`
- `visibility`
- `freshness`
- `confidence`
- `sameAs`

These are different from AI discovery artifacts.

AI discovery artifacts are deployment- or page-level surfaces such as:

- `/.well-known/mova-card.json`
- `/ai-discovery.json`
- `robots.txt`
- `sitemap.xml`
- HTML canonical and alternate discovery links

These artifacts help machines discover the card.

They are not automatically the same thing as MOVA Card schema fields.

Some discovery signals may remain outside the card permanently.

## Backward-compatibility rule

`v1.1` should be additive only.

That means:

- existing `v1` cards remain valid
- existing generators must still work when fields are absent
- new fields must not force migration of current deployed examples

## Acceptance criteria for future v1.1 promotion

`v1.1` should only be promoted if all of the following are true:

1. visibility testing shows these fields are useful
2. generators can consume them without breaking `v1` cards
3. schema remains backward-compatible
4. examples validate
5. page generator and discovery output remain in parity

## Current recommendation

Do not implement `v1.1` yet.

Observe current public discovery behavior first.

Then decide which candidate fields belong:

- inside MOVA Card schema
- inside deployment/discovery artifacts only
- or outside the model entirely
