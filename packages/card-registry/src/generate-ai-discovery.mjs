import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("../../../", import.meta.url)));
const DEFAULT_BASE_URL = "https://example.mova.cards";

function usage() {
  console.error(
    "Usage: node packages/card-registry/src/generate-ai-discovery.mjs <mova-card.json> [--base-url <url>] [--out <ai-discovery.json>] [--report <report.json>]"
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

function parseArgs(argv) {
  const args = {
    input: null,
    baseUrl: null,
    output: null,
    report: null
  };

  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];

    if (!value.startsWith("--") && !args.input) {
      args.input = value;
      continue;
    }

    if (value === "--base-url") {
      args.baseUrl = argv[index + 1] ?? null;
      index += 1;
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
      continue;
    }
  }

  return args;
}

function getBaseUrl(card, explicitBaseUrl) {
  if (explicitBaseUrl) {
    return explicitBaseUrl;
  }

  const fromCard = card?.links?.movaCard;
  if (fromCard) {
    try {
      return new URL(fromCard).origin;
    } catch {
      return DEFAULT_BASE_URL;
    }
  }

  return DEFAULT_BASE_URL;
}

function getOutputPath(inputPath, explicitOutput) {
  if (explicitOutput) {
    return path.resolve(root, explicitOutput);
  }

  return path.join(path.dirname(inputPath), "generated", "ai-discovery.json");
}

function getReportPath(outputPath, explicitReport) {
  if (explicitReport) {
    return path.resolve(root, explicitReport);
  }

  return path.join(path.dirname(outputPath), "ai-discovery-report.json");
}

function getAiDiscoveryActions(card) {
  const actions = [];

  for (const [index, action] of (card.actions ?? []).entries()) {
    const url = action?.urlTemplate ?? action?.endpoint ?? null;
    if (!url) {
      continue;
    }

    actions.push({
      mode: action.mode,
      name: action.type === "open_purchase_link" ? "open_booksy_booking" : `${action.type}_${index + 1}`,
      type: action.type,
      url
    });
  }

  return actions;
}

function buildAiDiscovery(card, baseUrl) {
  const normalizedBaseUrl = baseUrl.replace(/\/$/, "");

  return {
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
  };
}

function main() {
  const { input, baseUrl, output, report } = parseArgs(process.argv.slice(2));

  if (!input) {
    usage();
  }

  const inputPath = path.resolve(root, input);
  const card = readJson(inputPath);
  const resolvedBaseUrl = getBaseUrl(card, baseUrl);
  const outputPath = getOutputPath(inputPath, output);
  const reportPath = getReportPath(outputPath, report);
  const manifest = buildAiDiscovery(card, resolvedBaseUrl);

  writeJson(outputPath, manifest);
  writeJson(reportPath, {
    input: path.relative(root, inputPath).replaceAll("\\", "/"),
    output: path.relative(root, outputPath).replaceAll("\\", "/"),
    checkedAt: new Date().toISOString(),
    role: "CREATE",
    summary: {
      canonicalUrl: manifest.canonicalUrl,
      actions: manifest.actions.length,
      allowSearchIndexing: manifest.visibility.allowSearchIndexing,
      allowAICrawlers: manifest.visibility.allowAICrawlers
    }
  });

  console.log(`PASS: generated ${path.relative(root, outputPath)}`);
  console.log(`REPORT: ${path.relative(root, reportPath)}`);
}

main();
