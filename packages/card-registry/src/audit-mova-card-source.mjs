import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("../../../", import.meta.url)));

function usage() {
  console.error(
    "Usage: node packages/card-registry/src/audit-mova-card-source.mjs <input-json> [--report <report-json>]"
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

function requireValue(condition, message, errors) {
  if (!condition) {
    errors.push(message);
  }
}

function validateCard(card) {
  const errors = [];
  const warnings = [];

  requireValue(card?.schema === "mova-card", "schema must equal 'mova-card'", errors);
  requireValue(card?.version === "1.0", "version must equal '1.0'", errors);
  requireValue(Boolean(card?.business?.name), "business.name is required", errors);
  requireValue(Boolean(card?.business?.category), "business.category is required", errors);
  requireValue(Boolean(card?.business?.location?.address), "business.location.address is required", errors);
  requireValue(Boolean(card?.business?.location?.city), "business.location.city is required", errors);
  requireValue(Boolean(card?.business?.location?.country), "business.location.country is required", errors);

  const requiredLinks = ["booksy", "googleMaps", "facebook", "instagram"];
  for (const key of requiredLinks) {
    requireValue(Boolean(card?.links?.[key]), `links.${key} is required`, errors);
  }

  requireValue(Array.isArray(card?.services) && card.services.length > 0, "services must contain at least one item", errors);

  if (Array.isArray(card?.services)) {
    card.services.forEach((service, index) => {
      const prefix = `services[${index}]`;
      requireValue(Boolean(service?.id), `${prefix}.id is required`, errors);
      requireValue(Boolean(service?.name), `${prefix}.name is required`, errors);
      requireValue(Number.isInteger(service?.durationMinutes) && service.durationMinutes > 0, `${prefix}.durationMinutes must be a positive integer`, errors);
      requireValue(typeof service?.price?.amount === "number", `${prefix}.price.amount is required`, errors);
      requireValue(Boolean(service?.price?.currency), `${prefix}.price.currency is required`, errors);
      requireValue(typeof service?.active === "boolean", `${prefix}.active must be boolean`, errors);
    });
  }

  requireValue(typeof card?.metadata?.publicRating?.value === "number", "metadata.publicRating.value is required", errors);
  requireValue(typeof card?.metadata?.publicRating?.reviewCount === "number", "metadata.publicRating.reviewCount is required", errors);
  requireValue(Boolean(card?.trust?.lastCheckedAt), "trust.lastCheckedAt is required", errors);

  const deepLinkAction = Array.isArray(card?.actions)
    ? card.actions.find((action) => action?.mode === "DEEP_LINK")
    : null;
  requireValue(Boolean(deepLinkAction), "actions must contain a DEEP_LINK action for external booking", errors);
  requireValue(Boolean(deepLinkAction?.urlTemplate || card?.links?.booksy), "DEEP_LINK booking action must expose urlTemplate or links.booksy", errors);

  const bookingPolicy = Array.isArray(card?.policies)
    ? card.policies.find((policy) => policy?.action === deepLinkAction?.type)
    : null;
  requireValue(Boolean(bookingPolicy), "policies must contain a policy for the external booking action", errors);

  if (card?.trust?.verified === false) {
    warnings.push("trust.verified is false");
  }

  return { errors, warnings };
}

function main() {
  const args = process.argv.slice(2);
  const inputArg = args[0];

  if (!inputArg) {
    usage();
  }

  let reportPath = null;
  for (let index = 1; index < args.length; index += 1) {
    if (args[index] === "--report") {
      reportPath = args[index + 1];
      index += 1;
      continue;
    }

    usage();
  }

  const inputPath = path.resolve(root, inputArg);
  const card = readJson(inputPath);
  const validation = validateCard(card);
  const report = {
    input: path.relative(root, inputPath).replaceAll("\\", "/"),
    checkedAt: new Date().toISOString(),
    role: "VERIFY",
    summary: {
      services: Array.isArray(card.services) ? card.services.length : 0,
      hasRequiredLinks: ["booksy", "googleMaps", "facebook", "instagram"].every((key) => Boolean(card?.links?.[key])),
      hasTrustRating: typeof card?.metadata?.publicRating?.value === "number" && typeof card?.metadata?.publicRating?.reviewCount === "number",
      hasExternalBookingAction: Array.isArray(card?.actions) && card.actions.some((action) => action?.mode === "DEEP_LINK")
    },
    warnings: validation.warnings,
    errors: validation.errors
  };

  if (reportPath) {
    writeJson(path.resolve(root, reportPath), report);
  }

  if (validation.errors.length > 0) {
    console.error(JSON.stringify(report, null, 2));
    process.exit(1);
  }

  console.log(JSON.stringify(report, null, 2));
}

main();
