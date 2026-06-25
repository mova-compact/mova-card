# MOVA Card Skills

MOVA Card skills are stored here as portable methods.

Each skill has its own directory.

`SKILL.md` is the canonical human-readable contract for that skill.

Extra manifests or companion files may sit next to `SKILL.md` when a skill also needs machine-readable metadata.

| Skill ID | Role | Purpose | Status | Linked Package |
| --- | --- | --- | --- | --- |
| `mova_card_pipeline` | `meta` | Canonical end-to-end pipeline contract for discovery, approval, validation, page generation, and future deployment | `meta` | none |
| `mova_card_source_audit` | `VERIFY` | Audit whether a MOVA Card is complete enough to act as business source of truth | `implemented` | `packages/card-registry` |
| `mova_card_normalizer` | `PREPARE` | Normalize MOVA Card formatting and apply low-risk defaults before downstream steps | `implemented` | `packages/card-registry` |
| `mova_card_schema_validator` | `VERIFY` | Validate MOVA Card files against canonical JSON Schema with human-readable errors | `implemented` | `packages/card-registry` |
| `mova_card_to_jsonld` | `CREATE` | Generate Schema.org JSON-LD from MOVA Card with HairSalon, OfferCatalog, rating, and sameAs mapping | `implemented` | `packages/card-registry` |
| `mova_card_jsonld_audit` | `VERIFY` | Audit whether JSON-LD faithfully reflects the MOVA Card source data | `implemented` | `packages/card-registry` |
| `ai_discovery_manifest_builder` | `CREATE` | Build ai-discovery.json from MOVA Card and canonical base URL | `implemented` | `packages/card-registry` |
| `ai_discovery_manifest_audit` | `VERIFY` | Audit whether ai-discovery.json faithfully exposes the public discovery surface | `implemented` | `packages/card-registry` |
| `business_action_surface_openapi` | `CREATE` | Generate openapi.yaml for the honest public business action surface | `implemented` | `packages/card-registry` |
| `openapi_action_surface_audit` | `VERIFY` | Audit whether openapi.yaml honestly reflects the public action surface | `implemented` | `packages/card-registry` |
| `static_site_indexing_pack` | `CREATE` | Generate robots.txt and sitemap.xml for the canonical deployed domain | `implemented` | `packages/card-registry` |
| `static_site_indexing_audit` | `VERIFY` | Audit robots, sitemap, canonical URL, and Google verification readiness | `implemented` | `packages/card-registry` |
| `mobile_first_hero_block` | `CREATE` | Compose the mobile-first first screen with business identity, offer, CTA, and trust signal | `implemented` | `packages/page-generator` |
| `mobile_first_hero_audit` | `VERIFY` | Audit whether the first screen is conversion-ready on mobile | `implemented` | `packages/card-registry` |
| `sticky_mobile_action_bar` | `CREATE` | Add a persistent bottom mobile bar with Book, Map, and conditional Call actions | `implemented` | `packages/page-generator` |
| `sticky_mobile_action_bar_audit` | `VERIFY` | Audit whether the sticky mobile action layer exists and is honest | `implemented` | `packages/card-registry` |
| `mova_services_section_renderer` | `CREATE` | Render the services section as a faithful commercial catalog from MOVA Card | `implemented` | `packages/page-generator` |
| `mova_services_section_audit` | `VERIFY` | Audit whether the services block faithfully reflects MOVA Card data | `implemented` | `packages/card-registry` |
| `public_trust_signal_renderer` | `CREATE` | Render the trust block from public source fields in MOVA Card | `implemented` | `packages/page-generator` |
| `public_trust_signal_audit` | `VERIFY` | Audit whether the trust block faithfully reflects public source data | `implemented` | `packages/card-registry` |
| `public_team_block_renderer` | `CREATE` | Render the team block from observed public staff names and optional confirmed team photos | `implemented` | `packages/page-generator` |
| `public_team_block_audit` | `VERIFY` | Audit whether the team block faithfully reflects observed staff data and honest placeholder/photo usage | `implemented` | `packages/card-registry` |
| `local_business_gallery_optimizer` | `CREATE` | Render a lightweight gallery from real classified business photos with role-based alt text | `implemented` | `packages/page-generator` |
| `local_business_gallery_audit` | `VERIFY` | Audit whether the gallery uses real rendered images, non-generic alt text, and lightweight loading behavior | `implemented` | `packages/card-registry` |
| `location_booking_block_renderer` | `CREATE` | Render a direct location and booking block with address, area, Booksy, Maps, and short instructions | `implemented` | `packages/page-generator` |
| `location_booking_block_audit` | `VERIFY` | Audit whether the location and booking block is factual, direct, and complete | `implemented` | `packages/card-registry` |
| `local_service_faq_builder` | `CREATE` | Build a short practical FAQ section from confirmed business data and mirror it into JSON-LD | `implemented` | `packages/page-generator` + `packages/card-registry` |
| `local_service_faq_audit` | `VERIFY` | Audit whether the FAQ block is short, real, and mirrored into JSON-LD | `implemented` | `packages/card-registry` |
| `template_clean_room_adapter` | `CREATE` | Strip donor-template residue out of the generated single-page bundle | `implemented` | `packages/page-generator` |
| `template_clean_room_audit` | `VERIFY` | Audit whether donor pages, icon packs, loader artifacts, and obsolete animation deps are gone | `implemented` | `packages/card-registry` |
| `mobile_lighthouse_hardening` | `CREATE` | Harden mobile performance using real Lighthouse findings and bundle-level optimizations | `implemented` | `packages/page-generator` |
| `mobile_lighthouse_audit` | `VERIFY` | Run a local mobile Lighthouse audit and summarize the compact performance verdict | `implemented` | `packages/card-registry` |
| `live_site_design_reference_extractor` | `PREPARE` | Extract a clean-room donor-style design brief from a live business website URL | `implemented` | docs only |
| `reference_link_discovery` | `CREATE` | Discover and classify public business reference links into a structured reference index | `implemented` | `packages/reference-discovery` |
| `business_first_page_generator` | `CREATE` | Generate a business-first static website from donor template, validated MOVA Card, and approved reference assets | `implemented` | `packages/page-generator` |
| `mova_card_builder` | `CREATE` | Build `mova-card.json` from approved references and classified assets | `planned` | `packages/card-builder` |
| `cloudflare_deploy` | `CREATE` | Deploy generated static output to Cloudflare Pages with Wrangler and return deployment evidence | `implemented` | root scripts + `packages/visibility-check` |
