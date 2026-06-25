---
name: mova_card_schema_validator
description: Validate a MOVA Card against mova-card.schema.json with human-readable schema errors. Use when Codex needs to confirm that mova-card.json matches the canonical schema, before JSON-LD generation, page generation, deployment, or final consistency checks.
---

# MOVA Card Schema Validator

## Purpose

Validate `mova-card.json` against the canonical JSON Schema and stop early when the card shape is not machine-safe.

This skill is `VERIFY`.

This skill is about schema conformance, not business completeness. Use `mova_card_normalizer` before this skill when the source-of-truth data still needs business-level checks.

## Input

Required:

```text
mova-card.json
```

Optional:

```text
report output path
```

## Output

Primary output:

```text
PASS/FAIL schema verdict
```

Evidence output:

```text
schema validation report JSON
```

## Files touched

Canonical files for this step:

```text
schemas/mova-card.schema.json
schemas/action.schema.json
schemas/policy.schema.json
examples/<business>/generated/mova-card-schema-report.json
```

Tooling file:

```text
packages/card-registry/src/validate-mova-card-schema.mjs
```

## What it checks

The skill must verify:

```text
mova-card.schema.json exists
action.schema.json and policy.schema.json resolve correctly
mova-card.json matches schema
schema failures are returned as readable path-based messages
```

## Validation command

Check `Cut or Die`:

```text
node packages/card-registry/src/validate-mova-card-schema.mjs examples/cut_or_die/mova-card.json --report examples/cut_or_die/generated/mova-card-schema-report.json
```

Generic use:

```text
node packages/card-registry/src/validate-mova-card-schema.mjs examples/<business>/mova-card.json --report examples/<business>/generated/mova-card-schema-report.json
```

## Evidence

Evidence for completion is:

```text
schema report JSON exists
valid is true
errors array is empty
```

## Reject conditions

Reject and stop if:

```text
schema files are missing
schema references do not resolve
mova-card.json fails schema validation
```

## Rule

```text
Validate structure.
Do not infer missing fields.
```
