# MOVA Card Concept v1

## Definition

MOVA Card is a public, machine-readable profile of a business for AI agents.

It defines:

- who the business is;
- which services it provides;
- where it is located;
- which public actions are available;
- which policies restrict those actions;
- which external links and systems are authoritative;
- how results should be observed and evidenced.

## Product sentence

Businesses already have websites for humans. MOVA Card is the business card for AI agents.

## Strategic thesis

People will increasingly search, compare, reserve, book, and buy through AI assistants. The businesses that win are the ones whose services, availability, policies, and actions are visible and executable by those assistants.

MOVA Card is not a booking platform. It is an AI-facing action profile that can sit above Booksy, Fresha, Google Maps, a website, Telegram, calendars, CRM systems, or deep links.

## Layers

```text
MOVA Card
  = data + semantics + public action surface

JSON Schema
  = validation and compatibility

OpenAPI
  = HTTP interface description

MCP
  = controlled agent access boundary

MOVA Runtime
  = contract + policy + execution + observation + evidence
```

## External vs internal contour

### External contour

The external contour is the standard product invariant.

It contains only what outside client agents need to know in order to bring a customer to a valid next action.

Examples:

- list services;
- check or request availability;
- create booking request;
- open purchase link;
- contact administrator;
- request table reservation;
- get business location.

### Internal contour

Internal automations are optional paid modules for the business owner.

Examples:

- staff salary calculation;
- reminders;
- newsletters;
- return-client campaigns;
- revenue analytics;
- shift planning.

Internal automations must not pollute the public MOVA Card.

## Canonical boundary

```text
MOVA Card contains only public AI-facing capabilities.
Internal business automation lives in separate internal contracts/modules.
```

## First market

Start with barbershops and beauty salons because their external action model is simple:

```text
service → specialist/optional → time → confirmation → visit
```

## First MVP mode

Use `ADMIN_CONFIRM`, not direct booking.

This avoids dependency on closed Booksy/Fresha APIs.

```text
AI assistant → MOVA Card → request → Telegram admin → confirm/reject → evidence
```
