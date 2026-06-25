import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("../../../", import.meta.url)));

function usage() {
  console.error(
    "Usage: node packages/card-registry/src/audit-openapi.mjs <mova-card.json> <openapi.yaml> [--report <report.json>]"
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
  const openapiArg = args[1];
  if (!cardArg || !openapiArg) {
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
  const openapiPath = path.resolve(root, openapiArg);
  const card = readJson(cardPath);
  const yaml = readText(openapiPath);
  const errors = [];
  const warnings = [];

  requireValue(yaml.includes("openapi: 3.0.3"), "openapi version header must exist", errors);
  requireValue(yaml.includes("/business:"), "OpenAPI must describe /business", errors);
  requireValue(yaml.includes("/services:"), "OpenAPI must describe /services", errors);

  const deepLinkAction = (card.actions ?? []).find((action) => action?.mode === "DEEP_LINK");
  const directApiAction = (card.actions ?? []).find((action) => action?.mode === "DIRECT_API");

  if (deepLinkAction) {
    requireValue(yaml.includes("/actions/open-booking-link:"), "DEEP_LINK booking must be represented as /actions/open-booking-link", errors);
    requireValue(yaml.includes("getPublicBookingLink"), "DEEP_LINK booking operationId must be getPublicBookingLink", errors);
    requireValue(yaml.includes("deep link rather than a direct public API"), "DEEP_LINK booking description must state that it is not a direct public API", errors);
    requireValue(yaml.includes("- DEEP_LINK"), "BookingLinkResponse mode enum must contain DEEP_LINK", errors);
    requireValue(yaml.includes(`- ${deepLinkAction.type}`), "BookingLinkResponse actionType enum must match MOVA Card booking action", errors);
  } else {
    warnings.push("No DEEP_LINK action present in MOVA Card");
  }

  if (!directApiAction) {
    requireValue(!yaml.includes("/bookings:"), "OpenAPI must not pretend there is a /bookings API when MOVA Card has no DIRECT_API action", errors);
    requireValue(!yaml.includes("submitBooking"), "OpenAPI must not imply direct booking submission without DIRECT_API mode", errors);
  } else {
    requireValue(yaml.includes("/actions/direct-booking:"), "DIRECT_API action must be exposed explicitly", errors);
  }

  const externalDocsUrl = deepLinkAction?.urlTemplate ?? card?.links?.booksy;
  if (externalDocsUrl) {
    requireValue(yaml.includes(`url: ${externalDocsUrl}`), "externalDocs.url must match public booking page", errors);
  }

  const report = {
    input: path.relative(root, cardPath).replaceAll("\\", "/"),
    openapi: path.relative(root, openapiPath).replaceAll("\\", "/"),
    checkedAt: new Date().toISOString(),
    role: "VERIFY",
    summary: {
      hasBusinessPath: yaml.includes("/business:"),
      hasServicesPath: yaml.includes("/services:"),
      hasDeepLinkPath: yaml.includes("/actions/open-booking-link:"),
      honestBookingBoundary: !yaml.includes("/bookings:") && !yaml.includes("submitBooking")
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
