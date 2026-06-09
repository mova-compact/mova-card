# MOVA Card Pipeline Skill

## Purpose

This skill is the canonical pipeline contract for building and projecting a MOVA Card business profile.

It does not introduce new runtime behavior.

It connects existing and future repository capabilities into one bounded flow:

```text
Business input
→ Reference Link Discovery
→ Human Link Approval
→ Human Photo Classification
→ MOVA Card Build
→ MOVA Card Validation
→ Cloudflare Page Generation
→ Page Validation
→ Cloudflare Deployment
→ Evidence Recording
```

## Source of truth

MOVA Card remains the source of truth for business semantics.

The page, JSON-LD, OpenAPI, discovery files, and future deployment artifacts are projections or proofs derived from the card.

## Current repository mapping

Implemented now:

- `packages/reference-discovery`
- `packages/card-registry`
- `packages/page-generator`

Human gates now:

- reference link approval
- reference photo classification

Planned later:

- `packages/card-builder`
- `packages/cloudflare-deploy`
- evidence automation

## Human gates

Human decisions are mandatory at two points:

1. Approve which public links are accepted as business references.
2. Assign the meaning of photos through role naming or role folders.

The generator must not infer business approval.

The generator must not infer photo meaning.

## PASS

Pipeline PASS means all required implemented steps succeeded for the current scope:

- reference discovery output exists
- MOVA Card exists
- schema validation passes
- page generation passes
- page validation passes for the currently implemented checks

## NO-GO

Stop or reject the flow if:

- business identity is missing
- required input artifact is missing
- MOVA Card validation fails
- hero photo is missing
- page generation fails

## Canonical rule

```text
Human provides meaning.
MOVA Card provides truth.
Packages provide execution.
Validation provides go/no-go.
Evidence proves completion.
```

## Machine-readable manifest

See:

`skills/mova_card_pipeline/pipeline.json`
