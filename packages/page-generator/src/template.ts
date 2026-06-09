import type { ActionMode, MovaCard } from "./types.js";
import type { ClassifiedImage, PhotoRole } from "./reference-assets.js";

export type PageRenderInput = {
  baseUrl: string;
  byRole: Record<PhotoRole, ClassifiedImage[]>;
  copiedImages: string[];
  galleryImages: ClassifiedImage[];
  jsonld: string;
  movaCard: MovaCard;
  openapiRelativeUrl: string;
  warnings: string[];
};

type PrimaryAction = {
  href: string;
  label: string;
};

type AiDiscoveryAction = {
  mode: ActionMode;
  name: string;
  type: string;
  url: string;
};

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatPrice(amount?: number, currency?: string): string {
  if (amount === undefined || !currency) {
    return "";
  }

  return `${amount.toFixed(0)} ${currency}`;
}

function formatDuration(minutes?: number): string {
  if (!minutes) {
    return "";
  }

  if (minutes % 60 === 0) {
    return `${minutes / 60} h`;
  }

  if (minutes > 60) {
    const hours = Math.floor(minutes / 60);
    const remainder = minutes % 60;
    return `${hours} h ${remainder} min`;
  }

  return `${minutes} min`;
}

function getPrimaryAction(card: MovaCard): PrimaryAction {
  const deepLinkAction = card.actions.find((action) => action.mode === "DEEP_LINK");
  if (deepLinkAction) {
    return {
      href: deepLinkAction.urlTemplate ?? card.links?.booksy ?? "#links",
      label: "Zarezerwuj przez Booksy"
    };
  }

  const adminAction = card.actions.find((action) => action.mode === "ADMIN_CONFIRM");
  if (adminAction) {
    return {
      href: "#contact",
      label: "Wyślij zapytanie"
    };
  }

  const directApiAction = card.actions.find((action) => action.mode === "DIRECT_API");
  if (directApiAction) {
    return {
      href: directApiAction.endpoint ?? "#links",
      label: "Zarezerwuj online"
    };
  }

  return {
    href: "#services",
    label: "Zobacz usługi"
  };
}

function getImagePath(image: ClassifiedImage | null | undefined): string | null {
  return image ? `assets/images/${encodeURIComponent(image.fileName)}` : null;
}

function getGalleryMarkup(galleryImages: ClassifiedImage[]): string {
  if (galleryImages.length === 0) {
    return `<p class="section-note">Galeria zostanie uzupełniona po dodaniu kolejnych zdjęć referencyjnych.</p>`;
  }

  return galleryImages
    .map(
      (image, index) => `
        <figure class="gallery-card">
          <img src="assets/images/${encodeURIComponent(image.fileName)}" alt="Zdjęcie referencyjne ${index + 1} dla Cut or Die Barbershop" loading="lazy">
        </figure>
      `
    )
    .join("");
}

function getLinksMarkup(card: MovaCard): string {
  const entries = Object.entries(card.links ?? {}).filter(([, value]) => Boolean(value));

  if (entries.length === 0) {
    return `<p class="section-note">Brak dodatkowych publicznych linków.</p>`;
  }

  return entries
    .map(([key, value]) => {
      const label = key === "booksy"
        ? "Booksy"
        : key === "googleMaps"
          ? "Google Maps"
          : key === "facebook"
            ? "Facebook"
            : key === "instagram"
              ? "Instagram"
              : key;

      return `
        <li>
          <a href="${escapeHtml(value)}" target="_blank" rel="noreferrer">${escapeHtml(label)}</a>
        </li>
      `;
    })
    .join("");
}

function getServicesMarkup(card: MovaCard): string {
  return card.services
    .map((service) => {
      const metaParts = [
        formatDuration(service.durationMinutes),
        formatPrice(service.price?.amount, service.price?.currency)
      ].filter(Boolean);

      return `
        <article class="service-card">
          <div class="service-header">
            <h3>${escapeHtml(service.name)}</h3>
            ${metaParts.length > 0 ? `<p class="service-meta">${escapeHtml(metaParts.join(" • "))}</p>` : ""}
          </div>
          ${service.description ? `<p>${escapeHtml(service.description)}</p>` : ""}
        </article>
      `;
    })
    .join("");
}

function getWarningsMarkup(warnings: string[]): string {
  return warnings
    .map((warning) => `<li>${escapeHtml(warning)}</li>`)
    .join("");
}

function getLocationMarkup(images: ClassifiedImage[], address: string): string {
  const imageMarkup = images.length > 0
    ? images
        .map(
          (image, index) => `
            <figure class="gallery-card">
              <img src="assets/images/${encodeURIComponent(image.fileName)}" alt="Zdjęcie lokalizacji ${index + 1}" loading="lazy">
            </figure>
          `
        )
        .join("")
    : `<p class="section-note">Brak jawnie oznaczonych zdjęć lokalizacji.</p>`;

  return `
    <div class="location-grid">
      <article class="link-card">
        <h3>Adres</h3>
        <p>${escapeHtml(address)}</p>
      </article>
      <article class="link-card">
        <h3>Lokalizacja</h3>
        <div class="gallery-grid gallery-grid-location">
          ${imageMarkup}
        </div>
      </article>
    </div>
  `;
}

function getTeamMarkup(card: MovaCard, images: ClassifiedImage[]): string {
  const staff = Array.isArray(card.metadata?.observedStaff)
    ? card.metadata?.observedStaff.filter((value): value is string => typeof value === "string")
    : [];

  if (staff.length === 0 || images.length === 0) {
    return "";
  }

  return `
      <section id="team" class="section">
        <div class="section-panel">
          <h2>Zespół</h2>
          <div class="links-grid">
            <article class="link-card">
              <h3>Obserwowani barberzy</h3>
              <ul>
                ${staff.map((name) => `<li>${escapeHtml(name)}</li>`).join("")}
              </ul>
            </article>
            <article class="link-card">
              <h3>Zdjęcia zespołu</h3>
              <div class="gallery-grid gallery-grid-location">
                ${images
                  .map(
                    (image, index) => `
                      <figure class="gallery-card">
                        <img src="assets/images/${encodeURIComponent(image.fileName)}" alt="Zdjęcie zespołu ${index + 1}" loading="lazy">
                      </figure>
                    `
                  )
                  .join("")}
              </div>
            </article>
          </div>
        </div>
      </section>
  `;
}

function getReviewsMarkup(card: MovaCard, images: ClassifiedImage[]): string {
  const rating = card.metadata?.publicRating;
  if (!rating || typeof rating !== "object") {
    return "";
  }

  const ratingRecord = rating as Record<string, unknown>;
  const value = typeof ratingRecord.value === "number" ? ratingRecord.value : null;
  const reviewCount = typeof ratingRecord.reviewCount === "number" ? ratingRecord.reviewCount : null;
  const source = typeof ratingRecord.source === "string" ? ratingRecord.source : null;

  if (value === null || reviewCount === null) {
    return "";
  }

  return `
      <section id="reviews" class="section">
        <div class="section-panel">
          <h2>Publiczny rating</h2>
          <div class="links-grid">
            <article class="link-card">
              <h3>Ocena</h3>
              <p><strong>${escapeHtml(String(value))}</strong> / 5</p>
              <p class="section-note">${escapeHtml(String(reviewCount))} opinii${source ? ` • źródło: ${escapeHtml(source)}` : ""}</p>
            </article>
            ${images.length > 0
              ? `<article class="link-card">
              <h3>Materiały review</h3>
              <div class="gallery-grid gallery-grid-location">
                ${images
                  .map(
                    (image, index) => `
                      <figure class="gallery-card">
                        <img src="assets/images/${encodeURIComponent(image.fileName)}" alt="Zdjęcie review ${index + 1}" loading="lazy">
                      </figure>
                    `
                  )
                  .join("")}
              </div>
            </article>`
              : ""}
          </div>
        </div>
      </section>
  `;
}

export function renderStyles(): string {
  return `:root {
  --bg: #0f1416;
  --surface: #171f23;
  --surface-alt: #1d282d;
  --text: #f4f7f8;
  --muted: #b3c2c8;
  --line: rgba(255, 255, 255, 0.1);
  --accent: #59d9e8;
  --accent-strong: #ffe24d;
  --shadow: 0 20px 60px rgba(0, 0, 0, 0.35);
  --radius: 24px;
  --max: 1180px;
}

* {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  font-family: "Segoe UI", "Helvetica Neue", sans-serif;
  background:
    radial-gradient(circle at top left, rgba(89, 217, 232, 0.12), transparent 30%),
    linear-gradient(180deg, #0a0d0f, var(--bg) 20%, #0b1113 100%);
  color: var(--text);
  line-height: 1.5;
}

a {
  color: inherit;
}

img {
  display: block;
  max-width: 100%;
}

.skip-link {
  position: absolute;
  left: -999px;
  top: 0;
}

.skip-link:focus {
  left: 16px;
  top: 16px;
  z-index: 20;
  background: var(--accent-strong);
  color: #101010;
  padding: 0.75rem 1rem;
  border-radius: 999px;
}

.site-header,
.hero,
.section,
.site-footer {
  width: min(calc(100% - 32px), var(--max));
  margin: 0 auto;
}

.site-header {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 16px;
  padding: 14px 18px;
  background: rgba(15, 20, 22, 0.84);
  border: 1px solid var(--line);
  border-radius: 999px;
  backdrop-filter: blur(12px);
}

.brand {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.brand strong {
  font-size: 0.95rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.brand span {
  color: var(--muted);
  font-size: 0.8rem;
}

.nav-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.nav-links a {
  text-decoration: none;
  color: var(--muted);
  font-size: 0.95rem;
}

.hero {
  display: grid;
  gap: 1.5rem;
  padding: 40px 0 24px;
}

.hero-panel,
.hero-media,
.section-panel {
  border: 1px solid var(--line);
  border-radius: var(--radius);
  overflow: hidden;
  background: linear-gradient(180deg, rgba(26, 36, 40, 0.98), rgba(12, 17, 19, 0.98));
  box-shadow: var(--shadow);
}

.hero-panel {
  padding: 28px;
}

.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.45rem 0.75rem;
  border-radius: 999px;
  background: rgba(89, 217, 232, 0.12);
  color: var(--accent);
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.hero h1,
.section h2 {
  margin: 0;
  line-height: 1.04;
}

.hero h1 {
  margin-top: 1rem;
  font-size: clamp(2.5rem, 9vw, 5rem);
}

.hero-copy {
  max-width: 40rem;
  color: var(--muted);
  font-size: 1.05rem;
}

.hero-meta,
.location-grid,
.artifact-links,
.selection-list {
  display: grid;
  gap: 0.85rem;
}

.hero-meta {
  margin-top: 1.25rem;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
}

.meta-card,
.artifact-card,
.service-card,
.link-card,
.discovery-card {
  padding: 1rem;
  border-radius: 18px;
  background: var(--surface);
  border: 1px solid rgba(255, 255, 255, 0.06);
}

.meta-card strong,
.artifact-card strong {
  display: block;
  font-size: 0.85rem;
  color: var(--muted);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.meta-card span,
.artifact-card span {
  display: block;
  margin-top: 0.45rem;
  font-size: 1rem;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.8rem;
  margin-top: 1.5rem;
}

.button,
.button-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  padding: 0.8rem 1.1rem;
  border-radius: 999px;
  text-decoration: none;
  font-weight: 700;
}

.button {
  background: var(--accent-strong);
  color: #0f1416;
}

.button-secondary {
  border: 1px solid var(--line);
  color: var(--text);
  background: rgba(255, 255, 255, 0.02);
}

.hero-media {
  min-height: 340px;
  background: #111;
}

.hero-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero-fallback {
  display: grid;
  place-items: center;
  min-height: 340px;
  padding: 2rem;
  background: linear-gradient(135deg, rgba(89, 217, 232, 0.16), rgba(255, 226, 77, 0.12));
  color: var(--muted);
}

.section {
  padding: 18px 0;
}

.section-panel {
  padding: 24px;
}

.section-intro {
  max-width: 42rem;
  margin-top: 0.9rem;
  color: var(--muted);
}

.services-grid,
.gallery-grid,
.discovery-grid {
  display: grid;
  gap: 1rem;
  margin-top: 1.5rem;
}

.services-grid {
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
}

.service-card {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.service-header {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.service-header h3 {
  margin: 0;
  font-size: 1.1rem;
}

.service-meta {
  margin: 0;
  color: var(--accent);
  font-weight: 700;
}

.gallery-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.gallery-grid-location {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.gallery-card {
  margin: 0;
  overflow: hidden;
  border-radius: 22px;
  background: var(--surface-alt);
  min-height: 180px;
}

.gallery-card img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.links-grid,
.artifact-links {
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
}

.link-card ul,
.selection-list {
  margin: 0;
  padding-left: 1.1rem;
}

.link-card li + li,
.selection-list li + li {
  margin-top: 0.5rem;
}

.link-card a,
.artifact-card a,
.discovery-card a {
  color: var(--accent);
}

.location-grid {
  margin-top: 1.5rem;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
}

.section-note {
  color: var(--muted);
}

.site-footer {
  padding: 18px 0 36px;
  color: var(--muted);
}

.site-footer .section-panel {
  background: rgba(12, 17, 19, 0.9);
}

@media (min-width: 900px) {
  .hero {
    grid-template-columns: minmax(0, 1.15fr) minmax(360px, 0.85fr);
    align-items: stretch;
  }

  .gallery-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

@media (max-width: 720px) {
  .site-header {
    border-radius: 26px;
    align-items: flex-start;
    flex-direction: column;
  }

  .nav-links {
    width: 100%;
  }

  .gallery-grid {
    grid-template-columns: 1fr;
  }
}`;
}

export function renderRobotsTxt(baseUrl: string): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${baseUrl.replace(/\/$/, "")}/sitemap.xml\n`;
}

export function renderSitemapXml(baseUrl: string): string {
  const normalizedBaseUrl = baseUrl.replace(/\/$/, "");
  const paths = [
    "/",
    "/mova-card.json",
    "/jsonld.json",
    "/openapi.yaml",
    "/ai-discovery.json",
    "/.well-known/mova-card.json"
  ];

  const urls = paths
    .map((pathName) => `  <url>\n    <loc>${escapeHtml(`${normalizedBaseUrl}${pathName === "/" ? "/" : pathName}`)}</loc>\n  </url>`)
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function renderManifest(card: MovaCard): string {
  return JSON.stringify(
    {
      name: card.business.name,
      short_name: card.business.name,
      start_url: "/",
      display: "standalone",
      background_color: "#0f1416",
      theme_color: "#59d9e8"
    },
    null,
    2
  );
}

function getAiDiscoveryActions(card: MovaCard): AiDiscoveryAction[] {
  const actions: AiDiscoveryAction[] = [];

  for (const [index, action] of card.actions.entries()) {
    const url = action.urlTemplate ?? action.endpoint ?? null;
    if (!url) {
      continue;
    }

    actions.push({
      mode: action.mode,
      name: action.type === "open_purchase_link"
        ? "open_booksy_booking"
        : `${action.type}_${index + 1}`,
      type: action.type,
      url
    });
  }

  return actions;
}

export function renderAiDiscoveryManifest(card: MovaCard, baseUrl: string): string {
  const normalizedBaseUrl = baseUrl.replace(/\/$/, "");

  return JSON.stringify(
    {
      schema: "mova-ai-discovery",
      version: "1.0",
      canonicalUrl: `${normalizedBaseUrl}/`,
      businessId: card.business.id,
      businessName: card.business.name,
      sourceOfTruth: {
        type: "mova-card",
        url: `${normalizedBaseUrl}/mova-card.json`,
        wellKnownUrl: `${normalizedBaseUrl}/.well-known/mova-card.json`
      },
      machineReadable: {
        movaCard: `${normalizedBaseUrl}/mova-card.json`,
        jsonld: `${normalizedBaseUrl}/jsonld.json`,
        openapi: `${normalizedBaseUrl}/openapi.yaml`,
        sitemap: `${normalizedBaseUrl}/sitemap.xml`
      },
      actions: getAiDiscoveryActions(card),
      visibility: {
        mode: "PUBLIC",
        allowSearchIndexing: true,
        allowAICrawlers: true
      }
    },
    null,
    2
  );
}

export function renderIndexHtml(input: PageRenderInput): string {
  const action = getPrimaryAction(input.movaCard);
  const heroImagePath = getImagePath(input.byRole.hero[0]);
  const title = `${input.movaCard.business.name} | MOVA Card`;
  const description = `Publiczna wizytówka MOVA Card dla ${input.movaCard.business.name}. Usługi, linki i dane odkryciowe wygenerowane z jednego źródła prawdy.`;
  const ogImage = heroImagePath ? `${input.baseUrl.replace(/\/$/, "")}/${heroImagePath}` : "";
  const address = `${input.movaCard.business.location.address ?? "Brak publicznego adresu"}, ${input.movaCard.business.location.city}, ${input.movaCard.business.location.country}`;

  return `<!doctype html>
<html lang="pl">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}">
    <meta name="robots" content="index,follow">
    <meta name="theme-color" content="#59d9e8">
    <meta property="og:title" content="${escapeHtml(title)}">
    <meta property="og:description" content="${escapeHtml(description)}">
    <meta property="og:type" content="website">
    <meta property="og:url" content="${escapeHtml(input.baseUrl)}">
    ${ogImage ? `<meta property="og:image" content="${escapeHtml(ogImage)}">` : ""}
    <meta name="twitter:card" content="summary_large_image">
    ${ogImage ? `<meta name="twitter:image" content="${escapeHtml(ogImage)}">` : ""}
    <link rel="canonical" href="${escapeHtml(input.baseUrl)}">
    <link rel="alternate" type="application/json" href="/mova-card.json" title="MOVA Card">
    <link rel="alternate" type="application/ld+json" href="/jsonld.json" title="JSON-LD">
    <link rel="service-desc" type="application/yaml" href="/openapi.yaml" title="OpenAPI">
    <link rel="alternate" type="application/json" href="/ai-discovery.json" title="AI Discovery Manifest">
    <link rel="manifest" href="/manifest.json">
    <link rel="stylesheet" href="/styles.css">
    <script type="application/ld+json">${input.jsonld}</script>
  </head>
  <body>
    <a class="skip-link" href="#main">Przejdź do treści</a>
    <header class="site-header" aria-label="Nawigacja strony">
      <div class="brand">
        <strong>${escapeHtml(input.movaCard.business.name)}</strong>
        <span>MOVA Card page projection</span>
      </div>
      <nav class="nav-links">
        <a href="#services">Usługi</a>
        <a href="#gallery">Galeria</a>
        <a href="#location">Lokalizacja</a>
        <a href="#links">Linki</a>
        <a href="#discovery">Discovery</a>
      </nav>
    </header>
    <main id="main">
      <section class="hero">
        <div class="hero-panel">
          <span class="eyebrow">Barbershop • MOVA Card</span>
          <h1>${escapeHtml(input.movaCard.business.name)}</h1>
          <p class="hero-copy">
            Publiczna, statyczna strona wygenerowana z MOVA Card i prawdziwych materiałów referencyjnych.
            Dla ludzi jest to szybka wizytówka. Dla AI to odkrywalna projekcja tego samego źródła prawdy.
          </p>
          <div class="hero-meta">
            <div class="meta-card">
              <strong>Adres</strong>
              <span>${escapeHtml(input.movaCard.business.location.address ?? "Brak publicznego adresu")}<br>${escapeHtml(input.movaCard.business.location.city)}, ${escapeHtml(input.movaCard.business.location.country)}</span>
            </div>
            <div class="meta-card">
              <strong>Główne działanie</strong>
              <span>${escapeHtml(action.label)}</span>
            </div>
            <div class="meta-card">
              <strong>Źródło prawdy</strong>
              <span><a href="/mova-card.json">mova-card.json</a></span>
            </div>
          </div>
          <div class="hero-actions">
            <a class="button" href="${escapeHtml(action.href)}" ${action.href.startsWith("http") ? 'target="_blank" rel="noreferrer"' : ""}>${escapeHtml(action.label)}</a>
            <a class="button-secondary" href="#services">Zobacz usługi</a>
          </div>
        </div>
        <div class="hero-media">
          ${heroImagePath
            ? `<img src="${heroImagePath}" alt="Hero image for ${escapeHtml(input.movaCard.business.name)}" loading="eager">`
            : `<div class="hero-fallback"><p>Brak hero image w referencjach.</p></div>`}
        </div>
      </section>

      <section id="services" class="section">
        <div class="section-panel">
          <h2>Usługi z MOVA Card</h2>
          <p class="section-intro">
            Lista poniżej jest generowana bez ręcznego przepisywania. Jeśli karta biznesu się zmieni,
            strona powinna zostać wygenerowana ponownie.
          </p>
          <div class="services-grid">
            ${getServicesMarkup(input.movaCard)}
          </div>
        </div>
      </section>

      <section id="gallery" class="section">
        <div class="section-panel">
          <h2>Referencyjna galeria</h2>
          <p class="section-intro">
            Układ strony jest prowadzony wyłącznie przez jawnie oznaczone role zdjęć.
            Generator nie zgaduje znaczenia fotografii i pomija materiały <code>unclassified</code>.
          </p>
          <div class="gallery-grid">
            ${getGalleryMarkup(input.galleryImages)}
          </div>
        </div>
      </section>

      ${getTeamMarkup(input.movaCard, input.byRole.team)}

      ${getReviewsMarkup(input.movaCard, input.byRole.review)}

      <section id="location" class="section">
        <div class="section-panel">
          <h2>Lokalizacja</h2>
          <p class="section-intro">
            Sekcja lokalizacji używa wyłącznie jawnie oznaczonych zdjęć roli <code>location</code>.
          </p>
          ${getLocationMarkup(input.byRole.location, address)}
        </div>
      </section>

      <section id="links" class="section">
        <div class="section-panel">
          <h2>Publiczne linki</h2>
          <div class="links-grid">
            <article class="link-card">
              <h3>Dostępne działania</h3>
              <ul>
                ${getLinksMarkup(input.movaCard)}
              </ul>
            </article>
            <article class="link-card" id="contact">
              <h3>Ograniczenia danych</h3>
              <p class="section-note">
                Ta wersja nie wymyśla telefonu, e-maila ani godzin otwarcia. Jeśli pole nie ma
                potwierdzenia w MOVA Card lub dołączonych artefaktach, pozostaje puste.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section id="discovery" class="section">
        <div class="section-panel">
          <h2>Discovery files</h2>
          <div class="artifact-links">
            <article class="artifact-card">
              <strong>MOVA Card</strong>
              <span><a href="/mova-card.json">/mova-card.json</a></span>
            </article>
            <article class="artifact-card">
              <strong>OpenAPI</strong>
              <span><a href="/openapi.yaml">${escapeHtml(input.openapiRelativeUrl)}</a></span>
            </article>
            <article class="artifact-card">
              <strong>JSON-LD</strong>
              <span><a href="/jsonld.json">/jsonld.json</a></span>
            </article>
            <article class="artifact-card">
              <strong>Manifest</strong>
              <span><a href="/manifest.json">/manifest.json</a></span>
            </article>
          </div>
          <div class="discovery-grid">
            <article class="discovery-card">
              <h3>Warnings generatora</h3>
              <ul class="selection-list">
                ${getWarningsMarkup(input.warnings)}
              </ul>
            </article>
          </div>
        </div>
      </section>
    </main>
    <footer class="site-footer">
      <div class="section-panel">
        <p>
          Strona jest statyczną projekcją MOVA Card. Bez backendu, bez Agent/MCP i bez live scraping.
        </p>
      </div>
    </footer>
  </body>
</html>
`;
}
