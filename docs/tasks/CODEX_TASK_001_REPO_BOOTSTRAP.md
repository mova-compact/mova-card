# Codex Task 001 — Repository Bootstrap

## Goal

Bootstrap the MOVA Card repository as a clean, IDE-ready TypeScript monorepo.

## Context

MOVA Card is the public AI-facing business capability profile.

The first repository step must not implement the full product. It must create a clean foundation that can be registered in Git/GitHub and extended safely.

## Hard boundaries

- Do not build booking logic yet.
- Do not build marketplace features.
- Do not add payment logic.
- Do not implement real Telegram, Booksy, Fresha, or Google integrations.
- Do not put internal business automations into the public MOVA Card.
- Keep the first pass focused on repository hygiene, structure, schemas, example validation, and documentation.

## Required changes

Create or verify:

```text
README.md
package.json
pnpm-workspace.yaml
tsconfig.base.json
.gitignore
.github/workflows/ci.yml

docs/
  CONCEPT_MOVA_CARD_V1.md
  TECHNICAL_BLUEPRINT_V1.md
  PRODUCT_SPEC_V1.md
  OPENAPI_MINIMAL_V1.yaml
  tasks/CODEX_TASK_001_REPO_BOOTSTRAP.md

schemas/
  mova-card.schema.json
  action.schema.json
  policy.schema.json

examples/
  barber-example.mova-card.json
  booking-request.example.json

packages/
  shared/
  card-registry/
  cloudflare/
  mova-agent/
```

## Implementation expectations

1. Ensure the example MOVA Card validates against JSON Schema.
2. Keep `@mova-card/shared` as shared TypeScript types only.
3. Keep `@mova-card/card-registry` as local validation utilities only.
4. Keep `@mova-card/cloudflare` as a placeholder Cloudflare Worker package only.
5. Keep `@mova-card/mova-agent` as a minimal card-bound agent helper only.
6. Add a CI workflow that installs dependencies and validates the example card.

## Validation commands

```bash
pnpm install
pnpm validate:example
pnpm -r check
```

## Expected behavior change

After this task, the repository should be ready for Git/GitHub registration and should prove the first invariant:

```text
MOVA Card example → JSON Schema validation → PASS
```

## Commit message

```text
chore: bootstrap mova card repository foundation
```
