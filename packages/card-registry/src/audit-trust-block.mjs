import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("../../../", import.meta.url)));

function usage() {
  console.error(
    "Usage: node packages/card-registry/src/audit-trust-block.mjs <mova-card.json> <public-index.html> [--report <report.json>]"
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
  const rating = card?.metadata?.publicRating;
  const amenities = Array.isArray(card?.metadata?.publicAmenities)
    ? card.metadata.publicAmenities.filter((item) => typeof item === "string")
    : [];
  const lastChecked = card?.trust?.lastCheckedAt
    ? new Date(card.trust.lastCheckedAt).toISOString().slice(0, 10)
    : null;

  requireValue(html.includes('data-trust-block'), "trust block marker must exist", errors);

  if (rating && typeof rating.value === "number" && typeof rating.reviewCount === "number") {
    requireValue(html.includes('data-trust-item="rating"'), "rating trust item must exist", errors);
    requireValue(html.includes(`${rating.value.toFixed(1)} / 5`) || html.includes(`${rating.value} / 5`), "rating value must match MOVA Card", errors);
    requireValue(html.includes(`${rating.reviewCount} reviews`) || html.includes(`${rating.reviewCount} opinii`), "review count must match MOVA Card", errors);
    if (typeof rating.source === "string") {
      requireValue(html.includes(rating.source), "rating source must match MOVA Card", errors);
    }
  } else {
    warnings.push("No public rating in MOVA Card");
  }

  for (const amenity of amenities.slice(0, 4)) {
    requireValue(html.includes(amenity), `amenity must appear in trust block: ${amenity}`, errors);
  }

  if (lastChecked) {
    requireValue(html.includes('data-trust-item="last-checked"'), "last verification trust item must exist", errors);
    requireValue(html.includes(lastChecked), "trust.lastCheckedAt must appear in trust block", errors);
  } else {
    warnings.push("No trust.lastCheckedAt in MOVA Card");
  }

  const forbiddenReviewClaims = [
    "best barber",
    "amazing staff",
    "clients say",
    "testimonial quote",
    "\""
  ];

  for (const phrase of forbiddenReviewClaims) {
    if (phrase === "\"") {
      continue;
    }
    requireValue(!html.toLowerCase().includes(phrase), `forbidden review-style claim must not appear: ${phrase}`, errors);
  }

  const report = {
    input: path.relative(root, cardPath).replaceAll("\\", "/"),
    html: path.relative(root, htmlPath).replaceAll("\\", "/"),
    checkedAt: new Date().toISOString(),
    role: "VERIFY",
    summary: {
      hasRating: html.includes('data-trust-item="rating"'),
      amenityCount: amenities.length,
      hasLastChecked: html.includes('data-trust-item="last-checked"'),
      hasTrustBlock: html.includes('data-trust-block')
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
