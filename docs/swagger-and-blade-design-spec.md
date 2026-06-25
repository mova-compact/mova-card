# Swagger & Blade Design Reference

## Purpose

Clean-room design direction extracted from:

- https://www.swaggerandblade.com/

Use this as a **style reference**, not as a copy target.

Do not copy:

- proprietary text
- images
- logo treatment
- exact decorative compositions
- page copy structure line-by-line

The site footer explicitly states that content and images must not be copied without consent. This reference must therefore stay at the level of:

- layout logic
- tone
- visual hierarchy
- section sequencing
- conversion behavior

## Readable Source Signals

Observed on the live site:

- premium men’s barbershop positioning
- strong split hero headline
- immediate booking CTA
- story block after hero
- multi-location presentation
- services summary with CTA to full catalog
- Instagram / gallery section
- footer repeating location utility

Observed source:

- https://www.swaggerandblade.com/

## Design Direction

### Core mood

The visual language is:

- premium but not luxury-minimal
- traditional barbershop, translated into a polished modern web surface
- masculine without becoming aggressive
- precise, high-contrast, conversion-oriented

### Emotional target

The page should feel:

- established
- disciplined
- local
- high-signal
- appointment-ready

## Layout System

Recommended clean-room page order:

1. fixed compact navbar with booking CTA
2. hero with large statement headline + short value line + primary booking action
3. short story / positioning block
4. locations block
5. services block
6. social / gallery proof
7. footer with practical business data
8. embedded AI-readable MOVA block at the bottom

## Section Intent

### Navbar

Behavior:

- compact fixed nav
- brand left
- utility nav center or right
- booking CTA always visible

MOVA adaptation:

- keep nav lean
- primary CTA must go to live public booking surface
- mobile menu must not block scroll when closed

### Hero

Behavior:

- large two-line or split-line headline
- short supporting copy
- direct booking CTA
- no explanatory AI messaging

MOVA adaptation:

- use business-first headline from real business identity
- keep one primary CTA and one secondary utility CTA
- trust signal may sit in hero, but stay compact

### Story

Behavior:

- brief founder/craft/standards narrative
- reinforces authority and intentionality

MOVA adaptation:

- only use confirmed public story data
- if long founder story is not confirmed, reduce to short positioning copy

### Locations

Behavior:

- location cards with address, phone, directions, booking CTA
- practical, not romantic

MOVA adaptation:

- for single-location businesses, render as a strong visit/booking block
- for multi-location businesses, support repeated cards later in the pipeline

### Services

Behavior:

- service quality is framed as craft
- service CTA leads toward booking flow

MOVA adaptation:

- full service catalog comes from `mova-card.json`
- no teaser-only services section
- duration + price are mandatory

### Gallery / Social Proof

Behavior:

- real haircut and shop imagery
- social proof is visual and current

MOVA adaptation:

- use classified real business photos only
- prioritize atmosphere, process, detail, and interior roles
- keep gallery lightweight

### Footer

Behavior:

- repeats locations and practical business info
- acts as utility close, not as decorative ending

MOVA adaptation:

- include machine file links in the lower information layer
- keep human-facing footer practical

## Visual Tokens

### Typography direction

Clean-room equivalent:

- display serif or heritage serif for high-impact headings
- neutral readable sans-serif for body and utility UI

Avoid:

- generic startup typography
- playful rounded type
- overly editorial fashion typography

### Color direction

Clean-room palette:

- warm off-white / bone background
- charcoal or deep espresso text
- muted metallic or heritage accent
- restrained brand accent overlay from the target business

For MOVA adaptation:

- donor mood can stay warm and premium
- local business accent should override CTA / link / subtle border tokens
- avoid neon or SaaS gradients

### Shape language

Use:

- compact framed cards
- restrained borders
- clean section rhythm
- slightly softened corners, not bubble UI

Avoid:

- glassmorphism-heavy UI
- noisy micro-panels
- oversized decorative blobs

## Conversion Rules

The reference site is booking-led. Preserve that.

Required rules:

- booking CTA above the fold
- repeated booking CTA after services and visit block
- map/directions close to location data
- no fake scheduler
- no AI-first hero copy

## MOVA Mapping

Map the observed design language into MOVA as:

- human-first premium local business landing page
- machine-readable layer remains below the main narrative
- source of truth stays `mova-card.json`
- booking stays external if the public source is external

This means:

- the style can change
- the data boundary cannot

## Recommended Implementation Path

For a future donor-style variant:

1. create a new clean-room visual mode in `packages/page-generator`
2. keep section contracts identical to the current business-first pipeline
3. swap only:
   - spacing rhythm
   - typographic hierarchy
   - section framing
   - navbar/footer treatment
   - card styling
4. keep:
   - data sourcing
   - CTA truthfulness
   - AI-readable bottom block
   - generated machine files

## Suggested Internal Label

Use this reference label:

`swagger-blade-inspired`

Meaning:

- inspired by the structural and tonal direction of the live reference
- implemented as a clean-room MOVA donor style
- never treated as a copy
