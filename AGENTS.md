# AGENTS.md — MOVA_card

## Scope

This repository is the canonical home of the `MOVA_card` product line.

It defines an AI-facing business capability profile and the minimal bootstrap around it:

- public card schema and examples
- validation utilities
- minimal card-bound agent helper
- Cloudflare-facing placeholder runtime

## Workflow

Default progression:

`docs/task -> schema/example -> package boundary -> validation`

Stay single-repo unless the task explicitly changes ecosystem metadata or cross-repo interfaces.

## Source Of Truth

Read in this order:

1. `README.md`
2. `docs/tasks/CODEX_TASK_*.md`
3. `docs/*.md`
4. `schemas/*`
5. `examples/*`
6. `packages/*`

`mova-card.json` and its schema surface are the public source of truth for the AI-facing business card model.

## Architecture Boundary

Keep contract-first flow:

`intent -> card/schema -> policy -> execution boundary -> verification`

Do not turn this repository into:

- a booking platform
- a marketplace
- a payment system
- a generic CRM
- an unbounded agent runtime

## Package Boundaries

- `packages/shared` -> shared TypeScript types only
- `packages/card-registry` -> local validation and registry utilities only
- `packages/cloudflare` -> placeholder Cloudflare runtime boundary only
- `packages/mova-agent` -> minimal card-bound helper only

Do not collapse these package roles without an explicit repo-level decision.

## Safety

- No real external integrations unless explicitly requested.
- No secret-bearing config in examples or docs.
- No broad refactor across packages during bootstrap-stage work.

