---
name: location_booking_block_audit
description: Audit whether the location and booking block is direct and factual. Use when Codex needs checklist verification that address, area, Booksy, Maps, and short instructions are present without extra narrative drift.
---

# Location Booking Block Audit

## Purpose

Verify that the location and booking block stays concise and factual.

This skill is `VERIFY`.

It must reject missing location/action data and over-narrated copy.

## Input

Required:

```text
mova-card.json
page/public/index.html
```

Optional:

```text
report path
```

## Output

Primary output:

```text
PASS/FAIL booking block verdict
```

Evidence output:

```text
location booking audit report JSON
```

## Files touched

Canonical files for this step:

```text
examples/<business>/page/public/index.html
examples/<business>/generated/location-booking-audit.json
```

Tooling file:

```text
packages/card-registry/src/audit-location-booking-block.mjs
```

## Validation command

```text
node packages/card-registry/src/audit-location-booking-block.mjs examples/cut_or_die/mova-card.json examples/cut_or_die/page/public/index.html --report examples/cut_or_die/generated/location-booking-audit.json
```

## Evidence

Evidence for completion is:

```text
address is present
locality/area is present
Booksy CTA is present
Maps CTA is present when available
instructions are short and practical
```

## Reject conditions

Reject and stop if:

```text
address or locality is missing
Booksy or Maps CTA is missing
copy becomes vague or philosophical
```
