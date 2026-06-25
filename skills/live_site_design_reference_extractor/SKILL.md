# live_site_design_reference_extractor

## Role

`PREPARE`

## Purpose

Extract a clean-room donor-style brief from a live business website URL without copying protected assets or proprietary copy.

This skill exists upstream of page generation.

It does not build the page itself.

It produces a reusable design reference that can guide:

- donor-style selection
- page-generator visual mode design
- new business-first template variants

## Input

- live business website URL
- optional target category
- optional target repo example business

## Output

- clean-room design brief in Markdown
- section order
- visual direction
- conversion rules
- MOVA adaptation notes
- explicit non-copy boundary

## Files Touched

Usually:

- `docs/<reference-name>-design-spec.md`
- optionally `skills/README.md` if the skill is newly introduced

## Workflow

1. Read the live site only as a public reference.
2. Capture:
   - page structure
   - conversion hierarchy
   - tone
   - visual system
   - booking model
3. Do not copy:
   - texts
   - images
   - logos
   - exact ornamental details
4. Translate findings into MOVA constraints:
   - human-first page
   - machine-readable bottom layer
   - source-of-truth remains `mova-card.json`
5. Name the extracted style as an internal clean-room reference.

## Validation

The output is valid when:

- it references the live site URL
- it clearly states non-copy boundaries
- it defines section order and visual tokens
- it explains how the design maps into the MOVA business-first pipeline

## Evidence

Evidence should include:

- source URL
- observed sections
- observed CTA model
- observed multi-location or single-location behavior

## Reject Conditions

Reject or narrow scope if:

- the user expects a pixel clone
- the live site is mostly inaccessible
- the site has too little public structure to infer a reusable design direction

## Boundary

Do not in this skill:

- redesign the whole page generator directly
- create fake content
- copy protected text blocks
- scrape or reuse images
- replace source-of-truth data rules
