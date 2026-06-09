# MOVA Card Technical Blueprint v1

## Target architecture

```text
Cloudflare Pages
  /                  Human landing page
  /mova-card.json    Main source of truth
  /schema.json       JSON Schema
  /openapi.yaml      Generated or maintained HTTP contract
  /.well-known/mova-card Discovery endpoint

Cloudflare Worker / Agent
  /api/*             Business action endpoints
  /mcp               Agent tool access boundary

MOVA Runtime
  contract
  policy
  execution
  observation
  evidence journal

Adapters
  Telegram admin confirmation
  Booksy/Fresha links
  Google Maps links
  calendars
  CRM
  ticket links
```

## Source of truth

`mova-card.json` is the source of truth for the public AI-facing business surface.

OpenAPI, JSON-LD, MCP resources, landing page content, and validation metadata may be generated from it.

## Default repository structure

```text
mova-card/
├─ README.md
├─ package.json
├─ pnpm-workspace.yaml
├─ tsconfig.base.json
├─ .gitignore
├─ .github/workflows/
├─ docs/
│  ├─ CONCEPT_MOVA_CARD_V1.md
│  ├─ TECHNICAL_BLUEPRINT_V1.md
│  ├─ PRODUCT_SPEC_V1.md
│  └─ tasks/
├─ schemas/
│  ├─ mova-card.schema.json
│  ├─ action.schema.json
│  └─ policy.schema.json
├─ examples/
│  ├─ barber-example.mova-card.json
│  └─ booking-request.example.json
└─ packages/
   ├─ shared/
   ├─ card-registry/
   ├─ cloudflare/
   └─ mova-agent/
```

## Action modes

### DIRECT_API

Direct HTTP/API execution. Use only when an authoritative API exists.

### ADMIN_CONFIRM

Default MVP mode. The agent creates a request, sends it to an administrator, and waits for confirmation.

### DEEP_LINK

The agent gives the user a precise purchase/booking link. The final action happens outside MOVA.

### INFO_ONLY

The card is used for discovery, explanation, and recommendation only.

## Minimal MOVA Agent

The default MOVA Agent is intentionally small.

It does not invent business capabilities. It works only inside the operational surface declared by the MOVA Card.

```text
MOVA Card defines capabilities.
MOVA Agent interprets capabilities.
MOVA Runtime enforces policy.
```

## Non-goals for MVP

- Do not build a Booksy replacement.
- Do not build a marketplace.
- Do not build payment processing.
- Do not build complex CRM.
- Do not build free-form agent-to-agent negotiation.
- Do not store internal business processes in the public card.
