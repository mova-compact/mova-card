import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("../../../", import.meta.url)));

function parseArgs(argv) {
  const args = {
    input: null,
    output: null,
    report: null
  };

  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];

    if (!value.startsWith("--") && !args.input) {
      args.input = value;
      continue;
    }

    if (value === "--out") {
      args.output = argv[index + 1] ?? null;
      index += 1;
      continue;
    }

    if (value === "--report") {
      args.report = argv[index + 1] ?? null;
      index += 1;
    }
  }

  return args;
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function writeJson(filePath, value) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

function getOutputPath(inputPath, explicitOutput) {
  if (explicitOutput) {
    return path.resolve(root, explicitOutput);
  }

  return path.join(path.dirname(inputPath), "generated", "jsonld.json");
}

function getReportPath(outputPath, explicitReport) {
  if (explicitReport) {
    return path.resolve(root, explicitReport);
  }

  return path.join(path.dirname(outputPath), "jsonld-report.json");
}

function splitAddress(rawAddress) {
  if (!rawAddress) {
    return {};
  }

  const segments = rawAddress
    .split(",")
    .map((segment) => segment.trim())
    .filter(Boolean);

  const postalCode = segments.find((segment) => /^\d{2}-\d{3}$/.test(segment));

  if (postalCode) {
    const streetParts = segments.filter((segment) => segment !== postalCode);
    return {
      streetAddress: streetParts.join(", "),
      postalCode
    };
  }

  return {
    streetAddress: rawAddress.trim()
  };
}

function getRating(metadata) {
  if (!metadata || typeof metadata !== "object") {
    return null;
  }

  const publicRating = metadata.publicRating;
  if (!publicRating || typeof publicRating !== "object") {
    return null;
  }

  if (typeof publicRating.value !== "number" || typeof publicRating.reviewCount !== "number") {
    return null;
  }

  return publicRating;
}

function getSameAs(links) {
  const orderedKeys = ["booksy", "facebook", "instagram", "googleMaps"];
  const values = [];
  const seen = new Set();

  for (const key of orderedKeys) {
    const value = links?.[key];
    if (typeof value === "string" && value.trim() && !seen.has(value)) {
      seen.add(value);
      values.push(value);
    }
  }

  for (const value of Object.values(links ?? {})) {
    if (typeof value === "string" && value.trim() && !seen.has(value)) {
      seen.add(value);
      values.push(value);
    }
  }

  return values;
}

function buildOffer(service) {
  const itemOffered = {
    "@type": "Service",
    name: service.name
  };

  if (service.description) {
    itemOffered.description = service.description;
  }

  const offer = {
    "@type": "Offer",
    name: service.name,
    itemOffered
  };

  if (service.price) {
    offer.price = service.price.amount;
    offer.priceCurrency = service.price.currency;
  }

  return offer;
}

function buildFaqItems(card) {
  const bookingLabel = card.links?.booksy ? "Booksy" : "the public booking link";
  const activeServices = card.services.filter((service) => service.active !== false);
  const firstService = activeServices[0];
  const lastService = activeServices[activeServices.length - 1];
  const currency = activeServices.find((service) => service.price?.currency)?.price?.currency;
  const cheapest = activeServices.reduce((current, service) => {
    const amount = service.price?.amount;
    if (typeof amount !== "number") {
      return current;
    }

    if (current === null || amount < current) {
      return amount;
    }

    return current;
  }, null);
  const mostExpensive = activeServices.reduce((current, service) => {
    const amount = service.price?.amount;
    if (typeof amount !== "number") {
      return current;
    }

    if (current === null || amount > current) {
      return amount;
    }

    return current;
  }, null);
  const observedStaff = Array.isArray(card.metadata?.observedStaff)
    ? card.metadata.observedStaff.filter((item) => typeof item === "string")
    : [];
  const locationLine = [card.business.location.address, card.business.location.city].filter(Boolean).join(", ");

  return [
    {
      question: `How do I book at ${card.business.name}?`,
      answer: `Use ${bookingLabel} to open the live booking flow and choose an available slot.`
    },
    {
      question: `Where is ${card.business.name} located?`,
      answer: `${locationLine} in ${card.business.location.country}.`
    },
    {
      question: "Can I open the route in Google Maps?",
      answer: card.links?.googleMaps
        ? "Yes. Use the Google Maps link on the page to navigate to the shop."
        : "Use the address shown on the page for arrival."
    },
    {
      question: "What services are available?",
      answer: firstService && lastService
        ? `Active services include ${firstService.name} and ${lastService.name}, with the full list shown in the services section.`
        : "The active services list is shown directly on the page."
    },
    {
      question: "What price range is visible right now?",
      answer: cheapest !== null && mostExpensive !== null && currency
        ? `The visible public range is ${cheapest}-${mostExpensive} ${currency}, depending on the selected service.`
        : "Prices follow the public service list shown on the page."
    },
    {
      question: "Can I choose a specific barber?",
      answer: observedStaff.length > 0
        ? `Yes. The public booking flow shows specialists such as ${observedStaff.join(", ")} when they are available.`
        : "Specialist choice stays on the live booking flow when it is publicly available."
    }
  ];
}

function buildJsonld(card) {
  const { streetAddress, postalCode } = splitAddress(card.business.location.address);
  const sameAs = getSameAs(card.links);
  const rating = getRating(card.metadata);
  const activeServices = card.services.filter((service) => service.active !== false);
  const faqItems = buildFaqItems(card).slice(0, 6);

  const jsonld = {
    "@context": "https://schema.org",
    "@type": "HairSalon",
    name: card.business.name,
    address: {
      "@type": "PostalAddress",
      addressLocality: card.business.location.city,
      addressCountry: card.business.location.country
    },
    url: card.links?.movaCard ?? card.links?.booksy ?? sameAs[0],
    sameAs,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Public services",
      itemListElement: activeServices.map(buildOffer)
    },
    subjectOf: {
      "@type": "FAQPage",
      mainEntity: faqItems.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer
        }
      }))
    }
  };

  if (streetAddress) {
    jsonld.address.streetAddress = streetAddress;
  }

  if (postalCode) {
    jsonld.address.postalCode = postalCode;
  }

  if (rating) {
    jsonld.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: rating.value,
      reviewCount: rating.reviewCount
    };
  }

  return {
    jsonld,
    summary: {
      sameAsCount: sameAs.length,
      activeServices: activeServices.length,
      hasAggregateRating: Boolean(rating),
      faqCount: faqItems.length
    }
  };
}

function main() {
  const { input, output, report } = parseArgs(process.argv.slice(2));

  if (!input) {
    console.error(
      "Usage: node packages/card-registry/src/generate-jsonld.mjs <mova-card.json> [--out <jsonld.json>] [--report <report.json>]"
    );
    process.exit(1);
  }

  const inputPath = path.resolve(root, input);
  const outputPath = getOutputPath(inputPath, output);
  const reportPath = getReportPath(outputPath, report);
  const card = readJson(inputPath);
  const { jsonld, summary } = buildJsonld(card);

  const validation = {
    isHairSalon: jsonld["@type"] === "HairSalon",
    hasAddress: Boolean(jsonld.address?.addressLocality && jsonld.address?.addressCountry),
    hasOfferCatalog: Array.isArray(jsonld.hasOfferCatalog?.itemListElement),
    hasAggregateRating: Boolean(jsonld.aggregateRating),
    hasFaqPage: Array.isArray(jsonld.subjectOf?.mainEntity) && jsonld.subjectOf?.["@type"] === "FAQPage",
    sameAsIncludesBooksy: jsonld.sameAs.includes(card.links?.booksy),
    sameAsIncludesFacebook: jsonld.sameAs.includes(card.links?.facebook),
    sameAsIncludesInstagram: jsonld.sameAs.includes(card.links?.instagram),
    sameAsIncludesGoogleMaps: jsonld.sameAs.includes(card.links?.googleMaps)
  };

  writeJson(outputPath, jsonld);
  writeJson(reportPath, {
    input: path.relative(root, inputPath),
    output: path.relative(root, outputPath),
    checkedAt: new Date().toISOString(),
    summary,
    validation
  });

  console.log(`PASS: generated ${path.relative(root, outputPath)}`);
  console.log(`REPORT: ${path.relative(root, reportPath)}`);
}

main();
