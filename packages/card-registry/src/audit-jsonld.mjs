import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("../../../", import.meta.url)));

function usage() {
  console.error(
    "Usage: node packages/card-registry/src/audit-jsonld.mjs <mova-card.json> <jsonld.json> [--report <report-json>]"
  );
  process.exit(1);
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function writeJson(filePath, value) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

function splitAddress(rawAddress) {
  if (!rawAddress) {
    return {};
  }

  const segments = rawAddress.split(",").map((segment) => segment.trim()).filter(Boolean);
  const postalCode = segments.find((segment) => /^\d{2}-\d{3}$/.test(segment));
  const streetAddress = postalCode ? segments.filter((segment) => segment !== postalCode).join(", ") : rawAddress.trim();
  return { streetAddress, postalCode };
}

function requireValue(condition, message, errors) {
  if (!condition) {
    errors.push(message);
  }
}

function main() {
  const args = process.argv.slice(2);
  const cardArg = args[0];
  const jsonldArg = args[1];
  if (!cardArg || !jsonldArg) {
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
  const jsonldPath = path.resolve(root, jsonldArg);
  const card = readJson(cardPath);
  const jsonld = readJson(jsonldPath);
  const errors = [];
  const warnings = [];
  const expectedAddress = splitAddress(card?.business?.location?.address);
  const activeServices = Array.isArray(card?.services) ? card.services.filter((service) => service.active !== false) : [];
  const sameAs = Array.isArray(jsonld?.sameAs) ? jsonld.sameAs : [];

  requireValue(jsonld?.["@type"] === "HairSalon", "@type must equal HairSalon", errors);
  requireValue(jsonld?.address?.addressLocality === card?.business?.location?.city, "address.addressLocality must match business.location.city", errors);
  requireValue(jsonld?.address?.addressCountry === card?.business?.location?.country, "address.addressCountry must match business.location.country", errors);

  if (expectedAddress.streetAddress) {
    requireValue(jsonld?.address?.streetAddress === expectedAddress.streetAddress, "address.streetAddress must match normalized business.location.address", errors);
  }

  if (expectedAddress.postalCode) {
    requireValue(jsonld?.address?.postalCode === expectedAddress.postalCode, "address.postalCode must match normalized business.location.address", errors);
  }

  const offers = jsonld?.hasOfferCatalog?.itemListElement;
  requireValue(Array.isArray(offers), "hasOfferCatalog.itemListElement must be an array", errors);
  requireValue(Array.isArray(offers) && offers.length === activeServices.length, "OfferCatalog item count must match active MOVA Card services", errors);

  if (Array.isArray(offers)) {
    for (const service of activeServices) {
      const offer = offers.find((candidate) => candidate?.name === service.name);
      requireValue(Boolean(offer), `OfferCatalog must contain service ${service.name}`, errors);
      if (!offer) {
        continue;
      }

      requireValue(offer?.price === service?.price?.amount, `Offer price must match MOVA Card for ${service.name}`, errors);
      requireValue(offer?.priceCurrency === service?.price?.currency, `Offer currency must match MOVA Card for ${service.name}`, errors);
    }
  }

  const rating = card?.metadata?.publicRating;
  if (rating) {
    requireValue(Boolean(jsonld?.aggregateRating), "aggregateRating must exist when metadata.publicRating exists", errors);
    requireValue(jsonld?.aggregateRating?.ratingValue === rating.value, "aggregateRating.ratingValue must match metadata.publicRating.value", errors);
    requireValue(jsonld?.aggregateRating?.reviewCount === rating.reviewCount, "aggregateRating.reviewCount must match metadata.publicRating.reviewCount", errors);
  } else if (jsonld?.aggregateRating) {
    warnings.push("aggregateRating exists without metadata.publicRating in MOVA Card");
  }

  for (const key of ["booksy", "facebook", "instagram", "googleMaps"]) {
    const link = card?.links?.[key];
    requireValue(Boolean(link) && sameAs.includes(link), `sameAs must include links.${key}`, errors);
  }

  const report = {
    input: path.relative(root, cardPath).replaceAll("\\", "/"),
    jsonld: path.relative(root, jsonldPath).replaceAll("\\", "/"),
    checkedAt: new Date().toISOString(),
    role: "VERIFY",
    summary: {
      activeServices: activeServices.length,
      offers: Array.isArray(offers) ? offers.length : 0,
      sameAsCount: sameAs.length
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
