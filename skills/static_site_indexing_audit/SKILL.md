---
name: static_site_indexing_audit
description: Audit whether the deployed public output is open for indexing. Use when Codex needs checklist verification of robots.txt, sitemap.xml, canonical URL, Google verification file presence, and local readiness for Search Console submission.
---

# Static Site Indexing Audit

## Purpose

Verify that the generated public site is indexable by search engines.

This skill is `VERIFY`.

It can verify local readiness for Google Search Console, but not Search Console account state itself.

## Input

Required:

```text
public output directory
canonical base URL
```

Optional:

```text
report path
```

## Output

Primary output:

```text
PASS/FAIL indexing readiness verdict
```

Evidence output:

```text
indexing audit report JSON
```

## Files touched

Canonical files for this step:

```text
examples/<business>/page/public/
examples/<business>/generated/indexing-audit.json
```

Tooling file:

```text
packages/card-registry/src/audit-indexing-pack.mjs
```

## Validation command

```text
node packages/card-registry/src/audit-indexing-pack.mjs examples/cut_or_die/page/public --base-url https://cut-or-die.pages.dev/ --report examples/cut_or_die/generated/indexing-audit.json
```

## Evidence

Evidence for completion is:

```text
robots.txt allows crawling
robots.txt references canonical sitemap
sitemap.xml contains canonical URL
index.html exposes canonical link
Google verification file is present
```

## Reject conditions

Reject and stop if:

```text
robots blocks crawling
sitemap drifts from domain
canonical URL drifts from domain
Google verification file is missing
```
