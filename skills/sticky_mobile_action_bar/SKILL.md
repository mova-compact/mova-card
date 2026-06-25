---
name: sticky_mobile_action_bar
description: Add a persistent bottom mobile action bar to the business-first page. Use when Codex needs always-available one-hand actions for Book, Map, and Call when confirmed, without blocking content or inventing unavailable contact methods.
---

# Sticky Mobile Action Bar

## Purpose

Add a bottom sticky action bar for mobile visitors.

This skill is `CREATE`.

It must keep booking and navigation reachable at all times on small screens.

## Input

Required:

```text
mova-card.json
business-first template
```

Optional:

```text
confirmed phone
```

## Output

Primary output:

```text
sticky mobile action bar in page output
```

Evidence output:

```text
page regeneration output
```

## Files touched

Canonical files for this step:

```text
packages/page-generator/src/business-first-template.ts
examples/<business>/page/public/index.html
```

## Validation command

```text
npm run generate:page:cut-or-die
```

## Evidence

Evidence for completion is:

```text
sticky mobile bar exists
Book exists
Map exists when maps link exists
Call exists only when phone exists
```

## Reject conditions

Reject and stop if:

```text
bar blocks core content permanently
Book action is missing
Map action is missing when maps link exists
Call is added without confirmed phone
```
