import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("../../../", import.meta.url)));
const DEFAULT_BASE_URL = "https://example.mova.cards";

function usage() {
  console.error(
    "Usage: node packages/card-registry/src/generate-indexing-pack.mjs <mova-card.json> [--base-url <url>] [--out-dir <dir>] [--report <report.json>]"
  );
  process.exit(1);
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function writeText(filePath, value) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, value, "utf8");
}

function writeJson(filePath, value) {
  writeText(filePath, `${JSON.stringify(value, null, 2)}\n`);
}

function parseArgs(argv) {
  const args = {
    input: null,
    baseUrl: null,
    outDir: null,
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

    if (value === "--out-dir") {
      args.outDir = argv[index + 1] ?? null;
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

function getOutDir(inputPath, explicitOutDir) {
  if (explicitOutDir) {
    return path.resolve(root, explicitOutDir);
  }

  return path.join(path.dirname(inputPath), "generated", "indexing");
}

function getReportPath(outDir, explicitReport) {
  if (explicitReport) {
    return path.resolve(root, explicitReport);
  }

  return path.join(path.dirname(outDir), "indexing-pack-report.json");
}

function renderRobotsTxt(baseUrl) {
  return `User-agent: *\nAllow: /\n\nSitemap: ${baseUrl.replace(/\/$/, "")}/sitemap.xml\n`;
}

function renderSitemapXml(baseUrl) {
  const normalizedBaseUrl = baseUrl.replace(/\/$/, "");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${normalizedBaseUrl}/</loc>\n  </url>\n</urlset>\n`;
}

function main() {
  const { input, baseUrl, outDir, report } = parseArgs(process.argv.slice(2));
  if (!input) {
    usage();
  }

  const inputPath = path.resolve(root, input);
  const card = readJson(inputPath);
  const resolvedBaseUrl = getBaseUrl(card, baseUrl);
  const targetDir = getOutDir(inputPath, outDir);
  const reportPath = getReportPath(targetDir, report);

  writeText(path.join(targetDir, "robots.txt"), renderRobotsTxt(resolvedBaseUrl));
  writeText(path.join(targetDir, "sitemap.xml"), renderSitemapXml(resolvedBaseUrl));
  writeJson(reportPath, {
    input: path.relative(root, inputPath).replaceAll("\\", "/"),
    outputDir: path.relative(root, targetDir).replaceAll("\\", "/"),
    checkedAt: new Date().toISOString(),
    role: "CREATE",
    summary: {
      canonicalUrl: `${resolvedBaseUrl.replace(/\/$/, "")}/`,
      writesRobots: true,
      writesSitemap: true
    }
  });

  console.log(`PASS: generated indexing pack in ${path.relative(root, targetDir)}`);
  console.log(`REPORT: ${path.relative(root, reportPath)}`);
}

main();
