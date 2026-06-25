import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import {
  copyBusinessTemplateSkeleton,
  copyStaticArtifacts,
  enforceCleanRoomOutput,
  preserveGoogleVerificationFiles,
  resetOutputDirectory,
  restoreGoogleVerificationFiles
} from "./copy-static.js";
import {
  renderBusinessFirstFooter,
  renderBusinessFirstIndex,
  renderBusinessFirstNavbar,
  renderBusinessFirstOverrides
} from "./business-first-template.js";
import { selectReferenceAssets } from "./reference-assets.js";
import type { MovaCard } from "./types.js";

const DEFAULT_BASE_URL = "https://example.mova.cards";
const DEFAULT_TEMPLATE_DIR = "шаблон/OBX-Haircut-Salon-template";

function usage(): never {
  console.error(
    "Usage: node packages/page-generator/dist/generate-page.js <mova-card.json> <references-dir> <output-dir> [base-url]"
  );
  process.exit(1);
  throw new Error("Unreachable");
}

function readJsonFile<T>(filePath: string): T {
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as T;
}

function writeTextFile(filePath: string, content: string): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, "utf8");
}

function sanitizeIndexHtml(content: string): string {
  return content
    .replace(/\s*<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/gsap@[^"]+" defer><\/script>/g, "")
    .replace(/\s*<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/@studio-freight\/lenis@[^"]+" defer><\/script>/g, "")
    .replace(/\s*<div data-component-src="components\/loader\.html"><\/div>/g, "");
}

function optimizeOutputImages(outputDir: string): void {
  const scriptPath = path.resolve(process.cwd(), "packages/page-generator/static/optimize-images.py");
  const imagesDir = path.join(outputDir, "assets", "images");
  const result = spawnSync("python", [scriptPath, imagesDir], {
    stdio: "pipe",
    encoding: "utf8"
  });

  if (result.status !== 0) {
    throw new Error(`Image optimization failed: ${result.stderr || result.stdout || "unknown error"}`);
  }
}

function getBrandThemePath(referencesDir: string): string {
  return path.join(referencesDir, "brand-theme.json");
}

function readBrandTheme(referencesDir: string): Record<string, string> {
  const filePath = getBrandThemePath(referencesDir);

  if (!fs.existsSync(filePath)) {
    return {};
  }

  return readJsonFile<Record<string, string>>(filePath);
}

function buildBusinessFirstManifest(card: MovaCard, brandTheme: Record<string, string>): string {
  return JSON.stringify(
    {
      name: card.business.name,
      short_name: card.business.name,
      start_url: "/",
      display: "standalone",
      background_color: brandTheme.footerBackground ?? "#111317",
      theme_color: brandTheme.accentText ?? "#0f7b84"
    },
    null,
    2
  );
}

function getJsonldPath(movaCardPath: string): string {
  return path.join(path.dirname(movaCardPath), "generated", "jsonld.json");
}

function getOpenapiPath(movaCardPath: string): string {
  return path.join(path.dirname(movaCardPath), "generated", "openapi.yaml");
}

function getAiDiscoveryPath(movaCardPath: string): string {
  return path.join(path.dirname(movaCardPath), "generated", "ai-discovery.json");
}

function getIndexingDir(movaCardPath: string): string {
  return path.join(path.dirname(movaCardPath), "generated", "indexing");
}

function getBaseUrl(card: MovaCard): string {
  const fromCard = card.links?.movaCard;
  if (fromCard) {
    try {
      return new URL(fromCard).origin;
    } catch {
      return DEFAULT_BASE_URL;
    }
  }

  return DEFAULT_BASE_URL;
}

function main(): void {
  const [, , movaCardArg, referencesArg, outputArg, baseUrlArg] = process.argv;
  if (!movaCardArg || !referencesArg || !outputArg) {
    usage();
  }

  const cwd = process.cwd();
  const movaCardPath = path.resolve(cwd, movaCardArg);
  const referencesDir = path.resolve(cwd, referencesArg);
  const outputDir = path.resolve(cwd, outputArg);
  const jsonldPath = getJsonldPath(movaCardPath);
  const openapiPath = getOpenapiPath(movaCardPath);
  const aiDiscoveryPath = getAiDiscoveryPath(movaCardPath);
  const indexingDir = getIndexingDir(movaCardPath);
  const robotsPath = path.join(indexingDir, "robots.txt");
  const sitemapPath = path.join(indexingDir, "sitemap.xml");
  const templateDir = path.resolve(cwd, DEFAULT_TEMPLATE_DIR);

  const movaCard = readJsonFile<MovaCard>(movaCardPath);
  const jsonld = fs.readFileSync(jsonldPath, "utf8");
  const brandTheme = readBrandTheme(referencesDir);
  const selectedAssets = selectReferenceAssets(referencesDir);
  const preservedVerificationFiles = preserveGoogleVerificationFiles(outputDir);

  for (const warning of selectedAssets.warnings) {
    console.warn(warning);
  }

  resetOutputDirectory(outputDir);
  copyBusinessTemplateSkeleton(templateDir, outputDir);

  copyStaticArtifacts({
    aiDiscoveryPath,
    movaCardPath,
    jsonldPath,
    openapiPath,
    robotsPath,
    sitemapPath,
    referencesDir,
    outputDir,
    byRole: selectedAssets.byRole
  });

  const baseUrl = baseUrlArg ?? getBaseUrl(movaCard);

  writeTextFile(path.join(outputDir, "assets", "css", "mova-overrides.css"), renderBusinessFirstOverrides(brandTheme));
  writeTextFile(path.join(outputDir, "components", "navbar.html"), renderBusinessFirstNavbar(movaCard, brandTheme));
  writeTextFile(path.join(outputDir, "components", "footer.html"), renderBusinessFirstFooter(movaCard, brandTheme));
  writeTextFile(
    path.join(outputDir, "index.html"),
    sanitizeIndexHtml(renderBusinessFirstIndex({
      baseUrl,
      byRole: selectedAssets.byRole,
      galleryImages: selectedAssets.galleryImages,
      brandTheme,
      jsonld,
      movaCard,
      warnings: selectedAssets.warnings
    }))
  );
  writeTextFile(path.join(outputDir, "manifest.json"), buildBusinessFirstManifest(movaCard, brandTheme));
  enforceCleanRoomOutput(outputDir);
  optimizeOutputImages(outputDir);
  restoreGoogleVerificationFiles(outputDir, preservedVerificationFiles);

  console.log(`Generated page output in ${outputDir}`);
}

main();
