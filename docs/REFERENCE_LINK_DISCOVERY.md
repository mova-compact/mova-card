# Reference Link Discovery

## Scope

This package discovers public reference links for a business.

It does not build MOVA Card.

It does not download photos.

It does not bypass login or private access.

## Current v1 mode

The first version works in seed/manual mode.

That means it can:

- read existing URLs from `references/link.md`
- classify those URLs into structured link types
- generate a deterministic search query plan
- write `references/reference-links.json`
- regenerate `references/link.md` in structured form

It does not require live web search to produce useful output.

Future live discovery can extend the same JSON schema without changing the downstream contract.

## Output

The CLI writes:

- `references/reference-links.json`
- `references/link.md`

## Local usage

Build:

```bash
npx tsc -p packages/reference-discovery/tsconfig.json
```

Run:

```bash
node packages/reference-discovery/dist/discover.js --name "Cut or Die Barbershop" --category "barbershop" --country "PL" --city "Pruszcz Gdański" --address "Bajki 13/71, 83-010" --out references
```

Validate:

```bash
node -e "JSON.parse(require('fs').readFileSync('references/reference-links.json','utf8')); console.log('reference-links parse PASS')"
```

## Boundary

This package stops at public reference index generation:

```text
public business identity
    ↓
reference link discovery
    ↓
structured reference index
```

MOVA Card Builder can later decide which discovered links are approved for the card itself.
