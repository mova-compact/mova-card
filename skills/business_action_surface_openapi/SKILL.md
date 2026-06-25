---
name: business_action_surface_openapi
description: Generate openapi.yaml for the public business action surface from a validated MOVA Card. Use when Codex needs to expose read/info endpoints or honest profile-access actions without pretending that a third-party deep link is a native booking API.
---

# Business Action Surface OpenAPI

## Purpose

Generate `openapi.yaml` as a machine-readable description of the public business surface.

This skill is `CREATE`.

It must keep action boundaries honest.

## Input

Required:

```text
mova-card.json
```

Optional:

```text
output path
report path
```

## Output

Primary output:

```text
openapi.yaml
```

Evidence output:

```text
openapi generation report JSON
```

## Files touched

Canonical files for this step:

```text
examples/<business>/generated/openapi.yaml
examples/<business>/generated/openapi-report.json
```

Tooling file:

```text
packages/card-registry/src/generate-openapi.mjs
```

## Validation command

```text
node packages/card-registry/src/generate-openapi.mjs examples/cut_or_die/mova-card.json --out examples/cut_or_die/generated/openapi.yaml --report examples/cut_or_die/generated/openapi-report.json
```

## Evidence

Evidence for completion is:

```text
openapi.yaml exists
/business exists
/services exists
DEEP_LINK booking is described honestly as link retrieval, not as native booking submission
```

## Reject conditions

Reject and stop if:

```text
business identity is missing
action surface cannot be derived from MOVA Card
generator would imply a fake direct booking API
```
