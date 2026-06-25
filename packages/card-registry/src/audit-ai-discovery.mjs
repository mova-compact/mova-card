import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("../../../", import.meta.url)));

function usage() {
  console.error(
    "Usage: node packages/card-registry/src/audit-ai-discovery.mjs <mova-card.json> <ai-discovery.json> <jsonld.json> <openapi.yaml> [--base-url <url>] [--report <report.json>]"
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

function parseArgs(argv) {
  const args = {
    card: null,
    manifest: null,
    jsonld: null,
    openapi: null,
    baseUrl: null,
    report: null
  };
  const positional = [];

  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];
    if (!value.startsWith("--")) {
      positional.push(value);
      continue;
    }

    if (value === "--base-url") {
      args.baseUrl = argv[index + 1] ?? null;
      index += 1;
      continue;
    }

    if (value === "--report") {
      args.report = argv[index + 1] ?? null;
      index += 1;
      continue;
    }
  }

  [args.card, args.manifest, args.jsonld, args.openapi] = positional;
  return args;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.card || !args.manifest || !args.jsonld || !args.openapi) {
    usage();
  }

  const cardPath = path.resolve(root, args.card);
  const manifestPath = path.resolve(root, args.manifest);
  const jsonldPath = path.resolve(root, args.jsonld);
  const openapiPath = path.resolve(root, args.openapi);
  const card = readJson(cardPath);
  const manifest = readJson(manifestPath);
  const errors = [];
  const warnings = [];
  const normalizedBaseUrl = (args.baseUrl ?? card?.links?.movaCard ?? "").replace(/\/$/, "");
  const expectedCanonical = normalizedBaseUrl ? `${normalizedBaseUrl}/` : null;

  requireValue(manifest?.schema === "mova-ai-discovery", "schema must equal mova-ai-discovery", errors);
  requireValue(manifest?.version === "1.0", "version must equal 1.0", errors);
  requireValue(manifest?.businessId === card?.business?.id, "businessId must match MOVA Card business.id", errors);
  requireValue(manifest?.businessName === card?.business?.name, "businessName must match MOVA Card business.name", errors);

  if (expectedCanonical) {
    requireValue(manifest?.canonicalUrl === expectedCanonical, "canonicalUrl must match expected base URL", errors);
    requireValue(manifest?.sourceOfTruth?.url === `${normalizedBaseUrl}/mova-card.json`, "sourceOfTruth.url must point to canonical MOVA Card", errors);
    requireValue(manifest?.sourceOfTruth?.wellKnownUrl === `${normalizedBaseUrl}/.well-known/mova-card.json`, "sourceOfTruth.wellKnownUrl must point to well-known MOVA Card", errors);
    requireValue(manifest?.machineReadable?.movaCard === `${normalizedBaseUrl}/mova-card.json`, "machineReadable.movaCard must match canonical MOVA Card URL", errors);
    requireValue(manifest?.machineReadable?.jsonld === `${normalizedBaseUrl}/jsonld.json`, "machineReadable.jsonld must match canonical JSON-LD URL", errors);
    requireValue(manifest?.machineReadable?.openapi === `${normalizedBaseUrl}/openapi.yaml`, "machineReadable.openapi must match canonical OpenAPI URL", errors);
  } else {
    warnings.push("base URL could not be derived from explicit --base-url or links.movaCard");
  }

  requireValue(fs.existsSync(jsonldPath), "jsonld.json must exist", errors);
  requireValue(fs.existsSync(openapiPath), "openapi.yaml must exist", errors);

  const bookingAction = Array.isArray(manifest?.actions)
    ? manifest.actions.find((action) => action?.name === "open_booksy_booking")
    : null;
  requireValue(Boolean(bookingAction), "actions must contain open_booksy_booking", errors);
  requireValue(bookingAction?.mode === "DEEP_LINK", "open_booksy_booking.mode must equal DEEP_LINK", errors);
  requireValue(bookingAction?.type === "open_purchase_link", "open_booksy_booking.type must equal open_purchase_link", errors);
  requireValue(bookingAction?.url === card?.links?.booksy, "open_booksy_booking.url must match links.booksy", errors);

  requireValue(manifest?.visibility?.allowSearchIndexing === true, "allowSearchIndexing must be true", errors);
  requireValue(manifest?.visibility?.allowAICrawlers === true, "allowAICrawlers must be true", errors);

  const report = {
    input: path.relative(root, cardPath).replaceAll("\\", "/"),
    manifest: path.relative(root, manifestPath).replaceAll("\\", "/"),
    checkedAt: new Date().toISOString(),
    role: "VERIFY",
    summary: {
      actions: Array.isArray(manifest?.actions) ? manifest.actions.length : 0,
      hasCanonicalUrl: Boolean(manifest?.canonicalUrl),
      searchIndexing: manifest?.visibility?.allowSearchIndexing === true,
      aiCrawlers: manifest?.visibility?.allowAICrawlers === true
    },
    warnings,
    errors
  };

  if (args.report) {
    writeJson(path.resolve(root, args.report), report);
  }

  if (errors.length > 0) {
    console.error(JSON.stringify(report, null, 2));
    process.exit(1);
  }

  console.log(JSON.stringify(report, null, 2));
}

main();
