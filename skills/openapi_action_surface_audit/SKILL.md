---
name: openapi_action_surface_audit
description: Audit whether openapi.yaml honestly reflects the public business action surface. Use when Codex needs checklist verification that read/info endpoints exist, deep-link booking is not misrepresented as a native API, and action boundaries match mova-card.json.
---

# OpenAPI Action Surface Audit

## Purpose

Verify that `openapi.yaml` matches the public business action surface described by `mova-card.json`.

This skill is `VERIFY`.

It must reject fake booking APIs.

## Input

Required:

```text
mova-card.json
openapi.yaml
```

Optional:

```text
report path
```

## Output

Primary output:

```text
PASS/FAIL OpenAPI boundary verdict
```

Evidence output:

```text
openapi audit report JSON
```

## Files touched

Canonical files for this step:

```text
examples/<business>/generated/openapi.yaml
examples/<business>/generated/openapi-audit.json
```

Tooling file:

```text
packages/card-registry/src/audit-openapi.mjs
```

## Validation command

```text
node packages/card-registry/src/audit-openapi.mjs examples/cut_or_die/mova-card.json examples/cut_or_die/generated/openapi.yaml --report examples/cut_or_die/generated/openapi-audit.json
```

## Evidence

Evidence for completion is:

```text
report exists
errors array is empty
/business exists
/services exists
DEEP_LINK booking remains a deep-link boundary
no fake booking submission API exists
```

## Reject conditions

Reject and stop if:

```text
required read/info endpoints are missing
deep-link booking is represented as a direct booking API
action types drift from MOVA Card
external booking docs drift from public booking URL
```
