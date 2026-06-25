---
name: local_service_faq_audit
description: Audit whether the FAQ block is short, real, and mirrored into JSON-LD. Use when Codex needs checklist verification that 5–8 practical questions exist, answers stay brief, and FAQPage is present when enabled.
---

# Local Service FAQ Audit

## Purpose

Verify that the FAQ block is useful, short, and mirrored into JSON-LD.

This skill is `VERIFY`.

It must reject filler, overlong answers, and page/jsonld drift.

## Input

Required:

```text
page/public/index.html
generated/jsonld.json
```

Optional:

```text
report path
```

## Output

Primary output:

```text
PASS/FAIL faq verdict
```

Evidence output:

```text
faq audit report JSON
```

## Files touched

Canonical files for this step:

```text
examples/<business>/page/public/index.html
examples/<business>/generated/jsonld.json
examples/<business>/generated/faq-audit.json
```

Tooling file:

```text
packages/card-registry/src/audit-faq-block.mjs
```

## Validation command

```text
node packages/card-registry/src/audit-faq-block.mjs examples/cut_or_die/page/public/index.html examples/cut_or_die/generated/jsonld.json --report examples/cut_or_die/generated/faq-audit.json
```

## Evidence

Evidence for completion is:

```text
faq count is between 5 and 8
answers are short
questions are real questions
FAQPage exists in JSON-LD
jsonld faq count matches page faq count
```

## Reject conditions

Reject and stop if:

```text
faq count is outside range
answers are too long
faq contains watery copy
jsonld faq count drifts from page faq count
```
