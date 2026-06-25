---
name: mobile_lighthouse_audit
description: Run a local mobile Lighthouse audit against the generated bundle and summarize the result. Use when Codex needs a repeatable performance verdict with score, LCP, external-script checks, async font checks, and image-size evidence.
---

# Mobile Lighthouse Audit

## Purpose

Verify mobile performance on the generated page with real Lighthouse output.

This skill is `VERIFY`.

It should start a local static server automatically and return a compact verdict.

## Input

Required:

```text
page/public/
```

Optional:

```text
report path
```

## Output

Primary output:

```text
PASS/FAIL mobile performance verdict
```

Evidence output:

```text
compact performance audit report JSON
raw Lighthouse JSON
```

## Files touched

Canonical files for this step:

```text
examples/<business>/generated/performance-audit.json
examples/<business>/generated/lighthouse-mobile.raw.json
```

Tooling file:

```text
packages/card-registry/src/audit-mobile-performance.mjs
```

## Validation command

```text
node packages/card-registry/src/audit-mobile-performance.mjs examples/cut_or_die/page/public --report examples/cut_or_die/generated/performance-audit.json
```

## Evidence

Evidence for completion is:

```text
mobile Lighthouse score is recorded
LCP is recorded
font loading mode is checked
external script count is checked
largest output images are listed
```

## Reject conditions

Reject and stop if:

```text
score is below target
LCP is too slow
external script tags remain
font loading blocks render
```
