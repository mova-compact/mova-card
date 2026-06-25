---
name: mova_card_jsonld_audit
description: Audit whether jsonld.json correctly reflects a MOVA Card. Use when Codex needs checklist verification that HairSalon JSON-LD matches the business address, active services, aggregate rating, and sameAs links from mova-card.json.
---

# MOVA Card JSON-LD Audit

## Purpose

Verify that `jsonld.json` is a faithful derived artifact of `mova-card.json`.

This skill is `VERIFY` only.

It must not generate replacement business facts.

## Input

Required:

```text
mova-card.json
jsonld.json
```

Optional:

```text
report output path
```

## Output

Primary output:

```text
PASS/FAIL JSON-LD audit verdict
```

Evidence output:

```text
jsonld audit report JSON
```

## Files touched

Canonical files for this step:

```text
examples/<business>/generated/jsonld.json
examples/<business>/generated/jsonld-audit.json
```

Tooling file:

```text
packages/card-registry/src/audit-jsonld.mjs
```

## Validation command

```text
node packages/card-registry/src/audit-jsonld.mjs examples/cut_or_die/mova-card.json examples/cut_or_die/generated/jsonld.json --report examples/cut_or_die/generated/jsonld-audit.json
```

## Evidence

Evidence for completion is:

```text
report exists
errors array is empty
OfferCatalog count matches active services
sameAs contains required public links
```

## Reject conditions

Reject and stop if:

```text
@type is wrong
address does not match MOVA Card
offers do not match active services
aggregateRating drifts from metadata.publicRating
sameAs misses required public links
```
