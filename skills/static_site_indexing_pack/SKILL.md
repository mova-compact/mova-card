---
name: static_site_indexing_pack
description: Generate the static indexing pack for a deployed business page. Use when Codex needs to create robots.txt and sitemap.xml from the canonical base URL so crawlers can index the site without guessing URLs manually.
---

# Static Site Indexing Pack

## Purpose

Generate `robots.txt` and `sitemap.xml` as canonical static indexing artifacts.

This skill is `CREATE`.

It does not verify Google Search Console ownership by itself.

## Input

Required:

```text
mova-card.json
canonical base URL
```

Optional:

```text
output directory
report path
```

## Output

Primary output:

```text
robots.txt
sitemap.xml
```

Evidence output:

```text
indexing pack generation report JSON
```

## Files touched

Canonical files for this step:

```text
examples/<business>/generated/indexing/robots.txt
examples/<business>/generated/indexing/sitemap.xml
examples/<business>/generated/indexing-pack-report.json
```

Tooling file:

```text
packages/card-registry/src/generate-indexing-pack.mjs
```

## Validation command

```text
node packages/card-registry/src/generate-indexing-pack.mjs examples/cut_or_die/mova-card.json --base-url https://cut-or-die.pages.dev/ --out-dir examples/cut_or_die/generated/indexing --report examples/cut_or_die/generated/indexing-pack-report.json
```

## Evidence

Evidence for completion is:

```text
robots.txt exists
sitemap.xml exists
robots references canonical sitemap
sitemap contains canonical deployed URL
```

## Reject conditions

Reject and stop if:

```text
canonical base URL is unknown
generated sitemap would use the wrong domain
```
