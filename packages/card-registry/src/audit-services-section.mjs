import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("../../../", import.meta.url)));

function usage() {
  console.error(
    "Usage: node packages/card-registry/src/audit-services-section.mjs <mova-card.json> <public-index.html> [--report <report.json>]"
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

function formatDuration(minutes) {
  if (minutes < 60) {
    return `${minutes} min`;
  }

  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder === 0 ? `${hours} h` : `${hours} h ${remainder} min`;
}

function formatPrice(service) {
  if (!service.price) {
    return formatDuration(service.durationMinutes);
  }

  return `${formatDuration(service.durationMinutes)} • ${service.price.amount} ${service.price.currency}`;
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
  const active = card.services.filter((service) => service.active !== false);
  const inactive = card.services.filter((service) => service.active === false);

  requireValue(html.includes('data-services-active'), "services section must expose active services marker", errors);
  requireValue(html.includes('data-services-cta'), "services section must expose CTA marker", errors);

  for (const service of active) {
    requireValue(html.includes(`data-service-id="${service.id}"`), `active service ${service.id} must be rendered`, errors);
    requireValue(html.includes(service.name), `active service ${service.id} name must appear in page`, errors);
    requireValue(html.includes(formatPrice(service)), `active service ${service.id} price/duration must match MOVA Card`, errors);
    if (service.description) {
      requireValue(html.includes(service.description), `active service ${service.id} description must match MOVA Card`, errors);
    }
  }

  if (inactive.length > 0) {
    requireValue(html.includes('data-services-inactive'), "inactive services marker must exist when inactive services are present", errors);
    for (const service of inactive) {
      requireValue(html.includes(`data-service-id="${service.id}"`), `inactive service ${service.id} must be rendered in separated block`, errors);
      requireValue(html.includes('data-service-status="inactive"'), "inactive services must be marked as inactive", errors);
    }
  } else {
    requireValue(html.includes('data-services-inactive-empty'), "services section must explicitly mark empty inactive block when no inactive services exist", errors);
  }

  const forbiddenFallbacks = [
    "Precyzyjne cięcie dopasowane do codziennego stylu i łatwej pielęgnacji.",
    "Pakiet dla osób, które chcą wyjść z pełnym, dopracowanym finiszem.",
    "Usługa skoncentrowana na konturze, proporcji i czystym efekcie przy lustrze."
  ];

  for (const fallback of forbiddenFallbacks) {
    if (!active.some((service) => service.description === fallback)) {
      requireValue(!html.includes(fallback), `invented fallback description must not appear: ${fallback}`, errors);
    }
  }

  const report = {
    input: path.relative(root, cardPath).replaceAll("\\", "/"),
    html: path.relative(root, htmlPath).replaceAll("\\", "/"),
    checkedAt: new Date().toISOString(),
    role: "VERIFY",
    summary: {
      activeServices: active.length,
      inactiveServices: inactive.length,
      hasCta: html.includes('data-services-cta'),
      hasInactiveSplit: inactive.length > 0 ? html.includes('data-services-inactive') : html.includes('data-services-inactive-empty')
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
