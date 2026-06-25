---
name: ai_discovery_manifest_builder
description: Build ai-discovery.json from a validated MOVA Card and canonical base URL. Use when Codex needs to generate or refresh the AI discovery manifest that points crawlers to mova-card.json, jsonld.json, openapi.yaml, canonicalUrl, and public deep-link actions.
---

# AI Discovery Manifest Builder

## Purpose

Generate `ai-discovery.json` as a canonical derived artifact from `mova-card.json`.

This skill is `CREATE`.

It must not invent actions or hidden runtime capabilities.

## Input

Required:

```text
mova-card.json
canonical base URL
```

Optional:

```text
output path
report path
```

## Output

Primary output:

```text
ai-discovery.json
```

Evidence output:

```text
ai-discovery generation report JSON
```

## Files touched

Canonical files for this step:

```text
examples/<business>/generated/ai-discovery.json
examples/<business>/generated/ai-discovery-report.json
```

Tooling file:

```text
packages/card-registry/src/generate-ai-discovery.mjs
```

## Validation command

```text
node packages/card-registry/src/generate-ai-discovery.mjs examples/cut_or_die/mova-card.json --base-url https://cut-or-die.pages.dev/ --out examples/cut_or_die/generated/ai-discovery.json --report examples/cut_or_die/generated/ai-discovery-report.json
```

## Evidence

Evidence for completion is:

```text
ai-discovery.json exists
canonicalUrl is set
machineReadable links are present
open_booksy_booking exists when booking is a public deep link
allowSearchIndexing is true
allowAICrawlers is true
```

## Reject conditions

Reject and stop if:

```text
canonical base URL is unknown
MOVA Card has no business identity
required machine-readable targets cannot be derived
booking action would be overstated as an API
```
