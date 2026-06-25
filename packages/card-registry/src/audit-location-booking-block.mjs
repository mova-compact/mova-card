import fs from "node:fs";
import path from "node:path";

function usage() {
  console.error("Usage: node packages/card-registry/src/audit-location-booking-block.mjs <mova-card.json> <page.html> [--report <path>]");
  process.exit(1);
}

function parseArgs(argv) {
  const positional = [];
  let reportPath = null;

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];

    if (token === "--report") {
      reportPath = argv[index + 1] ?? null;
      index += 1;
      continue;
    }

    positional.push(token);
  }

  if (positional.length < 2) {
    usage();
  }

  return {
    movaCardPath: positional[0],
    htmlPath: positional[1],
    reportPath
  };
}

function main() {
  const { movaCardPath, htmlPath, reportPath } = parseArgs(process.argv.slice(2));
  const movaCard = JSON.parse(fs.readFileSync(movaCardPath, "utf8"));
  const html = fs.readFileSync(htmlPath, "utf8");
  const address = movaCard.business?.location?.address ?? "";
  const locality = movaCard.business?.location?.city ?? "";
  const bookingUrl = movaCard.links?.booksy
    ?? movaCard.actions?.find((action) => action.mode === "DEEP_LINK" && typeof action.urlTemplate === "string")?.urlTemplate
    ?? "";
  const mapsUrl = movaCard.links?.googleMaps ?? "";

  const hasBlock = /data-location-booking-block/.test(html);
  const hasAddressField = /data-location-booking-field="address"/.test(html) && (!!address && html.includes(address));
  const hasLocalityField = /data-location-booking-field="locality"/.test(html) && (!!locality && html.includes(locality));
  const hasBooksy = !!bookingUrl && html.includes(bookingUrl) && /Go to Booksy/.test(html);
  const hasMaps = !mapsUrl || (/data-location-booking-action="maps"/.test(html) && html.includes(mapsUrl));
  const hasInstructions = /data-location-booking-instructions/.test(html);
  const forbiddenPhrases = [
    /philosophy/i,
    /journey/i,
    /storytelling/i,
    /ritual/i,
    /experience beyond/i
  ];
  const verboseHits = forbiddenPhrases.filter((pattern) => pattern.test(html)).map((pattern) => pattern.toString());

  const errors = [];
  const warnings = [];

  if (!hasBlock) {
    errors.push("location booking block marker must exist");
  }
  if (!hasAddressField) {
    errors.push("address must appear in the location booking block");
  }
  if (!hasLocalityField) {
    errors.push("locality/area must appear in the location booking block");
  }
  if (!hasBooksy) {
    errors.push("Booksy CTA must exist in the location booking block");
  }
  if (!hasMaps) {
    errors.push("Google Maps CTA must exist when maps link is available");
  }
  if (!hasInstructions) {
    errors.push("short booking instructions marker must exist");
  }
  if (verboseHits.length > 0) {
    errors.push("location booking block must avoid long philosophical copy");
  }

  const report = {
    input: movaCardPath,
    html: htmlPath,
    checkedAt: new Date().toISOString(),
    role: "VERIFY",
    summary: {
      hasBlock,
      hasAddressField,
      hasLocalityField,
      hasBooksy,
      hasMaps,
      hasInstructions
    },
    warnings,
    errors
  };

  const output = JSON.stringify(report, null, 2);
  if (reportPath) {
    fs.mkdirSync(path.dirname(reportPath), { recursive: true });
    fs.writeFileSync(reportPath, output, "utf8");
  }
  console.log(output);
  if (errors.length > 0) {
    process.exit(1);
  }
}

main();
