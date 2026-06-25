import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("../../../", import.meta.url)));

function usage() {
  console.error(
    "Usage: node packages/card-registry/src/audit-indexing-pack.mjs <public-dir> [--base-url <url>] [--report <report.json>]"
  );
  process.exit(1);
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

function findGoogleVerificationFile(publicDir) {
  return fs.readdirSync(publicDir, { withFileTypes: true })
    .find((entry) => entry.isFile() && /^google[a-z0-9]+\.html$/i.test(entry.name));
}

function main() {
  const args = process.argv.slice(2);
  const publicDirArg = args[0];
  if (!publicDirArg) {
    usage();
  }

  let baseUrl = null;
  let reportPath = null;
  for (let index = 1; index < args.length; index += 1) {
    if (args[index] === "--base-url") {
      baseUrl = args[index + 1] ?? null;
      index += 1;
      continue;
    }

    if (args[index] === "--report") {
      reportPath = args[index + 1] ?? null;
      index += 1;
      continue;
    }

    usage();
  }

  const publicDir = path.resolve(root, publicDirArg);
  const robotsPath = path.join(publicDir, "robots.txt");
  const sitemapPath = path.join(publicDir, "sitemap.xml");
  const indexPath = path.join(publicDir, "index.html");
  const robots = readText(robotsPath);
  const sitemap = readText(sitemapPath);
  const indexHtml = readText(indexPath);
  const errors = [];
  const warnings = [];
  const normalizedBaseUrl = baseUrl ? baseUrl.replace(/\/$/, "") : null;
  const googleVerification = findGoogleVerificationFile(publicDir);

  requireValue(robots.includes("Allow: /"), "robots.txt must allow crawling", errors);

  if (normalizedBaseUrl) {
    requireValue(robots.includes(`${normalizedBaseUrl}/sitemap.xml`), "robots.txt must point to canonical sitemap URL", errors);
    requireValue(sitemap.includes(`${normalizedBaseUrl}/`), "sitemap.xml must contain canonical deployed URL", errors);
    requireValue(indexHtml.includes(`rel=\"canonical\" href=\"${normalizedBaseUrl}/\"`) || indexHtml.includes(`rel="canonical" href="${normalizedBaseUrl}/"`), "index.html must expose canonical URL for the deployed domain", errors);
  } else {
    warnings.push("base URL not provided; canonical URL checks were skipped");
  }

  requireValue(/<meta name="robots" content="index,follow">/i.test(indexHtml), "index.html must expose index,follow robots meta", errors);
  requireValue(Boolean(googleVerification), "Google verification file must be present in public output", errors);

  if (!googleVerification) {
    warnings.push("Google Search Console verification cannot proceed without a verification file");
  } else {
    warnings.push("Google Search Console visibility must be confirmed externally; local audit only verifies file presence");
  }

  const report = {
    publicDir: path.relative(root, publicDir).replaceAll("\\", "/"),
    checkedAt: new Date().toISOString(),
    role: "VERIFY",
    summary: {
      robotsAllowsCrawling: robots.includes("Allow: /"),
      robotsHasSitemap: normalizedBaseUrl ? robots.includes(`${normalizedBaseUrl}/sitemap.xml`) : null,
      sitemapHasCanonicalUrl: normalizedBaseUrl ? sitemap.includes(`${normalizedBaseUrl}/`) : null,
      canonicalLinkPresent: normalizedBaseUrl ? (indexHtml.includes(`rel=\"canonical\" href=\"${normalizedBaseUrl}/\"`) || indexHtml.includes(`rel="canonical" href="${normalizedBaseUrl}/"`)) : null,
      googleVerificationFile: googleVerification?.name ?? null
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
