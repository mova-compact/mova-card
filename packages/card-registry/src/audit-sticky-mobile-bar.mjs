import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("../../../", import.meta.url)));

function usage() {
  console.error(
    "Usage: node packages/card-registry/src/audit-sticky-mobile-bar.mjs <mova-card.json> <public-index.html> [--report <report.json>]"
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

function getPhone(card) {
  const candidates = [
    card?.links?.phone,
    typeof card?.metadata?.phone === "string" ? card.metadata.phone : null
  ];

  for (const candidate of candidates) {
    if (typeof candidate === "string" && candidate.trim()) {
      return candidate.trim();
    }
  }

  return null;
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
  const phone = getPhone(card);

  requireValue(html.includes('data-sticky-mobile-bar'), "sticky mobile bar must exist", errors);
  requireValue(html.includes('data-sticky-mobile-action="book"'), "sticky mobile bar must contain Book action", errors);
  requireValue(html.includes('data-sticky-mobile-action="map"') || html.includes('data-sticky-mobile-action="call"'), "sticky mobile bar must contain Map or Call action", errors);

  if (phone) {
    requireValue(html.includes('data-sticky-mobile-action="call"'), "sticky mobile bar must contain Call when phone exists", errors);
  } else if (html.includes('data-sticky-mobile-action="call"')) {
    errors.push("sticky mobile bar must not contain Call when no confirmed phone exists");
  }

  const report = {
    input: path.relative(root, cardPath).replaceAll("\\", "/"),
    html: path.relative(root, htmlPath).replaceAll("\\", "/"),
    checkedAt: new Date().toISOString(),
    role: "VERIFY",
    summary: {
      hasBook: html.includes('data-sticky-mobile-action="book"'),
      hasMap: html.includes('data-sticky-mobile-action="map"'),
      hasCall: html.includes('data-sticky-mobile-action="call"'),
      hasBar: html.includes('data-sticky-mobile-bar')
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
