# Visibility Check

## Deployed URL

- `https://mova-card-cut-or-die.pages.dev`

## Checked paths

- `/` -> `200`
- `/mova-card.json` -> `200`, JSON parse `PASS`
- `/openapi.yaml` -> `200`
- `/jsonld.json` -> `200`, JSON parse `PASS`
- `/robots.txt` -> `200`
- `/sitemap.xml` -> `200`
- `/manifest.json` -> `200`

## Status results

- Homepage reachable: `PASS`
- Discovery links present on homepage: `PASS`
- `robots.txt` allows crawling: `PASS`
- `mova-card.json` reachable and parseable: `PASS`
- `jsonld.json` reachable and parseable: `PASS`
- `openapi.yaml` reachable: `PASS`
- `sitemap.xml` reachable: `PASS`

## Notes

- First stable public proof URL is the project domain `https://mova-card-cut-or-die.pages.dev`.
- The first preview alias initially showed transient `522` responses on some JSON assets immediately after deploy, but the stable Pages domain passed the required visibility checks.
- `robots.txt` and `sitemap.xml` are reachable and crawler-friendly, but they still contain the placeholder base URL `https://example.mova.cards`.

## Next recommended step

- Keep this deployment unlinked from external business profiles for now, then regenerate and redeploy once the public base URL placeholders are replaced with the real production domain strategy.
