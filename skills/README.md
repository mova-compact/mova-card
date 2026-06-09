# MOVA Card Skills

MOVA Card skills are stored here as portable methods.

Each skill has its own directory.

`SKILL.md` is the canonical human-readable contract for that skill.

Extra manifests or companion files may sit next to `SKILL.md` when a skill also needs machine-readable metadata.

| Skill ID | Purpose | Status | Linked Package |
| --- | --- | --- | --- |
| `mova_card_pipeline` | Canonical end-to-end pipeline contract for discovery, approval, validation, page generation, and future deployment | `meta` | none |
| `reference_link_discovery` | Discover and classify public business reference links into a structured reference index | `implemented` | `packages/reference-discovery` |
| `business_page_generator` | Generate a Cloudflare-ready static business page from MOVA Card and classified reference assets | `implemented` | `packages/page-generator` |
| `mova_card_builder` | Build `mova-card.json` from approved references and classified assets | `planned` | `packages/card-builder` |
| `cloudflare_deploy` | Deploy generated static output to Cloudflare Pages with Wrangler and return deployment evidence | `implemented` | root scripts + `packages/visibility-check` |
