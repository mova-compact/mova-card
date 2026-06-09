# Cloudflare Page Generation

## Principle

MOVA Card is the source of truth.

The generated page is only a static visual and discovery projection:

```text
MOVA Card
  + reference assets
  + reference links
      ↓
Cloudflare Pages static output
```

The page must not drift away from the card.
Any data change should happen in `mova-card.json` first, then the page should be regenerated.

## Current v1 scope

This generator produces a Cloudflare Pages-ready static package.

It does not implement:

- Agent
- MCP
- Telegram
- booking runtime
- payment
- external API integration
- live scraping
- dynamic backend

## Reference role rule

Reference assets drive the visual language, but the generator does not guess photo meaning.

Photo role must be assigned by the user through filename or folder structure before generation.

Supported roles:

- `hero`
- `location`
- `interior`
- `atmosphere`
- `process`
- `result`
- `team`
- `detail`
- `review`

Filename examples:

```text
hero_01.jpg
location_01.jpg
interior_01.jpg
process_01.jpg
result_01.jpg
detail_01.jpg
```

Alternative folder form is also supported:

```text
references/hero/01.jpg
references/process/01.jpg
```

If both folder and filename prefix exist, folder role wins.

Unclassified images are skipped with warnings and are never auto-placed into hero or gallery.

The detailed naming guide is in `docs/REFERENCE_PHOTO_NAMING.md`.

## Output

Generation writes to:

`examples/cut_or_die/page/public`

Expected output includes:

- `index.html`
- `styles.css`
- `mova-card.json`
- `openapi.yaml`
- `jsonld.json`
- `robots.txt`
- `sitemap.xml`
- `manifest.json`
- `assets/images/*`

## Local usage

Build the generator:

```bash
npx tsc -p packages/page-generator/tsconfig.json
```

Generate the static page:

```bash
node packages/page-generator/dist/generate-page.js examples/cut_or_die/mova-card.json references examples/cut_or_die/page/public
```

Validate the copied card:

```bash
node packages/card-registry/src/validate-example.mjs examples/cut_or_die/page/public/mova-card.json
```

Validate the copied JSON-LD:

```bash
node -e "JSON.parse(require('fs').readFileSync('examples/cut_or_die/page/public/jsonld.json','utf8')); console.log('jsonld parse PASS')"
```

## Cloudflare readiness

The generated output is static and deployable to Cloudflare Pages as-is.

Before production deploy, review placeholders such as:

- base URL in `sitemap.xml`
- canonical/Open Graph URL if no production domain is known yet
