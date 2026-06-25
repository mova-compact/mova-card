import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("../../../", import.meta.url)));

function usage() {
  console.error(
    "Usage: node packages/card-registry/src/audit-mobile-hero.mjs <mova-card.json> <public-index.html> [--report <report.json>]"
  );
  process.exit(1);
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function readText(filePath) {
  return fs.readFileSync(filePath, "utf8");
}

function writeJson(filePath, value) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

function requireValue(condition, message, errors) {
  if (!condition) {
    errors.push(message);
  }
}

function getPhone(card) {
  const candidates = [
    card?.links?.phone,
    typeof card?.metadata?.phone === "string" ? card.metadata.phone : null
  ];

  for (const candidate of candidates) {
    if (typeof candidate === "string" && candidate.trim()) {
      return candidate.trim();
    }
  }

  return null;
}

function main() {
  const args = process.argv.slice(2);
  const cardArg = args[0];
  const htmlArg = args[1];
  if (!cardArg || !htmlArg) {
    usage();
  }

  let reportPath = null;
  for (let index = 2; index < args.length; index += 1) {
    if (args[index] === "--report") {
      reportPath = args[index + 1];
      index += 1;
      continue;
    }
    usage();
  }

  const cardPath = path.resolve(root, cardArg);
  const htmlPath = path.resolve(root, htmlArg);
  const card = readJson(cardPath);
  const html = readText(htmlPath);
  const errors = [];
  const warnings = [];
  const locality = card?.business?.location?.city;
  const phone = getPhone(card);
  const hasRating = typeof card?.metadata?.publicRating?.value === "number" && typeof card?.metadata?.publicRating?.reviewCount === "number";

  requireValue(html.includes('data-mobile-hero'), "hero block must expose data-mobile-hero marker", errors);
  requireValue(html.includes('data-mobile-hero-title'), "hero block must expose business title marker", errors);
  requireValue(html.includes(card?.business?.name), "hero must contain business name", errors);
  requireValue(html.includes('data-mobile-hero-locality') && (!locality || html.includes(locality)), "hero must contain city or locality label", errors);
  requireValue(html.includes('data-mobile-hero-offer'), "hero must contain main offer block", errors);
  requireValue(html.includes('data-mobile-hero-action="booksy"'), "hero must contain Booksy CTA", errors);
  requireValue(html.includes('data-mobile-hero-action="services-primary"') || html.includes('data-mobile-hero-action="services"'), "hero must contain services CTA", errors);
  requireValue(html.includes('data-mobile-hero-action="map"') || html.includes('data-mobile-hero-action="call"'), "hero must contain map or call CTA", errors);

  if (phone) {
    requireValue(html.includes('data-mobile-hero-action="call"'), "hero must contain call CTA when phone exists", errors);
  }

  if (hasRating) {
    requireValue(html.includes('data-mobile-hero-trust="rating"'), "hero must expose rating-based trust signal when public rating exists", errors);
  } else {
    warnings.push("No public rating in MOVA Card; hero may use fallback trust signal");
  }

  const report = {
    input: path.relative(root, cardPath).replaceAll("\\", "/"),
    html: path.relative(root, htmlPath).replaceAll("\\", "/"),
    checkedAt: new Date().toISOString(),
    role: "VERIFY",
    summary: {
      hasTitle: html.includes(card?.business?.name),
      hasLocality: Boolean(locality) && html.includes(locality),
      hasBooksyCta: html.includes('data-mobile-hero-action="booksy"'),
      hasServicesCta: html.includes('data-mobile-hero-action="services-primary"') || html.includes('data-mobile-hero-action="services"'),
      hasMapOrCall: html.includes('data-mobile-hero-action="map"') || html.includes('data-mobile-hero-action="call"'),
      hasTrustSignal: html.includes('data-mobile-hero-trust="rating"') || html.includes('data-mobile-hero-trust="flow"')
    },
    warnings,
    errors
  };

  if (reportPath) {
    writeJson(path.resolve(root, reportPath), report);
  }

  if (errors.length > 0) {
    console.error(JSON.stringify(report, null, 2));
    process.exit(1);
  }

  console.log(JSON.stringify(report, null, 2));
}

main();
