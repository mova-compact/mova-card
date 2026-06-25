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
- The deployed homepage is now the new business-first Cut or Die page built on the OBX donor template with an embedded AI-readable business block.
- Machine-readable discovery remains live through `/mova-card.json`, `/.well-known/mova-card.json`, `/ai-discovery.json`, `/jsonld.json`, and `/openapi.yaml`.
- Google Search Console verification file remains reachable at `/google781fd2ac57e4fa5a.html`.
- Preview deployment returned by Wrangler for the final release in this session: `https://8f1c4665.cut-or-die.pages.dev`.

## Next recommended step

- Keep this deployment unlinked from external business profiles for now.
- Next product step should focus on refining the generator contract and deciding which donor-template assets/pages should stay part of the long-term business-first skill output.
