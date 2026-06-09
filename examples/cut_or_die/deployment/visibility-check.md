# Visibility Check

## Deployed URL

- `https://cut-or-die.pages.dev`

## Checked paths

- `/` -> `200`
- `/mova-card.json` -> `200`, JSON parse `PASS`
- `/.well-known/mova-card.json` -> `200`, JSON parse `PASS`
- `/ai-discovery.json` -> `200`, JSON parse `PASS`
- `/openapi.yaml` -> `200`
- `/jsonld.json` -> `200`, JSON parse `PASS`
- `/robots.txt` -> `200`
- `/sitemap.xml` -> `200`
- `/manifest.json` -> `200`

## Status results

- Homepage reachable: `PASS`
- Canonical link present on homepage: `PASS`
- Alternate/service discovery links present on homepage: `PASS`
- `robots.txt` allows crawling: `PASS`
- `robots.txt` points to canonical sitemap URL: `PASS`
- `mova-card.json` reachable and parseable: `PASS`
- `/.well-known/mova-card.json` reachable and parseable: `PASS`
- `ai-discovery.json` reachable and parseable: `PASS`
- `jsonld.json` reachable and parseable: `PASS`
- `openapi.yaml` reachable: `PASS`
- `sitemap.xml` reachable and uses canonical deployed URL: `PASS`

## Notes

- Stable public URL is now `https://cut-or-die.pages.dev`.
- AI discovery enhancement is now live without changing MOVA Card business semantics or visual design.
- Machine-readable discovery now includes both `/ai-discovery.json` and `/.well-known/mova-card.json`.
- The earlier `https://mova-card-cut-or-die.pages.dev` deployment is now a legacy residual project, not the intended canonical Pages name.

## Next recommended step

- Keep this deployment unlinked from external business profiles for now.
- After repeated crawler fetch confirmation, the next step can be selective external linking and indexing tests, but that is intentionally outside this task.
