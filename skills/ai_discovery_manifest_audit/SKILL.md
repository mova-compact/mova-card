---
name: ai_discovery_manifest_audit
description: Audit whether ai-discovery.json faithfully exposes the canonical MOVA Card discovery surface. Use when Codex needs checklist verification of canonicalUrl, machine-readable links, deep-link booking action, and search/AI crawler visibility.
---

# AI Discovery Manifest Audit

## Purpose

Verify that `ai-discovery.json` correctly reflects the current public business discovery surface.

This skill is `VERIFY`.

It must not regenerate missing artifacts silently.

## Input

Required:

```text
mova-card.json
ai-discovery.json
jsonld.json
openapi.yaml
canonical base URL
```

Optional:

```text
report path
```

## Output

Primary output:

```text
PASS/FAIL AI discovery verdict
```

Evidence output:

```text
ai-discovery audit report JSON
```

## Files touched

Canonical files for this step:

```text
examples/<business>/generated/ai-discovery.json
examples/<business>/generated/ai-discovery-audit.json
```

Tooling file:

```text
packages/card-registry/src/audit-ai-discovery.mjs
```

## Validation command

```text
node packages/card-registry/src/audit-ai-discovery.mjs examples/cut_or_die/mova-card.json examples/cut_or_die/generated/ai-discovery.json examples/cut_or_die/generated/jsonld.json examples/cut_or_die/generated/openapi.yaml --base-url https://cut-or-die.pages.dev/ --report examples/cut_or_die/generated/ai-discovery-audit.json
```

## Evidence

Evidence for completion is:

```text
report exists
errors array is empty
canonicalUrl matches deployment domain
machineReadable links point to canonical URLs
open_booksy_booking exists as DEEP_LINK
search indexing and AI crawlers are allowed
```

## Reject conditions

Reject and stop if:

```text
canonicalUrl drifts
machine-readable links drift
open_booksy_booking is missing or dishonest
jsonld/openapi targets are absent
search or AI crawler visibility is blocked
```
