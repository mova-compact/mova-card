import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import lighthouse from "lighthouse";
import * as chromeLauncher from "chrome-launcher";

function usage() {
  console.error("Usage: node packages/card-registry/src/audit-mobile-performance.mjs <public-dir> [--report <path>]");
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

  if (positional.length < 1) {
    usage();
  }

  return {
    publicDir: positional[0],
    reportPath
  };
}

function getMimeType(filePath) {
  const extension = path.extname(filePath).toLowerCase();
  const map = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".yaml": "text/yaml; charset=utf-8",
    ".xml": "application/xml; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".ico": "image/x-icon"
  };

  return map[extension] ?? "application/octet-stream";
}

function startStaticServer(publicDir) {
  return new Promise((resolve) => {
    const server = http.createServer((request, response) => {
      const urlPath = new URL(request.url ?? "/", "http://127.0.0.1").pathname;
      const safePath = decodeURIComponent(urlPath === "/" ? "/index.html" : urlPath);
      const filePath = path.join(publicDir, safePath.replace(/^\/+/, ""));

      if (!filePath.startsWith(path.resolve(publicDir))) {
        response.writeHead(403);
        response.end("Forbidden");
        return;
      }

      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        response.writeHead(404);
        response.end("Not found");
        return;
      }

      response.writeHead(200, {
        "Content-Type": getMimeType(filePath),
        "Cache-Control": "no-store"
      });
      response.end(fs.readFileSync(filePath));
    });

    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      resolve({
        server,
        port: typeof address === "object" && address ? address.port : 0
      });
    });
  });
}

function closeServer(server) {
  return new Promise((resolve) => server.close(() => resolve()));
}

function detectChromePath() {
  const candidates = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  throw new Error("Chrome or Edge executable not found for Lighthouse.");
}

async function runLighthouse(url, chromePath, outputPath) {
  const chrome = await chromeLauncher.launch({
    chromePath,
    chromeFlags: ["--headless=new", "--no-sandbox", "--disable-gpu"]
  });

  try {
    const runnerResult = await lighthouse(url, {
      logLevel: "error",
      output: "json",
      onlyCategories: ["performance"],
      formFactor: "mobile",
      throttlingMethod: "simulate",
      port: chrome.port
    });

    if (!runnerResult?.lhr) {
      throw new Error("Lighthouse returned no result object.");
    }

    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, JSON.stringify(runnerResult.lhr, null, 2), "utf8");
  } finally {
    await chrome.kill();
  }
}

function parseMetricSeconds(displayValue) {
  if (!displayValue) {
    return null;
  }

  const normalized = displayValue.replace(",", ".").replace(/\s/g, "");
  const match = normalized.match(/([\d.]+)s/);
  return match ? Number(match[1]) : null;
}

function collectLargestImages(imagesDir) {
  if (!fs.existsSync(imagesDir)) {
    return [];
  }

  return fs
    .readdirSync(imagesDir, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => ({
      name: entry.name,
      size: fs.statSync(path.join(imagesDir, entry.name)).size
    }))
    .sort((left, right) => right.size - left.size)
    .slice(0, 8);
}

async function main() {
  const { publicDir, reportPath } = parseArgs(process.argv.slice(2));
  const absolutePublicDir = path.resolve(publicDir);
  const indexPath = path.join(absolutePublicDir, "index.html");
  const html = fs.readFileSync(indexPath, "utf8");
  const lighthouseRawPath = reportPath
    ? path.join(path.dirname(path.resolve(reportPath)), "lighthouse-mobile.raw.json")
    : path.join(absolutePublicDir, "..", "..", "generated", "lighthouse-mobile.raw.json");

  const { server, port } = await startStaticServer(absolutePublicDir);

  try {
    const chromePath = detectChromePath();
    const url = `http://127.0.0.1:${port}/`;
    await runLighthouse(url, chromePath, lighthouseRawPath);

    const lighthouse = JSON.parse(fs.readFileSync(lighthouseRawPath, "utf8"));
    const audits = lighthouse.audits;
    const performance = lighthouse.categories.performance.score ?? 0;
    const lcpSeconds = parseMetricSeconds(audits["largest-contentful-paint"]?.displayValue);
    const externalScripts = [...html.matchAll(/<script[^>]*src="(https?:\/\/[^"]+)"/g)].map((match) => match[1]);
    const lazyImages = [...html.matchAll(/<img[^>]*loading="lazy"/g)].length;
    const fontAsync =
      /rel="preload" as="style" href="https:\/\/fonts\.googleapis\.com/.test(html) &&
      /rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^"]+" media="print" onload="this\.media='all'"/.test(html);
    const largestImages = collectLargestImages(path.join(absolutePublicDir, "assets", "images"));

    const errors = [];
    const warnings = [];

    if (performance < 0.8) {
      errors.push("mobile Lighthouse performance score must be at least 0.80");
    }

    if (lcpSeconds !== null && lcpSeconds > 5) {
      errors.push("mobile LCP must stay at or below 5.0s");
    }

    if (!fontAsync) {
      errors.push("font loading must use non-blocking async pattern");
    }

    if (externalScripts.length > 0) {
      errors.push("no external script tags should remain in the mobile bundle");
    }

    if (lazyImages < 3) {
      warnings.push("Expected at least 3 lazy-loaded images in the lower page sections.");
    }

    if (largestImages[0] && largestImages[0].size > 180_000) {
      warnings.push("Largest rendered image still exceeds 180 KiB.");
    }

    const report = {
      publicDir,
      checkedAt: new Date().toISOString(),
      role: "VERIFY",
      summary: {
        performance,
        fcp: audits["first-contentful-paint"]?.displayValue ?? null,
        lcp: audits["largest-contentful-paint"]?.displayValue ?? null,
        tbt: audits["total-blocking-time"]?.displayValue ?? null,
        cls: audits["cumulative-layout-shift"]?.displayValue ?? null,
        speedIndex: audits["speed-index"]?.displayValue ?? null,
        renderBlocking: audits["render-blocking-resources"]?.displayValue ?? null,
        lazyImages,
        externalScriptCount: externalScripts.length,
        fontAsync
      },
      topImageFiles: largestImages,
      warnings,
      errors
    };

    const output = JSON.stringify(report, null, 2);

    if (reportPath) {
      fs.mkdirSync(path.dirname(path.resolve(reportPath)), { recursive: true });
      fs.writeFileSync(path.resolve(reportPath), output, "utf8");
    }

    console.log(output);

    if (errors.length > 0) {
      process.exitCode = 1;
    }
  } finally {
    await closeServer(server);
  }
}

await main();
