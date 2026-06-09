# Cut Or Die Analysis

Analysis date: 2026-06-09

## Sources used

- Booksy: `https://booksy.com/pl-pl/196062_cut-or-die-barbershop_barber-shop_21808_straszyn#ba_s=seo`
- Facebook: `https://www.facebook.com/cutordiebarbershop/`
- Instagram: `https://www.instagram.com/cut_or_die_barbershop/`
- Google Maps share link: `https://share.google/T0hVbtTblelB3leA1`

## Extraction rule

Only publicly observable information was used.
Missing information remains missing.
No Cloudflare runtime, MCP surface, or agent logic was added.

## Extracted business fields

- Name: `Cut or Die Barbershop`
- Category: `barbershop`
- Public address string observed on Booksy: `Bajki, 13/71, 83-010, Pruszcz Gdański (Gmina)`
- Public rating observed on Booksy: `5.0`
- Public review count observed on Booksy: `696`
- Public business marker observed on Booksy: `Przedsiębiorca`
- Public amenities observed on Booksy:
  - `Parking`
  - `Dostępne dla niepełnosprawnych`
  - `Program lojalnościowy`
  - `Zwierzęta dozwolone`
  - `Przyjazne dla dzieci`
- Public staff names observed on Booksy:
  - `David`
  - `Klaudiusz`
  - `Victor`
- Public social/account links observed:
  - Booksy
  - Facebook
  - Instagram
  - Google Maps share link

## Extracted services

Observed on the public Booksy service list:

| Service | Price | Duration | Notes |
| --- | --- | --- | --- |
| Strzyżenie włosów (krótkich) | 100 PLN | 40 min |  |
| Strzyżenie włosów (długich) | 120 PLN | 60 min | Włosy dłuższe niż 4 centymetry. |
| Strzyżenie dzieci do 6 lat | 70 PLN | 40 min |  |
| Strzyżenie dzieci od 7 do 12 lat | 80 PLN | 40 min |  |
| Strzyżenie stary & młody | 140 PLN | 80 min | Strzyżenie ojciec + syn. |
| Combo stary & młody | 190 PLN | 90 min |  |
| Golenie głowy (Hot shave) | 90 PLN | 40 min |  |
| Golenie brody (Hot shave) | 90 PLN | 40 min |  |
| Strzyżenie brody | 100 PLN | 40 min |  |
| Repigmentacja brody + strzyżenie brody | 160 PLN | 60 min |  |
| Combo | 150 PLN | 60 min |  |
| Combo + repigmentacja brody | 190 PLN | 90 min |  |
| Combo FULL | 190 PLN | 90 min | Combo + wosk + masaże |
| FULL WOSK | 40 PLN | 10 min | Woskowanie uszu, nosa, brwi. |
| Woskowanie uszu | 20 PLN | 5 min |  |
| Woskowanie nosa | 20 PLN | 5 min |  |
| Woskowanie brwi | 20 PLN | 5 min |  |

## Discovered action modes

- `INFO_ONLY`
  - Supported by the public business profile, service catalog, prices, reviews, address, and source links.
- `DEEP_LINK`
  - Supported by the public booking surface on Booksy.
  - The public surface exposes `Zarezerwuj` / `Umów` behavior via Booksy, not a public first-party API.

## Missing information

- No directly observed public phone number from the provided source pages during capture.
- No directly observed public email address from the provided source pages during capture.
- No directly observed first-party website.
- No directly observed structured opening-hours table from the provided source list that could be safely copied into the card.
- No directly observed geocoordinates from the provided source list during capture.
- No directly observed public cancellation policy.
- No directly observed public payment methods.
- No directly observed service-to-staff assignment matrix for the full catalog.
- No directly observed direct booking API.
- No directly observed owner-confirmation/admin-confirmation channel exposed as a public machine-operable interface.

## Gaps preventing full automation

- Booking exists, but only through a third-party public booking page, not through a public direct API.
- The business contact/control channel is not publicly exposed in a machine-operable format.
- There is no public evidence of inventory, calendar API, cancellation API, or booking status API.
- Social profiles were discoverable as links, but did not provide reliably machine-extractable structured business fields during capture.
- The Google Maps share link was available, but not enough machine-readable place detail was recoverable during capture to safely enrich the card beyond the observed public links.

## Recommended MVP action mode

`DEEP_LINK`

Reason:

- It is the strongest action mode supported by the observable public surface today.
- It does not invent hidden integrations or private contact channels.
- It preserves user intent by sending the user to the live public booking surface that already exists.
- It lets MOVA Card prove semantic understanding of a real business before attempting agentic booking execution.

## Verdict

The model survives first contact with a real barbershop at the semantic layer.

What survives:

- real business identity
- real public services
- real prices and durations
- real public booking surface
- real gaps and automation limits

What does not yet survive:

- direct automated booking execution
- direct machine-operable business control channel
- reliable structured extraction from all social/discovery surfaces
