---
name: template_clean_room_audit
description: Audit whether the generated page bundle is free from donor-template residue. Use when Codex needs checklist verification that extra pages, icon packs, loader artifacts, and obsolete animation dependencies are gone.
---

# Template Clean Room Audit

## Purpose

Verify that the generated public bundle is a clean single-page adaptation.

This skill is `VERIFY`.

It must reject donor residue in the final output.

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
PASS/FAIL clean-room verdict
```

Evidence output:

```text
clean-room audit report JSON
```

## Files touched

Canonical files for this step:

```text
examples/<business>/page/public/
examples/<business>/generated/template-clean-room-audit.json
```

Tooling file:

```text
packages/card-registry/src/audit-template-clean-room.mjs
```

## Validation command

```text
node packages/card-registry/src/audit-template-clean-room.mjs examples/cut_or_die/page/public --report examples/cut_or_die/generated/template-clean-room-audit.json
```

## Evidence

Evidence for completion is:

```text
forbidden donor files are absent
only minimal css/js remain
gsap and lenis cdn scripts are absent
loader artifacts are absent
```

## Reject conditions

Reject and stop if:

```text
donor pages or icon pack remain
extra donor js/css remain
gsap or lenis cdn remains
component loading breaks
```
