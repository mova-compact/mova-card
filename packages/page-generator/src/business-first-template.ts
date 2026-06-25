import type { ClassifiedImage, PhotoRole } from "./reference-assets.js";
import type { MovaCard, MovaCardAction } from "./types.js";

type BrandTheme = {
  accentText?: string;
  accentStrong?: string;
  accentTint?: string;
  warmSurface?: string;
  ivorySurface?: string;
  footerBackground?: string;
  footerText?: string;
  heroBadge?: string;
  brandMark?: string;
  localityLabel?: string;
};

export type BusinessFirstTemplateInput = {
  baseUrl: string;
  brandTheme: BrandTheme;
  byRole: Record<PhotoRole, ClassifiedImage[]>;
  galleryImages: ClassifiedImage[];
  jsonld: string;
  movaCard: MovaCard;
  warnings: string[];
};

type StaffCard = {
  name: string;
  chairLabel: string;
};

type FaqItem = {
  question: string;
  answer: string;
};

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function toJsonScript(value: unknown): string {
  return JSON.stringify(value, null, 2).replaceAll("<", "\\u003c");
}

function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} min`;
  }

  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder === 0 ? `${hours} h` : `${hours} h ${remainder} min`;
}

function formatPrice(service: MovaCard["services"][number]): string {
  if (!service.price) {
    return formatDuration(service.durationMinutes);
  }

  return `${formatDuration(service.durationMinutes)} • ${service.price.amount} ${service.price.currency}`;
}

function getDeepLinkAction(actions: MovaCardAction[]): MovaCardAction | undefined {
  return actions.find((action) => action.mode === "DEEP_LINK" && action.urlTemplate);
}

function getBookingUrl(card: MovaCard): string {
  return getDeepLinkAction(card.actions)?.urlTemplate ?? card.links?.booksy ?? "#visit";
}

function getRating(card: MovaCard): { value: number; reviewCount: number; source: string } | null {
  const raw = card.metadata?.publicRating;

  if (!raw || typeof raw !== "object") {
    return null;
  }

  const rating = raw as { value?: unknown; reviewCount?: unknown; source?: unknown };

  if (typeof rating.value !== "number" || typeof rating.reviewCount !== "number") {
    return null;
  }

  return {
    value: rating.value,
    reviewCount: rating.reviewCount,
    source: typeof rating.source === "string" ? rating.source : "public source"
  };
}

function getAmenities(card: MovaCard): string[] {
  const amenities = card.metadata?.publicAmenities;
  if (!Array.isArray(amenities)) {
    return [];
  }

  return amenities.filter((item): item is string => typeof item === "string");
}

type PublicReviewSnippet = {
  author: string;
  publishedAt: string;
  service?: string;
  staff?: string;
  source: string;
  verified?: boolean;
  text: string;
};

function getPublicReviewSnippets(card: MovaCard): PublicReviewSnippet[] {
  const raw = (card.metadata as Record<string, unknown> | undefined)?.publicReviewSnippets;

  if (!Array.isArray(raw)) {
    return [];
  }

  return raw
    .filter((item): item is Record<string, unknown> => typeof item === "object" && item !== null)
    .map((item) => ({
      author: typeof item.author === "string" ? item.author : "Klient",
      publishedAt: typeof item.publishedAt === "string" ? item.publishedAt : "",
      service: typeof item.service === "string" ? item.service : undefined,
      staff: typeof item.staff === "string" ? item.staff : undefined,
      source: typeof item.source === "string" ? item.source : "public source",
      verified: item.verified === true,
      text: typeof item.text === "string" ? item.text : ""
    }))
    .filter((item) => item.text.trim().length > 0)
    .slice(0, 8);
}

function getObservedStaff(card: MovaCard): StaffCard[] {
  const observed = card.metadata?.observedStaff;
  if (!Array.isArray(observed)) {
    return [];
  }

  return observed
    .filter((item): item is string => typeof item === "string")
    .slice(0, 3)
    .map((name, index) => ({
      name,
      chairLabel: `Chair ${String(index + 1).padStart(2, "0")}`
    }));
}

function getLocationLine(card: MovaCard): string {
  return [card.business.location.address, card.business.location.city].filter(Boolean).join(", ");
}

function buildFaqItems(card: MovaCard): FaqItem[] {
  const bookingUrl = card.links?.booksy ? "Booksy" : "the public booking link";
  const mapsLabel = card.links?.googleMaps ? "Google Maps" : "the address shown on the page";
  const activeServices = card.services.filter((service) => service.active !== false);
  const firstService = activeServices[0];
  const lastService = activeServices[activeServices.length - 1];
  const cheapest = activeServices.reduce<number | null>((current, service) => {
    const amount = service.price?.amount;
    if (typeof amount !== "number") {
      return current;
    }

    if (current === null || amount < current) {
      return amount;
    }

    return current;
  }, null);
  const mostExpensive = activeServices.reduce<number | null>((current, service) => {
    const amount = service.price?.amount;
    if (typeof amount !== "number") {
      return current;
    }

    if (current === null || amount > current) {
      return amount;
    }

    return current;
  }, null);
  const staffNames = getObservedStaff(card).map((member) => member.name);
  const serviceRange = cheapest !== null && mostExpensive !== null && activeServices[0]?.price?.currency
    ? `${cheapest}-${mostExpensive} ${activeServices[0].price.currency}`
    : null;

  return [
    {
      question: `How do I book at ${card.business.name}?`,
      answer: `Use ${bookingUrl} to open the live booking flow and choose an available slot.`
    },
    {
      question: `Where is ${card.business.name} located?`,
      answer: `${getLocationLine(card)} in ${card.business.location.country}.`
    },
    {
      question: "Can I open the route in Google Maps?",
      answer: card.links?.googleMaps
        ? `Yes. Use the Google Maps link on the page to navigate to the shop.`
        : `Use ${mapsLabel} shown on the page for arrival.`
    },
    {
      question: "What services are available?",
      answer: firstService && lastService
        ? `Active services include ${firstService.name} and ${lastService.name}, with the full list shown in the services section.`
        : "The active services list is shown directly on the page."
    },
    {
      question: "What price range is visible right now?",
      answer: serviceRange
        ? `The visible public range is ${serviceRange}, depending on the selected service.`
        : "Prices follow the public service list shown on the page."
    },
    {
      question: "Can I choose a specific barber?",
      answer: staffNames.length > 0
        ? `Yes. The public booking flow shows specialists such as ${staffNames.join(", ")} when they are available.`
        : "Specialist choice stays on the live booking flow when it is publicly available."
    }
  ];
}

function getPhone(card: MovaCard): string | null {
  const candidates = [
    card.links?.phone,
    typeof card.metadata?.phone === "string" ? card.metadata.phone : null
  ];

  for (const candidate of candidates) {
    if (typeof candidate === "string" && candidate.trim()) {
      return candidate.trim();
    }
  }

  return null;
}

function getHeroBadge(card: MovaCard, theme: BrandTheme): string {
  return theme.heroBadge ?? `${theme.localityLabel ?? card.business.location.city} • Barbershop`;
}

function getLocalityCopy(card: MovaCard, theme: BrandTheme): string {
  return theme.localityLabel ?? card.business.location.city;
}

function renderHeroQuickActions(card: MovaCard): string {
  const phone = getPhone(card);
  const mapUrl = card.links?.googleMaps;

  return `
            <div class="hero-quick-actions" data-mobile-hero-quick-actions>
              <a class="hero-quick-action" href="#services" data-mobile-hero-action="services">Services</a>
              ${mapUrl ? `<a class="hero-quick-action" href="${escapeHtml(mapUrl)}" target="_blank" rel="noreferrer" data-mobile-hero-action="map">Map</a>` : ""}
              ${phone ? `<a class="hero-quick-action" href="tel:${escapeHtml(phone)}" data-mobile-hero-action="call">Call</a>` : ""}
            </div>
  `;
}

function renderStickyMobileActionBar(card: MovaCard): string {
  const bookingUrl = getBookingUrl(card);
  const mapUrl = card.links?.googleMaps;
  const phone = getPhone(card);

  return `
  <div class="sticky-mobile-bar lg:hidden" data-sticky-mobile-bar>
    <div class="sticky-mobile-bar-inner">
      <a class="sticky-mobile-action sticky-mobile-action-primary" href="${escapeHtml(bookingUrl)}" target="_blank" rel="noreferrer" data-sticky-mobile-action="book">
        <span>Book</span>
      </a>
      ${mapUrl ? `<a class="sticky-mobile-action" href="${escapeHtml(mapUrl)}" target="_blank" rel="noreferrer" data-sticky-mobile-action="map"><span>Map</span></a>` : ""}
      ${phone ? `<a class="sticky-mobile-action" href="tel:${escapeHtml(phone)}" data-sticky-mobile-action="call"><span>Call</span></a>` : ""}
    </div>
  </div>
  `;
}

function pickFeaturedServices(card: MovaCard): Array<MovaCard["services"][number]> {
  const active = card.services.filter((service) => service.active !== false);
  const priorities = [/strzyżenie włosów/i, /\bcombo\b/i, /brody|beard|hot shave/i];
  const picked: Array<MovaCard["services"][number]> = [];

  for (const pattern of priorities) {
    const found = active.find((service) => pattern.test(service.name) && !picked.includes(service));
    if (found) {
      picked.push(found);
    }
  }

  for (const service of active) {
    if (picked.length >= 3) {
      break;
    }

    if (!picked.includes(service)) {
      picked.push(service);
    }
  }

  return picked.slice(0, 3);
}

function getImagePath(image: ClassifiedImage | undefined): string {
  return image ? `assets/images/${encodeURIComponent(image.fileName).replaceAll("%2F", "/")}` : "";
}

function getServiceCardCopy(service: MovaCard["services"][number]): string {
  if (service.description) {
    return service.description;
  }

  if (/brody|beard|hot shave/i.test(service.name)) {
    return "Broda, kontur i wykończenie prowadzone spokojnie, bez pośpiechu i bez udawania spa-copy.";
  }

  if (/combo/i.test(service.name)) {
    return "Pakiet dla osób, które chcą zamknąć włosy i brodę w jednej wizycie na publicznym flow Booksy.";
  }

  return "Precyzyjna usługa prowadzona na żywym katalogu salonu, z realnym czasem trwania i publiczną ceną.";
}

function getServiceVisuals(byRole: Record<PhotoRole, ClassifiedImage[]>): ClassifiedImage[] {
  return [
    byRole.process[0] ?? byRole.detail[0] ?? byRole.hero[0],
    byRole.detail[0] ?? byRole.interior[0] ?? byRole.hero[0],
    byRole.atmosphere[0] ?? byRole.detail[1] ?? byRole.hero[0]
  ].filter((image): image is ClassifiedImage => Boolean(image));
}

function renderServicesSection(card: MovaCard, byRole: Record<PhotoRole, ClassifiedImage[]>): string {
  const featured = pickFeaturedServices(card);
  const visuals = getServiceVisuals(byRole);
  const cards = featured.slice(0, 3).map((service, index) => {
    const image = visuals[index] ?? visuals[0];

    return `
          <article class="fade-in service-feature-card"
            data-service-feature
            data-service-id="${escapeHtml(service.id)}"
            data-gsap-delay="${(0.06 + index * 0.08).toFixed(2)}"
            data-gsap-duration="${(1.48 + index * 0.06).toFixed(2)}">
            <div class="service-feature-media">
              <img
                src="${escapeHtml(getImagePath(image))}"
                alt="${escapeHtml(`${service.name} at ${card.business.name}`)}"
                loading="lazy"
                decoding="async"
                class="absolute inset-0 h-full w-full object-cover"
              >
            </div>
            <div class="service-feature-body">
              <h3 class="service-feature-title">${escapeHtml(service.name)}</h3>
              <p class="service-feature-copy">${escapeHtml(getServiceCardCopy(service))}</p>
            </div>
          </article>
    `;
  }).join("");

  return `
        <div class="service-feature-grid" data-services-featured>
          ${cards}
        </div>
        <div class="fade-in mt-[34px] flex flex-wrap items-center gap-[14px]" data-services-cta data-gsap-delay="0.22">
          <a
            href="${escapeHtml(getBookingUrl(card))}"
            target="_blank"
            rel="noreferrer"
            class="inline-flex min-h-[44px] items-center justify-center border border-[rgba(13,13,13,0.18)] px-[18px] text-[13px] font-medium text-heading transition-colors duration-300 hover:bg-heading hover:text-primary"
          >
            Book on Booksy
          </a>
          <a
            href="#visit"
            class="inline-flex items-center gap-[8px] text-[13px] font-medium text-heading transition-colors duration-300 hover:text-gold-text"
          >
            <span>Visit Details</span>
            <span aria-hidden="true">></span>
          </a>
        </div>
  `;
}

function formatReviewDate(value: string): string {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("pl-PL", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(date);
}

function renderReviewLane(card: MovaCard): string {
  const rating = getRating(card);
  const reviews = getPublicReviewSnippets(card);

  if (!rating || reviews.length === 0) {
    return "";
  }

  const cards = reviews.map((review, index) => `
          <article class="fade-in review-lane-card"
            data-review-lane-card
            data-gsap-delay="${(0.06 + index * 0.05).toFixed(2)}"
            data-gsap-duration="${(1.38 + index * 0.04).toFixed(2)}">
            <div class="review-lane-head">
              <div>
                <h3 class="review-lane-author">${escapeHtml(review.author)}</h3>
                <p class="review-lane-meta">${escapeHtml(formatReviewDate(review.publishedAt) || review.source)}</p>
              </div>
              <span class="review-lane-source">${escapeHtml(review.source)}</span>
            </div>
            <div class="review-lane-stars" aria-hidden="true">★★★★★</div>
            <p class="review-lane-text">${escapeHtml(review.text)}</p>
            <div class="review-lane-foot">
              ${review.service ? `<span>${escapeHtml(review.service)}</span>` : ""}
              ${review.staff ? `<span>${escapeHtml(`• ${review.staff}`)}</span>` : ""}
            </div>
          </article>
  `).join("");

  return `
        <div class="review-lane-summary fade-in" data-gsap-delay="0.04">
          <strong>${escapeHtml(`${rating.value.toFixed(1)} / 5`)}</strong>
          <span>${escapeHtml(`${rating.reviewCount} opinii • ${rating.source}`)}</span>
        </div>
        <div class="review-lane-track" data-review-lane>
          ${cards}
        </div>
        <div class="fade-in mt-[28px] flex flex-wrap items-center gap-[14px]" data-gsap-delay="0.22">
          <a
            href="${escapeHtml(getBookingUrl(card))}"
            target="_blank"
            rel="noreferrer"
            class="inline-flex min-h-[44px] items-center justify-center border border-[rgba(13,13,13,0.18)] px-[18px] text-[13px] font-medium text-heading transition-colors duration-300 hover:bg-heading hover:text-primary"
          >
            Book on Booksy
          </a>
        </div>
  `;
}

function renderTeamVisual(member: StaffCard, index: number, byRole: Record<PhotoRole, ClassifiedImage[]>): string {
  const teamImage = byRole.team[index] ?? byRole.team[0] ?? byRole.process[0] ?? byRole.detail[0] ?? byRole.hero[0];

  if (teamImage) {
    return `
              <div class="relative mb-[18px] min-h-[220px] overflow-hidden bg-[linear-gradient(180deg,rgba(255,255,255,0.88)_0%,rgba(232,232,232,0.72)_100%)] md:mb-0"
                data-team-photo="confirmed">
                <img
                  src="${getImagePath(teamImage)}"
                  alt="${escapeHtml(`${member.name} from ${member.chairLabel}`)}"
                  class="absolute inset-0 h-full w-full object-cover"
                >
                <div class="absolute inset-0 bg-[linear-gradient(180deg,rgba(13,13,13,0.02),rgba(13,13,13,0.22))]"></div>
                <span class="absolute left-[14px] top-[14px] bg-[rgba(255,255,255,0.82)] px-[8px] py-[4px] text-[11px] font-semibold uppercase tracking-[0.16em] text-[rgba(13,13,13,0.58)]">
                  ${escapeHtml(member.chairLabel)}
                </span>
              </div>
    `;
  }

  return `
              <div class="relative mb-[18px] min-h-[220px] overflow-hidden bg-[linear-gradient(180deg,rgba(255,255,255,0.88)_0%,rgba(232,232,232,0.72)_100%)] md:mb-0"
                data-team-photo="placeholder">
                <div class="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.42),transparent_34%),linear-gradient(145deg,rgba(255,255,255,0.18),transparent_58%)]"></div>
                <span class="absolute left-[14px] top-[14px] text-[11px] font-semibold uppercase tracking-[0.16em] text-[rgba(13,13,13,0.48)]">
                  ${escapeHtml(member.chairLabel)}
                </span>
                <div class="absolute inset-0 flex items-end justify-start px-[18px] py-[18px]">
                  <span class="font-body text-[clamp(32px,4.4vw,52px)] font-semibold leading-none tracking-[-0.05em] text-[rgba(13,13,13,0.86)]">
                    ${escapeHtml(member.name)}
                  </span>
                </div>
                <span class="absolute bottom-[10px] right-[14px] font-body text-[42px] font-semibold leading-none tracking-[-0.05em] text-[rgba(13,13,13,0.16)]">
                  ${String(index + 1).padStart(2, "0")}
                </span>
              </div>
  `;
}

function renderBarberCards(card: MovaCard, byRole: Record<PhotoRole, ClassifiedImage[]>): string {
  const staff = getObservedStaff(card);
  const bookingUrl = getBookingUrl(card);

  if (staff.length === 0) {
    return `
            <article class="fade-in border border-[rgba(13,13,13,0.16)] px-[22px] py-[22px] md:px-[28px] md:py-[28px]" data-team-fallback
              data-gsap-delay="0.08"
              data-gsap-duration="1.62">
              <div class="flex min-h-full flex-col justify-between">
                <div>
                  <p class="mb-[12px] text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-text">
                    Booking team
                  </p>
                  <h3 class="max-w-[500px] font-body text-[clamp(28px,3.6vw,40px)] font-semibold leading-[1.02] tracking-[-0.04em] text-heading">
                    Rezerwacja prowadzona przez publiczny harmonogram Booksy.
                  </h3>
                  <p class="mt-[18px] max-w-[500px] text-[15px] leading-[1.85] text-body">
                    Gdy profil publiczny nie odsłania pełnych biogramów zespołu, strona nie dopisuje ich ręcznie. Wybór specjalisty pozostaje na żywym ekranie rezerwacji.
                  </p>
                </div>
              </div>
            </article>
    `;
  }

  return staff
    .map((member, index) => {
      return `
            <article class="fade-in border border-[rgba(13,13,13,0.16)] px-[22px] py-[22px] md:grid md:grid-cols-[190px_minmax(0,1fr)] md:gap-[30px] md:px-[28px] md:py-[28px]"
              data-team-card
              data-team-member="${escapeHtml(member.name)}"
              data-gsap-delay="${(0.08 + index * 0.1).toFixed(2)}"
              data-gsap-duration="${(1.62 + index * 0.06).toFixed(2)}">
              ${renderTeamVisual(member, index, byRole)}

              <div class="flex min-h-full flex-col justify-between">
                <div>
                  <p class="mb-[12px] text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-text">
                    Public schedule
                  </p>
                  <h3 class="max-w-[480px] font-body text-[clamp(28px,3.6vw,40px)] font-semibold leading-[1.02] tracking-[-0.04em] text-heading">
                    ${escapeHtml(member.name)}
                  </h3>
                  <p class="mt-[18px] max-w-[500px] text-[15px] leading-[1.85] text-body">
                    Visible in the public booking flow. The page shows only the name that can be confirmed from the live schedule.
                  </p>
                </div>

                <div class="mt-[30px] flex flex-wrap items-center gap-[10px] border-t border-[rgba(13,13,13,0.14)] pt-[16px]">
                  <p class="text-[12px] font-medium uppercase tracking-[0.16em] text-[rgba(13,13,13,0.54)]">
                    Specialist selection stays on Booksy.
                  </p>
                  <a
                    href="${escapeHtml(bookingUrl)}"
                    target="_blank"
                    rel="noreferrer"
                    class="inline-flex min-h-[42px] items-center justify-center border border-[rgba(13,13,13,0.18)] px-[16px] text-[12px] font-medium uppercase tracking-[0.12em] text-heading transition-colors duration-300 hover:bg-heading hover:text-primary"
                    data-team-cta="booksy-specialist"
                  >
                    Choose on Booksy
                  </a>
                </div>
              </div>
            </article>
      `;
    })
    .join("");
}

function renderGallery(image: ClassifiedImage, index: number, large = false): string {
  const altByRole: Record<PhotoRole, string> = {
    hero: "storefront or main visual",
    location: "location and arrival context",
    interior: "interior view",
    atmosphere: "atmosphere and mood",
    process: "barbering process",
    result: "finished haircut result",
    team: "team member portrait",
    detail: "service detail",
    review: "public review surface"
  };
  const loading = "lazy";
  const decoding = "async";
  const alt = `${image.role} view of Cut or Die Barbershop: ${altByRole[image.role] ?? "public business reference"}`;

  return `
            <div class="fade-in relative ${large ? "min-h-[380px] md:min-h-[560px]" : "min-h-[320px] md:min-h-[420px]"} overflow-hidden rounded-[2px] bg-[linear-gradient(180deg,#ddd9d4_0%,#d1ccc6_100%)]"
              data-gsap-delay="${(0.06 + index * 0.1).toFixed(2)}"
              data-gsap-duration="${(1.7 + index * 0.06).toFixed(2)}">
              <img
                src="${getImagePath(image)}"
                alt="${escapeHtml(alt)}"
                loading="${loading}"
                decoding="${decoding}"
                data-gallery-image
                data-gallery-role="${escapeHtml(image.role)}"
                data-gallery-index="${index}"
                class="absolute inset-0 h-full w-full object-cover"
              >
              <div class="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.34),transparent_34%),linear-gradient(145deg,rgba(255,255,255,0.1),transparent_56%)]"></div>
              <div class="absolute left-[18px] top-[18px] text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgba(13,13,13,0.46)] md:left-[26px] md:top-[24px]">
                ${escapeHtml(image.role)}
              </div>
            </div>
  `;
}

function renderTrustDetails(card: MovaCard): string {
  const rating = getRating(card);
  const amenities = getAmenities(card);
  const lastCheckedAt = card.trust?.lastCheckedAt
    ? new Date(card.trust.lastCheckedAt).toISOString().slice(0, 10)
    : null;
  const items: Array<{ title: string; value: string; note: string; marker: string }> = [];

  if (rating) {
    items.push({
      title: "Public rating",
      value: `${rating.value.toFixed(1)} / 5 • ${rating.reviewCount} reviews • ${rating.source}`,
      note: lastCheckedAt ? `Checked ${lastCheckedAt}` : "Public source",
      marker: "rating"
    });
  }

  for (const amenity of amenities.slice(0, 4)) {
    items.push({
      title: "Public amenity",
      value: amenity,
      note: lastCheckedAt ? `Checked ${lastCheckedAt}` : "Public source",
      marker: "amenity"
    });
  }

  if (lastCheckedAt) {
    items.push({
      title: "Last verification",
      value: lastCheckedAt,
      note: card.trust?.verified ? "Verified" : "Public observation only",
      marker: "last-checked"
    });
  }

  if (items.length === 0) {
    items.push({
      title: "Booking surface",
      value: "Live Booksy flow",
      note: "Public observation only",
      marker: "booking-surface"
    });
  }

  return items
    .map(
      (item, index) => `
            <details class="testimonial-item fade-in" data-trust-item="${escapeHtml(item.marker)}" ${index === 0 ? "open" : ""} data-gsap-delay="${(0.06 + index * 0.08).toFixed(2)}" data-gsap-duration="${(1.52 + index * 0.06).toFixed(2)}">
              <summary class="testimonial-summary">
                <div class="testimonial-title">${escapeHtml(item.title)}</div>
                <span class="testimonial-icon" aria-hidden="true"></span>
              </summary>
              <div class="testimonial-body">
                <div class="testimonial-body-inner">
                  <p class="text-[15px] leading-[1.9] text-body">
                    ${escapeHtml(item.value)}
                  </p>
                  <p class="mt-[14px] text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgba(13,13,13,0.54)]">
                    ${escapeHtml(item.note)}
                  </p>
                </div>
              </div>
            </details>
      `
    )
    .join("");
}

function renderAiServiceList(card: MovaCard): string {
  return card.services
    .filter((service) => service.active !== false)
    .map(
      (service) => `
                <li>
                  <strong>${escapeHtml(service.name)}</strong>
                  <span>${escapeHtml(formatPrice(service))}</span>
                  ${service.description ? `<p>${escapeHtml(service.description)}</p>` : ""}
                </li>
      `
    )
    .join("");
}

function renderWarnings(warnings: string[]): string {
  if (warnings.length === 0) {
    return "";
  }

  return `
            <details class="split-disclosure-item fade-in" data-gsap-delay="0.18" data-gsap-duration="1.42">
              <summary class="split-disclosure-summary">
                <div class="split-disclosure-title">Ograniczenia źródeł publicznych</div>
                <span class="split-disclosure-icon" aria-hidden="true"></span>
              </summary>
              <div class="split-disclosure-body">
                <div class="split-disclosure-body-inner">
                  <ul class="grid gap-[10px] text-[14px] leading-[1.75] text-body">
                    ${warnings.map((warning) => `<li>${escapeHtml(warning)}</li>`).join("")}
                  </ul>
                </div>
              </div>
            </details>
  `;
}

function renderFaqSection(card: MovaCard): string {
  const items = buildFaqItems(card).slice(0, 6);

  return `
    <section id="faq" class="pb-[156px]" data-faq-block>
      <div class="container">
        <div class="grid gap-[34px] lg:grid-cols-[minmax(0,0.84fr)_minmax(280px,0.72fr)] lg:gap-[84px]">
          <div class="max-w-[680px]">
            <span class="fade-in mb-[14px] block text-[11px] font-semibold tracking-[0.08em] text-body"
              data-gsap-delay="0.04">
              FAQ
            </span>
            <h2 class="mb-[18px] font-body text-[clamp(34px,5vw,60px)] font-semibold leading-[0.98] tracking-[-0.05em] text-heading"
              data-reveal="lines"
              data-reveal-start="top 88%"
              data-reveal-duration="1.28">
              Short answers to the booking questions people actually need before they click.
            </h2>
            <p class="fade-in max-w-[520px] text-[15px] leading-[1.85] text-body"
              data-gsap-delay="0.1"
              data-gsap-duration="1.44">
              The section stays factual, local, and brief. It exists to remove hesitation, not to add extra copy.
            </p>
          </div>
        </div>

        <div class="mt-[62px] grid gap-[16px]">
          ${items
            .map(
              (item, index) => `
            <details class="split-disclosure-item fade-in" data-faq-item data-gsap-delay="${(0.06 + index * 0.06).toFixed(2)}" data-gsap-duration="${(1.36 + index * 0.04).toFixed(2)}">
              <summary class="split-disclosure-summary">
                <div class="split-disclosure-title">${escapeHtml(item.question)}</div>
                <span class="split-disclosure-icon" aria-hidden="true"></span>
              </summary>
              <div class="split-disclosure-body">
                <div class="split-disclosure-body-inner">
                  <p data-faq-answer class="text-[14px] leading-[1.8] text-body">${escapeHtml(item.answer)}</p>
                </div>
              </div>
            </details>
          `
            )
            .join("")}
        </div>
      </div>
    </section>
  `;
}

export function renderBusinessFirstNavbar(card: MovaCard, theme: BrandTheme): string {
  const locality = getLocalityCopy(card, theme);
  const bookingUrl = getBookingUrl(card);

  return `<!-- Business-first responsive navbar -->
<nav class="site-nav" aria-label="Primary">
  <div class="site-nav-shell">
    <a class="site-nav-brand" href="#top" aria-label="${escapeHtml(card.business.name)} home">
      <span class="site-nav-logo site-nav-logo-mark">${escapeHtml(theme.brandMark ?? "CUT / DIE")}</span>
      <span class="site-nav-brand-text">
        <span>${escapeHtml(card.business.name)}</span>
        <span>${escapeHtml(locality)}</span>
      </span>
    </a>

    <div class="site-nav-desktop">
      <div class="site-nav-links" role="list">
        <a class="nav-link" href="#services">Services</a>
        <a class="nav-link" href="#barbers">Barbers</a>
        <a class="nav-link" href="#gallery">Gallery</a>
        <a class="nav-link" href="#visit">Visit</a>
        <a class="nav-link" href="#ai-data">AI Data</a>
      </div>
    </div>

    <div class="site-nav-actions">
      <a class="site-nav-phone" href="${escapeHtml(card.links?.instagram ?? card.links?.facebook ?? bookingUrl)}" target="_blank" rel="noreferrer">
        ${escapeHtml(locality)}
      </a>
      <a class="btn btn-primary btn-sm site-nav-cta" href="${escapeHtml(bookingUrl)}" target="_blank" rel="noreferrer" data-magnetic>
        Booksy
      </a>
    </div>

    <button
      id="mobile-menu-btn"
      class="site-nav-toggle"
      type="button"
      aria-expanded="false"
      aria-controls="mobile-menu"
      aria-label="Open navigation"
    >
      <span class="site-nav-toggle-text">Menu</span>
      <span class="site-nav-toggle-icon" aria-hidden="true">
        <span class="site-nav-toggle-line"></span>
        <span class="site-nav-toggle-line"></span>
      </span>
    </button>
  </div>

  <div id="mobile-menu" class="mobile-nav-panel">
    <div class="mobile-nav-panel-inner">
      <div class="mobile-nav-head">
        <p class="mobile-nav-eyebrow">Navigate</p>
        <p class="mobile-nav-note">${escapeHtml(locality)}. Book through the live public flow.</p>
      </div>

      <div class="mobile-nav-links">
        <a class="nav-link mobile-nav-link" href="#services">
          <span>Services</span>
          <span class="mobile-nav-link-mark">01</span>
        </a>
        <a class="nav-link mobile-nav-link" href="#barbers">
          <span>Barbers</span>
          <span class="mobile-nav-link-mark">02</span>
        </a>
        <a class="nav-link mobile-nav-link" href="#gallery">
          <span>Gallery</span>
          <span class="mobile-nav-link-mark">03</span>
        </a>
        <a class="nav-link mobile-nav-link" href="#visit">
          <span>Visit</span>
          <span class="mobile-nav-link-mark">04</span>
        </a>
        <a class="nav-link mobile-nav-link" href="#ai-data">
          <span>AI Data</span>
          <span class="mobile-nav-link-mark">05</span>
        </a>
      </div>

      <div class="mobile-nav-actions">
        <a class="btn btn-primary" href="${escapeHtml(bookingUrl)}" target="_blank" rel="noreferrer" data-magnetic>
          Book on Booksy
        </a>
        <a class="btn btn-outline" href="#visit">
          Visit the shop
        </a>
      </div>

      <div class="mobile-nav-foot">
        <span>${escapeHtml(getLocationLine(card))}</span>
        <a href="${escapeHtml(card.links?.instagram ?? bookingUrl)}" target="_blank" rel="noreferrer">Instagram</a>
      </div>
    </div>
  </div>
</nav>
`;
}

export function renderBusinessFirstFooter(card: MovaCard, theme: BrandTheme): string {
  const bookingUrl = getBookingUrl(card);
  const locationLine = getLocationLine(card);

  return `<footer class="bg-[#0d0d0d] text-white">
  <div class="mx-auto w-[calc(100%-32px)] max-w-[1380px] py-[28px] md:py-[36px]">
    <div class="grid gap-[34px] border-b border-[rgba(255,255,255,0.14)] pb-[28px] lg:grid-cols-[minmax(0,1.2fr)_minmax(220px,0.7fr)_minmax(220px,0.7fr)] lg:gap-[56px] lg:pb-[38px]">
      <div class="max-w-[430px]">
        <a href="#top" class="inline-flex items-center gap-[14px]" aria-label="${escapeHtml(card.business.name)} home">
          <span class="inline-flex h-[70px] w-[70px] items-center justify-center border border-[rgba(255,255,255,0.14)] bg-white footer-brand-mark">
            ${escapeHtml(theme.brandMark ?? "CUT / DIE")}
          </span>
          <span class="grid gap-[4px]">
            <span class="text-[18px] font-semibold leading-none tracking-normal text-white">
              ${escapeHtml(card.business.name)}
            </span>
            <span class="text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgba(255,255,255,0.52)]">
              ${escapeHtml(theme.localityLabel ?? card.business.location.city)}
            </span>
          </span>
        </a>

        <p class="mt-[20px] mb-0 max-w-[390px] text-[14px] leading-[1.85] text-[rgba(255,255,255,0.68)]">
          Strona stawia biznes na pierwszym planie: realne usługi, publiczną ścieżkę rezerwacji i dane wygodne zarówno dla ludzi, jak i systemów AI.
        </p>

        <div class="mt-[20px] flex flex-wrap gap-[10px]">
          <a class="inline-flex min-h-[40px] items-center justify-center border border-[rgba(255,255,255,0.18)] px-[14px] text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition-colors duration-300 hover:border-white hover:bg-white hover:text-heading" href="${escapeHtml(bookingUrl)}" target="_blank" rel="noreferrer">
            Booksy
          </a>
          <a class="inline-flex min-h-[40px] items-center justify-center border border-[rgba(255,255,255,0.18)] px-[14px] text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition-colors duration-300 hover:border-white hover:bg-white hover:text-heading" href="#ai-data">
            AI Data
          </a>
        </div>
      </div>

      <div>
        <p class="mb-[14px] text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgba(255,255,255,0.48)]">
          Explore
        </p>
        <nav aria-label="Footer explore">
          <ul class="grid gap-[10px] text-[13px] leading-[1.5]">
            <li><a href="#services" class="text-[rgba(255,255,255,0.76)] transition-colors duration-300 hover:text-white">Services</a></li>
            <li><a href="#barbers" class="text-[rgba(255,255,255,0.76)] transition-colors duration-300 hover:text-white">Barbers</a></li>
            <li><a href="#gallery" class="text-[rgba(255,255,255,0.76)] transition-colors duration-300 hover:text-white">Gallery</a></li>
            <li><a href="#visit" class="text-[rgba(255,255,255,0.76)] transition-colors duration-300 hover:text-white">Visit</a></li>
            <li><a href="${escapeHtml(bookingUrl)}" target="_blank" rel="noreferrer" class="text-[rgba(255,255,255,0.76)] transition-colors duration-300 hover:text-white">Booksy</a></li>
          </ul>
        </nav>
      </div>

      <div>
        <p class="mb-[14px] text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgba(255,255,255,0.48)]">
          Reach Out
        </p>
        <div class="grid gap-[12px]">
          <div>
            <p class="mb-[4px] text-[11px] font-semibold uppercase tracking-[0.16em] text-[rgba(255,255,255,0.42)]">
              Location
            </p>
            <p class="mb-0 max-w-[260px] text-[13px] leading-[1.75] text-[rgba(255,255,255,0.76)]">
              ${escapeHtml(locationLine)}
            </p>
          </div>

          <div>
            <p class="mb-[4px] text-[11px] font-semibold uppercase tracking-[0.16em] text-[rgba(255,255,255,0.42)]">
              Public links
            </p>
            <a class="block text-[13px] leading-[1.75] text-[rgba(255,255,255,0.76)] transition-colors duration-300 hover:text-white" href="${escapeHtml(card.links?.booksy ?? bookingUrl)}" target="_blank" rel="noreferrer">
              Booksy
            </a>
            ${
              card.links?.instagram
                ? `<a class="block text-[13px] leading-[1.75] text-[rgba(255,255,255,0.76)] transition-colors duration-300 hover:text-white" href="${escapeHtml(card.links.instagram)}" target="_blank" rel="noreferrer">
              Instagram
            </a>`
                : ""
            }
            ${
              card.links?.facebook
                ? `<a class="block text-[13px] leading-[1.75] text-[rgba(255,255,255,0.76)] transition-colors duration-300 hover:text-white" href="${escapeHtml(card.links.facebook)}" target="_blank" rel="noreferrer">
              Facebook
            </a>`
                : ""
            }
          </div>

          <div class="flex items-center gap-[12px] pt-[4px]">
            ${
              card.links?.googleMaps
                ? `<a href="${escapeHtml(card.links.googleMaps)}" target="_blank" rel="noopener noreferrer" class="text-[12px] font-semibold uppercase tracking-[0.16em] text-[rgba(255,255,255,0.68)] transition-colors duration-300 hover:text-white">
              Google Maps
            </a>`
                : ""
            }
            <a href="#ai-data" class="text-[12px] font-semibold uppercase tracking-[0.16em] text-[rgba(255,255,255,0.68)] transition-colors duration-300 hover:text-white">
              AI Data
            </a>
          </div>
        </div>
      </div>
    </div>

    <div class="flex flex-col gap-[12px] pt-[18px] md:flex-row md:items-center md:justify-between">
      <p class="mb-0 text-[11px] leading-[1.7] text-[rgba(255,255,255,0.46)]">
        &copy; 2026 ${escapeHtml(card.business.name)}.
      </p>

      <nav aria-label="Footer machine files">
        <ul class="flex flex-wrap items-center gap-x-[16px] gap-y-[6px]">
          <li><a href="/mova-card.json" class="text-[11px] leading-[1.7] text-[rgba(255,255,255,0.46)] transition-colors duration-300 hover:text-white">Business profile JSON</a></li>
          <li><a href="/jsonld.json" class="text-[11px] leading-[1.7] text-[rgba(255,255,255,0.46)] transition-colors duration-300 hover:text-white">JSON-LD</a></li>
          <li><a href="/openapi.yaml" class="text-[11px] leading-[1.7] text-[rgba(255,255,255,0.46)] transition-colors duration-300 hover:text-white">OpenAPI</a></li>
        </ul>
      </nav>
    </div>
  </div>
</footer>
`;
}

export function renderBusinessFirstOverrides(theme: BrandTheme): string {
  const accentText = theme.accentText ?? "#0f7b84";
  const accentStrong = theme.accentStrong ?? "#09545c";
  const accentTint = theme.accentTint ?? "#ffe14a";
  const warmSurface = theme.warmSurface ?? "#f4fbfb";
  const ivorySurface = theme.ivorySurface ?? "#e9f7f7";
  const footerBackground = theme.footerBackground ?? "#111317";
  const footerText = theme.footerText ?? "#f5f7f8";

  return `:root {
  --bg-warm: ${warmSurface};
  --bg-ivory: ${ivorySurface};
  --bg-surface: #e3f3f4;
  --gold-text: ${accentText};
  --gold-accent: ${accentTint};
  --gold-tint: ${accentTint};
  --gold: ${accentText};
  --gold-dark: ${accentStrong};
}

body {
  background:
    radial-gradient(circle at top right, rgba(255, 242, 163, 0.18), transparent 22%),
    linear-gradient(180deg, #ffffff 0%, #f7fbfb 100%);
}

.fade-in,
.scale-in,
.slide-up,
.slide-left,
.slide-right,
[data-reveal] .text-reveal-word,
[data-reveal] .text-reveal-line-inner {
  opacity: 1 !important;
  transform: none !important;
  filter: none !important;
}

.mobile-nav-panel.is-open {
  display: block;
  opacity: 1;
  pointer-events: auto;
  visibility: visible;
}

.mobile-nav-panel.is-open .mobile-nav-panel-inner {
  transform: translateY(0) scale(1);
}

.site-nav {
  pointer-events: none;
}

.site-nav-shell,
.site-nav-shell a,
.site-nav-shell button {
  pointer-events: auto;
}

.mobile-nav-panel {
  display: none;
}

.site-nav-logo-mark,
.footer-brand-mark {
  font-family: var(--font-display);
  font-size: 18px;
  line-height: 1;
  letter-spacing: 0.08em;
  color: var(--text-heading);
}

.ai-data-grid {
  display: grid;
  gap: 22px;
}

@media (min-width: 960px) {
  .ai-data-grid {
    grid-template-columns: minmax(0, 0.72fr) minmax(320px, 0.42fr);
    gap: 44px;
  }
}

.ai-card {
  border: 1px solid rgba(13, 13, 13, 0.16);
  padding: 22px;
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(10px);
}

.ai-card h3 {
  margin-bottom: 12px;
}

.ai-card dl {
  display: grid;
  gap: 12px;
}

.ai-card dt {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--gold-text);
}

.ai-card dd {
  margin: 4px 0 0 0;
  color: var(--text-body);
  line-height: 1.8;
}

.ai-service-list {
  display: grid;
  gap: 14px;
}

.ai-service-list li {
  border-top: 1px solid rgba(13, 13, 13, 0.12);
  padding-top: 14px;
}

.ai-service-list li:first-child {
  border-top: none;
  padding-top: 0;
}

.ai-service-list strong,
.ai-service-list span {
  display: block;
}

.ai-service-list span {
  margin-top: 4px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--gold-text);
}

.ai-service-list p {
  margin-top: 8px;
  margin-bottom: 0;
  max-width: none;
}

.machine-json {
  display: none;
}

.ai-link-list {
  display: grid;
  gap: 10px;
}

.ai-link-list a {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 46px;
  border: 1px solid rgba(13, 13, 13, 0.12);
  padding: 0 16px;
  color: var(--text-heading);
}

.ai-link-list a:hover {
  color: var(--gold-text);
  border-color: rgba(15, 123, 132, 0.28);
}

.hero-mobile-stack {
  display: grid;
  gap: 16px;
}

.hero-quick-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.hero-quick-action {
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(13, 13, 13, 0.14);
  background: rgba(255, 255, 255, 0.72);
  padding: 0 16px;
  color: var(--text-heading);
  font-size: 13px;
  font-weight: 600;
}

.hero-quick-action:hover {
  border-color: rgba(15, 123, 132, 0.28);
  color: var(--gold-text);
}

.service-feature-grid {
  display: grid;
  gap: 0;
  margin-top: 26px;
  border-top: 1px solid rgba(13, 13, 13, 0.14);
}

.service-feature-card {
  border-left: 1px solid rgba(13, 13, 13, 0.14);
  border-right: 1px solid rgba(13, 13, 13, 0.14);
  border-bottom: 1px solid rgba(13, 13, 13, 0.14);
  background: rgba(255, 255, 255, 0.46);
}

.service-feature-media {
  position: relative;
  min-height: 320px;
  overflow: hidden;
  background: linear-gradient(180deg, #e8f8f8 0%, #d9eeee 100%);
}

.service-feature-body {
  padding: 22px 0 26px;
}

.service-feature-title {
  margin: 0;
  font-family: var(--font-body);
  font-size: clamp(28px, 3.6vw, 44px);
  font-weight: 600;
  line-height: 1.02;
  letter-spacing: -0.04em;
  color: var(--text-heading);
}

.service-feature-copy {
  max-width: 92%;
  margin: 14px 0 0;
  font-size: 15px;
  line-height: 1.8;
  color: var(--text-body);
}

.review-lane-summary {
  display: inline-flex;
  align-items: baseline;
  gap: 14px;
  margin-top: 26px;
  padding: 12px 16px;
  border: 1px solid rgba(13, 13, 13, 0.14);
  background: rgba(255, 255, 255, 0.58);
}

.review-lane-summary strong {
  font-family: var(--font-body);
  font-size: 22px;
  font-weight: 700;
  color: var(--text-heading);
}

.review-lane-summary span {
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-body);
}

.review-lane-track {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(280px, 320px);
  gap: 16px;
  margin-top: 18px;
  overflow-x: auto;
  padding-bottom: 8px;
  scroll-snap-type: x proximity;
}

.review-lane-card {
  scroll-snap-align: start;
  min-height: 250px;
  border: 1px solid rgba(13, 13, 13, 0.14);
  background: rgba(255, 255, 255, 0.68);
  padding: 18px;
}

.review-lane-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.review-lane-author {
  margin: 0;
  font-family: var(--font-body);
  font-size: 20px;
  font-weight: 600;
  line-height: 1.08;
  color: var(--text-heading);
}

.review-lane-meta,
.review-lane-source,
.review-lane-foot {
  font-size: 12px;
  line-height: 1.6;
  color: rgba(13, 13, 13, 0.58);
}

.review-lane-source {
  white-space: nowrap;
}

.review-lane-stars {
  margin-top: 16px;
  color: var(--gold-text);
  font-size: 18px;
  letter-spacing: 0.12em;
}

.review-lane-text {
  margin: 14px 0 0;
  max-width: none;
  font-size: 15px;
  line-height: 1.8;
  color: var(--text-body);
}

.review-lane-foot {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 18px;
  padding-top: 12px;
  border-top: 1px solid rgba(13, 13, 13, 0.12);
}

@media (min-width: 960px) {
  .service-feature-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .service-feature-card {
    border-bottom: none;
    padding: 20px 22px 30px;
  }

  .service-feature-card + .service-feature-card {
    border-left: none;
  }

  .service-feature-media {
    min-height: 350px;
  }

  .service-feature-body {
    padding: 18px 0 0;
  }
}

.sticky-mobile-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 60;
  padding: 10px 12px calc(10px + env(safe-area-inset-bottom, 0px));
  pointer-events: none;
}

.sticky-mobile-bar-inner {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  width: min(calc(100% - 8px), 620px);
  margin: 0 auto;
  padding: 10px;
  border: 1px solid rgba(13, 13, 13, 0.12);
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 18px 34px rgba(13, 13, 13, 0.16);
  backdrop-filter: blur(14px);
  pointer-events: auto;
}

.sticky-mobile-action {
  display: inline-flex;
  min-height: 48px;
  align-items: center;
  justify-content: center;
  padding: 0 12px;
  border: 1px solid rgba(13, 13, 13, 0.14);
  background: #ffffff;
  color: var(--text-heading);
  font-size: 13px;
  font-weight: 700;
  text-decoration: none;
}

.sticky-mobile-action-primary {
  background: var(--text-heading);
  color: var(--bg-primary);
  border-color: var(--text-heading);
}

@media (min-width: 1024px) {
  .sticky-mobile-bar {
    display: none;
  }
}

footer {
  background: ${footerBackground};
  color: ${footerText};
}`;
}

export function renderBusinessFirstIndex(input: BusinessFirstTemplateInput): string {
  const { baseUrl, brandTheme, byRole, galleryImages, jsonld, movaCard, warnings } = input;
  const bookingUrl = getBookingUrl(movaCard);
  const rating = getRating(movaCard);
  const locationLine = getLocationLine(movaCard);
  const heroImage = byRole.hero[0];
  const gallery = galleryImages.slice(0, 6);
  const heroTitle = `${movaCard.business.name} w ${getLocalityCopy(movaCard, brandTheme)}`;
  const heroDescription = "Precyzyjne cięcia, broda i dopracowany finisz w publicznym flow rezerwacji, które już działa. Bez nowego systemu zapisów. Bez wymyślonych integracji.";
  const phone = getPhone(movaCard);

  return `<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="${escapeHtml(heroTitle)}. Publiczne usługi, Booksy, lokalizacja i dane wygodne dla ludzi oraz systemów AI.">
  <meta name="robots" content="index,follow">
  <meta name="theme-color" content="${escapeHtml(brandTheme.accentText ?? "#0f7b84")}">
  <meta property="og:title" content="${escapeHtml(heroTitle)}">
  <meta property="og:description" content="${escapeHtml(heroDescription)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${escapeHtml(baseUrl)}">
  <meta property="og:image" content="${escapeHtml(new URL(getImagePath(heroImage), baseUrl).toString())}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${escapeHtml(new URL(getImagePath(heroImage), baseUrl).toString())}">
  <link rel="canonical" href="${escapeHtml(baseUrl)}">
  <link rel="alternate" type="application/json" href="/mova-card.json" title="Business profile JSON">
  <link rel="alternate" type="application/ld+json" href="/jsonld.json" title="JSON-LD">
  <link rel="service-desc" type="application/yaml" href="/openapi.yaml" title="OpenAPI">
  <link rel="alternate" type="application/json" href="/ai-discovery.json" title="AI Discovery Manifest">
  <link rel="manifest" href="/manifest.json">
  <title>${escapeHtml(heroTitle)}</title>

  <link rel="icon" href="assets/images/favicon/favicon.ico" sizes="any">
  <link rel="icon" type="image/png" sizes="32x32" href="assets/images/favicon/favicon-32x32.png">
  <link rel="icon" type="image/png" sizes="16x16" href="assets/images/favicon/favicon-16x16.png">
  <link rel="apple-touch-icon" sizes="180x180" href="assets/images/favicon/apple-touch-icon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Cormorant+Garamond:wght@300;400;500;600&family=Outfit:wght@300;400;500;600;700&display=swap">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Cormorant+Garamond:wght@300;400;500;600&family=Outfit:wght@300;400;500;600;700&display=swap" media="print" onload="this.media='all'">
  <noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Cormorant+Garamond:wght@300;400;500;600&family=Outfit:wght@300;400;500;600;700&display=swap"></noscript>
  <link rel="stylesheet" href="assets/css/output.css">
  <link rel="stylesheet" href="assets/css/mova-overrides.css">
  <script type="application/ld+json">${jsonld}</script>
</head>
<body class="font-body text-body bg-primary" id="top">

  <div data-component-src="components/loader.html"></div>
  <div data-component-src="components/navbar.html"></div>
  ${renderStickyMobileActionBar(movaCard)}

  <main>
    <section class="pt-[148px] pb-[88px]" data-mobile-hero>
      <div class="container">
        <div class="grid gap-[28px] md:grid-cols-[minmax(0,1.1fr)_minmax(280px,0.9fr)] md:items-start md:gap-[48px]">
          <div class="slide-right max-w-[520px] hero-mobile-stack">
            <span class="fade-in mb-[2px] inline-flex items-center rounded-full border border-[rgba(15,123,132,0.18)] px-[14px] py-[7px] text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-text"
              data-mobile-hero-locality
              data-gsap-delay="0.06">
              ${escapeHtml(getHeroBadge(movaCard, brandTheme))}
            </span>
            <h1 class="mb-[0] max-w-[520px] font-body text-[clamp(40px,6vw,68px)] font-semibold leading-[0.95] tracking-[-0.04em] text-heading"
              data-mobile-hero-title
              data-reveal="lines"
              data-reveal-start="top 88%"
              data-reveal-duration="1.28">
              ${escapeHtml(heroTitle)}.
            </h1>
          </div>

          <div class="slide-left max-w-[360px] pt-[6px]">
            <p class="fade-in mb-[22px] max-w-[360px] text-[15px] leading-[1.75] text-body"
              data-mobile-hero-copy
              data-gsap-delay="0.12">
              ${escapeHtml(heroDescription)}
            </p>
            <div class="fade-in flex flex-wrap gap-3" data-mobile-hero-primary-actions data-gsap-delay="0.18">
              <a class="btn btn-primary btn-sm" href="${escapeHtml(bookingUrl)}" target="_blank" rel="noreferrer" data-magnetic data-mobile-hero-action="booksy">
                Book on Booksy
              </a>
              <a class="btn btn-outline btn-sm" href="#services" data-magnetic data-mobile-hero-action="services-primary">
                See Services
              </a>
            </div>
            <div class="fade-in mt-[14px]" data-gsap-delay="0.22">
              ${renderHeroQuickActions(movaCard)}
            </div>
          </div>
        </div>

        <div class="scale-in mt-[34px] overflow-hidden rounded-[28px] border border-[rgba(15,123,132,0.12)] bg-[linear-gradient(180deg,#e6f8f9_0%,#d9f1f2_100%)] shadow-[0_22px_60px_rgba(13,13,13,0.08)]"
          data-gsap-delay="0.08">
          <div class="relative flex min-h-[360px] items-center justify-center px-[24px] py-[32px] md:min-h-[440px]">
            <img
              src="${escapeHtml(getImagePath(heroImage))}"
              alt="${escapeHtml(movaCard.business.name)} hero image"
              loading="eager"
              fetchpriority="high"
              decoding="async"
              class="absolute inset-0 h-full w-full object-cover"
            >
            <div class="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0.02))]"></div>
          </div>
        </div>
      </div>
    </section>

    <section id="services" class="pb-[112px]">
      <div class="container">
        <div class="grid gap-[24px] md:grid-cols-[minmax(0,1fr)_minmax(280px,0.92fr)] md:gap-[44px]">
          <div class="slide-right max-w-[560px]">
            <span class="fade-in mb-[12px] block text-[11px] font-semibold tracking-[0.08em] text-body"
              data-gsap-delay="0.04">
              Services
            </span>
            <h2 class="mb-0 font-body text-[clamp(32px,4.5vw,52px)] font-semibold leading-[1.02] tracking-[-0.04em] text-heading"
              data-reveal="lines"
              data-reveal-start="top 86%">
              Publiczne usługi i ceny, bez przepisywania z ręki.
            </h2>
          </div>

          <div class="slide-left max-w-[360px] pt-[4px] md:justify-self-end">
            <p class="fade-in max-w-[360px] text-[15px] leading-[1.75] text-body"
              data-gsap-delay="0.1">
              Najpierw widzisz cały aktywny katalog usług z czasu trwania i ceną. To jest właściwa powierzchnia sprzedażowa, nie dekoracyjny teaser.
            </p>
          </div>
        </div>

        <div class="fade-in mt-[26px] border-t border-[rgba(13,13,13,0.18)]" data-gsap-delay="0.14"></div>

        ${renderServicesSection(movaCard, byRole)}
      </div>
    </section>

    <section class="pb-[124px]">
      <div class="container">
        <div class="grid gap-[24px] md:grid-cols-[minmax(0,1fr)_minmax(320px,0.92fr)] md:gap-[48px]">
          <div class="slide-right max-w-[560px]">
            <span class="fade-in mb-[12px] block text-[11px] font-semibold tracking-[0.08em] text-body"
              data-gsap-delay="0.04">
              Reviews
            </span>
            <h2 class="mb-0 font-body text-[clamp(32px,4.8vw,54px)] font-semibold leading-[1.02] tracking-[-0.04em] text-heading"
              data-reveal="lines"
              data-reveal-start="top 86%">
              realna reputacja
            </h2>
          </div>

          <div class="slide-left max-w-[380px] pt-[4px] md:justify-self-end">
            <p class="fade-in max-w-[380px] text-[15px] leading-[1.75] text-body"
              data-gsap-delay="0.1">
              Publiczne opinie klientów pokazują jakość pracy lepiej niż dekoracyjne claimy. Przewijaj w bok i zobacz realne komentarze z Booksy.
            </p>
          </div>
        </div>

        ${renderReviewLane(movaCard)}
      </div>
    </section>

    <section id="barbers" class="pb-[156px]">
      <div class="container">
        <div class="grid gap-[28px] lg:grid-cols-[minmax(0,1.04fr)_minmax(320px,0.96fr)] lg:gap-[68px]">
          <div class="max-w-[660px]">
            <span class="fade-in mb-[14px] block text-[11px] font-semibold tracking-[0.08em] text-body"
              data-gsap-delay="0.04">
              Meet the Barbers
            </span>
            <h2 class="mb-0 font-body text-[clamp(34px,5vw,60px)] font-semibold leading-[0.98] tracking-[-0.05em] text-heading"
              data-reveal="lines"
              data-reveal-start="top 88%"
              data-reveal-duration="1.3">
              Zespół widoczny tam, gdzie faktycznie odbywa się rezerwacja.
            </h2>
          </div>

          <div class="max-w-[390px] pt-[6px] lg:justify-self-end">
            <p class="fade-in text-[15px] leading-[1.85] text-body"
              data-gsap-delay="0.1"
              data-gsap-duration="1.46">
              Strona nie dopisuje biografii ani specjalizacji, których nie da się publicznie potwierdzić. Pokazuje osoby obecne w żywym harmonogramie i prowadzi do rzeczywistego wyboru specjalisty na Booksy.
            </p>
          </div>
        </div>

        <div class="mt-[82px] grid gap-[30px] lg:grid-cols-[minmax(260px,0.78fr)_minmax(0,1.22fr)] lg:gap-[76px]">
          <aside class="fade-in border border-[rgba(13,13,13,0.16)] px-[24px] py-[28px] md:px-[34px] md:py-[38px] lg:sticky lg:top-[138px]" data-team-block
            data-gsap-duration="1.56">
            <p class="mb-[30px] text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-text">
              Public surface
            </p>
            <div class="font-body text-[clamp(34px,4.4vw,58px)] font-semibold leading-[0.98] tracking-[-0.05em] text-heading">
              <span class="block">Real names.</span>
              <span class="block">Live booking.</span>
              <span class="block">No invented bios.</span>
            </div>
            <p class="mt-[58px] max-w-[260px] text-[14px] leading-[1.85] text-body">
              Jeśli źródło publiczne pokazuje tylko imiona i możliwość wyboru specjalisty, właśnie tyle trafia na stronę. Nic ponad to.
            </p>
          </aside>

          <div class="grid gap-[24px]">
            ${renderBarberCards(movaCard, byRole)}
          </div>
        </div>
      </div>
    </section>

    <section id="gallery" class="pb-[180px]" data-gallery-block>
      <div class="container">
        <div class="max-w-[780px]">
          <span class="fade-in mb-[16px] block text-[11px] font-semibold tracking-[0.08em] text-body"
            data-gsap-delay="0.04">
            Gallery
          </span>
          <h2 class="mb-0 font-body text-[clamp(38px,5.4vw,72px)] font-semibold leading-[0.96] tracking-[-0.055em] text-heading"
            data-reveal="lines"
            data-reveal-start="top 88%"
            data-reveal-duration="1.34">
            Kadr z wnętrza, procesu i detalu, bez stocków i bez zgadywania znaczenia zdjęć.
          </h2>
        </div>

        <div class="mt-[34px] grid gap-[34px] lg:grid-cols-[minmax(0,0.74fr)_minmax(320px,0.76fr)] lg:gap-[92px]">
          <div class="max-w-[460px]">
            <p class="fade-in text-[15px] leading-[1.95] text-body"
              data-gsap-delay="0.1"
              data-gsap-duration="1.48">
              Ta warstwa nie opowiada historii za salon. Pokazuje to, co już istnieje: przestrzeń, materiał, rytm pracy i wizualny charakter Cut or Die.
            </p>
          </div>

          <div class="fade-in lg:pt-[10px]" data-gsap-delay="0.16" data-gsap-duration="1.56">
            <a
              href="${escapeHtml(bookingUrl)}"
              target="_blank"
              rel="noreferrer"
              class="inline-flex min-h-[46px] items-center justify-center border border-[rgba(13,13,13,0.18)] px-[22px] text-[13px] font-medium uppercase tracking-[0.12em] text-heading transition-colors duration-300 hover:bg-heading hover:text-primary"
            >
              Book on Booksy
            </a>
          </div>
        </div>

        <div class="mt-[104px] grid gap-[22px]">
          ${gallery[0] ? renderGallery(gallery[0], 0, true) : ""}
          <div class="grid gap-[22px] lg:grid-cols-[minmax(0,0.94fr)_minmax(280px,0.72fr)]">
            ${gallery[1] ? renderGallery(gallery[1], 1, false) : ""}
            <article class="fade-in flex min-h-[320px] flex-col justify-between border border-[rgba(13,13,13,0.16)] px-[22px] py-[24px] md:min-h-[420px] md:px-[28px] md:py-[30px]"
              data-gsap-delay="0.26"
              data-gsap-duration="1.82">
              <div>
                <p class="mb-[18px] text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-text">
                  What Matters
                </p>
                <p class="max-w-[300px] font-body text-[clamp(30px,4vw,48px)] font-semibold leading-[0.98] tracking-[-0.05em] text-heading">
                  Publiczny obraz miejsca powinien wspierać booking, a nie go opóźniać.
                </p>
              </div>

              <div class="border-t border-[rgba(13,13,13,0.14)] pt-[16px]">
                <p class="max-w-[280px] text-[14px] leading-[1.9] text-body">
                  Dlatego donor-template zostaje wizualnie spójny, a warstwa treści przejmuje realne materiały referencyjne i semantykę konkretnego salonu.
                </p>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>

    <section class="pb-[188px]">
      <div class="container">
        <div class="grid gap-[44px] lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-[94px]">
          <div class="max-w-[260px]">
            <span class="fade-in mb-[12px] block text-[11px] font-semibold tracking-[0.08em] text-body"
              data-gsap-delay="0.04">
              Public Signals
            </span>
            <h2 class="mb-[18px] font-body text-[clamp(36px,4.8vw,58px)] font-semibold leading-[0.98] tracking-[-0.05em] text-heading"
              data-reveal="lines"
              data-reveal-start="top 88%"
              data-reveal-duration="1.28">
              Sygnały zaufania z realnej, publicznej powierzchni salonu.
            </h2>
            <p class="fade-in text-[14px] leading-[1.9] text-body"
              data-gsap-delay="0.1"
              data-gsap-duration="1.44">
              Gdy źródła pokazują tylko rating, udogodnienia i działający booking link, właśnie to wzmacnia stronę. Bez generowania fikcyjnych testimoniali.
            </p>
            <div class="fade-in mt-[26px]" data-gsap-delay="0.16" data-gsap-duration="1.5">
              <a
                href="#ai-data"
                class="inline-flex min-h-[46px] items-center justify-center border border-[rgba(13,13,13,0.18)] px-[22px] text-[13px] font-medium text-heading transition-colors duration-300 hover:bg-heading hover:text-primary"
              >
                Open AI Data
              </a>
            </div>
          </div>

          <div class="pt-[2px]">
            <div data-trust-block>
            ${renderTrustDetails(movaCard)}
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="visit" class="pb-[196px]" data-location-booking-block>
      <div class="container">
        <div class="mx-auto max-w-[760px] text-center">
          <span class="fade-in mb-[14px] block text-[11px] font-semibold tracking-[0.08em] text-body"
            data-gsap-delay="0.04">
            Booking
          </span>
          <h2 class="mx-auto mb-[18px] max-w-[620px] font-body text-[clamp(38px,5vw,64px)] font-semibold leading-[0.96] tracking-[-0.055em] text-heading"
            data-reveal="lines"
            data-reveal-start="top 88%"
            data-reveal-duration="1.32">
            Rezerwacja zostaje tam, gdzie już działa. Strona ma tylko skrócić drogę do kliknięcia.
          </h2>
          <p class="fade-in mx-auto max-w-[560px] text-[15px] leading-[1.9] text-body"
            data-gsap-delay="0.1"
            data-gsap-duration="1.46">
            Open Booksy to choose a time slot, then use Maps for arrival. The page keeps the route short and does not invent extra contact layers.
          </p>

          <div class="fade-in mx-auto mt-[22px] grid max-w-[620px] gap-[10px] text-left sm:grid-cols-2"
            data-gsap-delay="0.14"
            data-gsap-duration="1.5">
            <div class="border border-[rgba(13,13,13,0.14)] px-[16px] py-[14px]" data-location-booking-field="address">
              <span class="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[rgba(13,13,13,0.5)]">Address</span>
              <strong class="mt-[6px] block text-[14px] font-medium text-heading">${escapeHtml(movaCard.business.location.address ?? "")}</strong>
            </div>
            <div class="border border-[rgba(13,13,13,0.14)] px-[16px] py-[14px]" data-location-booking-field="locality">
              <span class="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[rgba(13,13,13,0.5)]">Area</span>
              <strong class="mt-[6px] block text-[14px] font-medium text-heading">${escapeHtml(movaCard.business.location.city ?? "")}</strong>
            </div>
          </div>

          <div
            class="fade-in mx-auto mt-[30px] flex max-w-[560px] flex-col items-center justify-center gap-[10px] sm:flex-row sm:items-stretch"
            data-gsap-delay="0.16"
            data-gsap-duration="1.54"
          >
            <a
              href="${escapeHtml(bookingUrl)}"
              target="_blank"
              rel="noreferrer"
              class="inline-flex min-h-[48px] w-full items-center justify-center bg-heading px-[20px] text-[13px] font-medium text-primary transition-colors duration-300 hover:bg-[rgba(13,13,13,0.86)] sm:w-auto"
            >
              Go to Booksy
            </a>
            ${
              movaCard.links?.googleMaps
                ? `<a
              href="${escapeHtml(movaCard.links.googleMaps)}"
              target="_blank"
              rel="noreferrer"
              data-location-booking-action="maps"
              class="inline-flex min-h-[48px] w-full items-center justify-center border border-[rgba(13,13,13,0.22)] px-[20px] text-[13px] font-medium text-heading transition-colors duration-300 hover:bg-heading hover:text-primary sm:w-auto"
            >
              Open Maps
            </a>`
                : ""
            }
          </div>

          <p class="fade-in mx-auto mt-[10px] max-w-[470px] text-[11px] leading-[1.7] text-[rgba(13,13,13,0.48)]"
            data-gsap-delay="0.22"
            data-gsap-duration="1.58"
            data-location-booking-instructions>
            Book on Booksy, then navigate with Google Maps. If some contact channel is not publicly confirmed, the page does not invent it.
          </p>
        </div>

        <div class="fade-in mt-[82px] overflow-hidden bg-[linear-gradient(180deg,#e8f8f8_0%,#d9eeee_100%)]"
          data-gsap-delay="0.12"
          data-gsap-duration="1.74">
          <div class="relative flex min-h-[380px] items-center justify-center px-[24px] py-[40px] md:min-h-[560px]">
            <img
              src="${escapeHtml(getImagePath(byRole.interior[0] ?? byRole.location[0] ?? heroImage))}"
              alt="${escapeHtml(movaCard.business.name)} location preview"
              loading="lazy"
              decoding="async"
              class="absolute inset-0 h-full w-full object-cover"
            >
            <div class="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.34),transparent_34%),linear-gradient(145deg,rgba(255,255,255,0.12),transparent_56%)]"></div>
          </div>
        </div>
      </div>
    </section>

    <section id="ai-data" class="pb-[156px]">
      <div class="container">
        <div class="max-w-[780px]">
          <span class="fade-in mb-[16px] block text-[11px] font-semibold tracking-[0.08em] text-body"
            data-gsap-delay="0.04">
            AI Data
          </span>
          <h2 class="mb-0 font-body text-[clamp(34px,5vw,60px)] font-semibold leading-[0.98] tracking-[-0.05em] text-heading"
            data-reveal="lines"
            data-reveal-start="top 88%"
            data-reveal-duration="1.28">
            Blok danych dla systemów AI, osadzony w business-first stronie.
          </h2>
        </div>

        <div class="ai-data-grid mt-[48px]">
          <article class="ai-card fade-in" data-gsap-delay="0.08" data-gsap-duration="1.38">
            <h3>Dane operacyjne</h3>
            <dl>
              <div>
                <dt>Business</dt>
                <dd>${escapeHtml(movaCard.business.name)}</dd>
              </div>
              <div>
                <dt>Category</dt>
                <dd>${escapeHtml(movaCard.business.category)}</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>${escapeHtml(locationLine)}</dd>
              </div>
              <div>
                <dt>Primary action</dt>
                <dd>DEEP_LINK → Booksy</dd>
              </div>
              ${
                rating
                  ? `<div>
                <dt>Public rating</dt>
                <dd>${escapeHtml(`${rating.value.toFixed(1)} / 5 • ${rating.reviewCount} reviews • ${rating.source}`)}</dd>
              </div>`
                  : ""
              }
            </dl>
          </article>

          <article class="ai-card fade-in" data-gsap-delay="0.14" data-gsap-duration="1.44">
            <h3>Machine files</h3>
            <div class="ai-link-list">
              <a href="/mova-card.json">Business profile JSON <span>→</span></a>
              <a href="/jsonld.json">Schema.org JSON-LD <span>→</span></a>
              <a href="/openapi.yaml">OpenAPI <span>→</span></a>
              <a href="/ai-discovery.json">AI discovery manifest <span>→</span></a>
            </div>
          </article>
        </div>

        <div class="ai-data-grid mt-[22px]">
          <article class="ai-card fade-in" data-gsap-delay="0.12" data-gsap-duration="1.46">
            <h3>Full service catalog</h3>
            <ol class="ai-service-list">
              ${renderAiServiceList(movaCard)}
            </ol>
          </article>

          <article class="ai-card fade-in" data-gsap-delay="0.18" data-gsap-duration="1.52">
            <h3>Embedded machine profile</h3>
            <p class="text-[14px] leading-[1.85] text-body">
              Ten blok pozostaje czytelny dla agentów i crawlerów bez narzucania użytkownikowi narracji o MOVA. Pełny profil biznesu jest osadzony poniżej jako JSON oraz udostępniony jako osobny plik.
            </p>
            ${renderWarnings(warnings)}
          </article>
        </div>
      </div>

      <script type="application/json" id="embedded-business-profile" class="machine-json">${toJsonScript(movaCard)}</script>
    </section>
    ${renderFaqSection(movaCard)}
  </main>

  <div data-component-src="components/footer.html"></div>

  <script src="assets/js/component-loader.js?v=20260501b" defer></script>
</body>
</html>
`;
}
