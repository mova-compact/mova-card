---
name: sticky_mobile_action_bar_audit
description: Audit whether the bottom mobile action bar is present and honest. Use when Codex needs checklist verification that Book and Map are always available, Call appears only with confirmed phone data, and the sticky mobile action layer exists in the page output.
---

# Sticky Mobile Action Bar Audit

## Purpose

Verify that the sticky mobile action layer exists and matches available public actions.

This skill is `VERIFY`.

It must reject fake call affordances.

## Input

Required:

```text
mova-card.json
page/public/index.html
```

Optional:

```text
report path
```

## Output

Primary output:

```text
PASS/FAIL sticky mobile action verdict
```

Evidence output:

```text
sticky mobile bar audit report JSON
```

## Files touched

Canonical files for this step:

```text
examples/<business>/page/public/index.html
examples/<business>/generated/sticky-mobile-bar-audit.json
```

Tooling file:

```text
packages/card-registry/src/audit-sticky-mobile-bar.mjs
```

## Validation command

```text
node packages/card-registry/src/audit-sticky-mobile-bar.mjs examples/cut_or_die/mova-card.json examples/cut_or_die/page/public/index.html --report examples/cut_or_die/generated/sticky-mobile-bar-audit.json
```

## Evidence

Evidence for completion is:

```text
sticky bar marker exists
Book action exists
Map or Call exists
Call does not exist without confirmed phone
```

## Reject conditions

Reject and stop if:

```text
sticky bar is missing
Book is missing
Map/Call is missing
Call exists without confirmed phone
```
