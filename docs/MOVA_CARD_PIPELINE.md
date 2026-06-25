# MOVA Card Pipeline

## Purpose

The MOVA Card Pipeline is the canonical contract that connects business discovery, human approval, card validation, page generation, and future deployment into one bounded flow.

It documents how the repository should work.

It does not introduce new runtime behavior by itself.

## Source of truth

MOVA Card is the source of truth for business semantics.

That means the canonical business representation must live in `mova-card.json`.

Everything else is derived from it or used to build it:

- reference links
- reference photos
- JSON-LD
- OpenAPI
- static Cloudflare page
- future deployment evidence

## Canonical flow

```text
Business input
→ Reference Link Discovery
→ Human Link Approval
→ Human Photo Classification
→ MOVA Card Build
→ MOVA Card Validation
→ Business-first Page Generation
→ Page Validation
→ Cloudflare Deployment
→ Evidence Recording
```

## Why human gates exist

Two steps must remain human-controlled:

1. Link approval
The discovery package finds public candidates. It does not prove owner approval.

2. Photo meaning
The page generator uses role-based photo placement. It does not guess what a photo means.

These gates prevent semantic drift.

## Current implemented steps

- `reference_link_discovery`
  - implemented in `packages/reference-discovery`
  - produces `references/reference-links.json` and `references/link.md`
- `mova_card_validation`
  - implemented in `packages/card-registry`
  - validates `mova-card.json` against schema
- `cloudflare_page_generation`
  - implemented in `packages/page-generator`
  - produces static page output from MOVA Card plus classified references
- `page_validation`
  - partially implemented through current generation and validation checks
  - verifies core output existence and critical artifact validity

## Planned steps

- `reference_review`
  - manual approval gate
- `reference_photo_classification`
  - manual role assignment gate
- `mova_card_build`
  - future `packages/card-builder`
- `cloudflare_deployment`
  - implemented through Wrangler-based root deploy scripts
- `evidence_recording`
  - implemented at the current repository level through deployment evidence artifacts

## Cut Or Die mapping

Current `Cut Or Die Barbershop` state maps to the pipeline like this:

1. Business identity exists.
2. Reference link discovery exists in `references/reference-links.json` and `references/link.md`.
3. Human photo classification exists through role-based names in `references/`.
4. MOVA Card exists at `examples/cut_or_die/mova-card.json`.
5. MOVA Card validation passes through `packages/card-registry`.
6. Cloudflare page generation exists through `packages/page-generator`.
7. Static page output exists at `examples/cut_or_die/page/public/`.
8. Deployment and evidence recording are not implemented yet.

## What PASS means

PASS means the required implemented steps for the current scope succeeded.

For the current repository state, practical PASS means:

- `pipeline.json` is valid JSON
- reference discovery package builds
- page generator package builds
- shared package builds
- `examples/cut_or_die/mova-card.json` validates
- page generation has a valid input model and classified photo contract

PASS does not mean:

- owner approval is guaranteed
- deployment exists
- booking runtime exists
- business automation exists

## What NO-GO means

NO-GO means the flow must stop before projection or deploy.

Typical NO-GO conditions:

- no business identity
- no approved reference set
- no classified hero photo
- invalid `mova-card.json`
- page generation failure
- required output artifact missing

## Canonical files

- skill: `skills/mova_card_pipeline/SKILL.md`
- manifest: `skills/mova_card_pipeline/pipeline.json`
- discovery skill: `skills/reference_link_discovery/SKILL.md`
- page generation skill: `skills/business_first_page_generator/SKILL.md`
- builder placeholder: `skills/mova_card_builder/SKILL.md`
- deploy placeholder: `skills/cloudflare_deploy/SKILL.md`

The manifest is the machine-readable pipeline contract.

The skill is the human-readable operating rule.
