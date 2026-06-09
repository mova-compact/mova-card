import fs from "node:fs";
import path from "node:path";
import { copyStaticArtifacts, resetOutputDirectory } from "./copy-static.js";
import {
  renderAiDiscoveryManifest,
  renderIndexHtml,
  renderManifest,
  renderRobotsTxt,
  renderSitemapXml,
  renderStyles
} from "./template.js";
import { selectReferenceAssets } from "./reference-assets.js";
import type { MovaCard } from "./types.js";

const DEFAULT_BASE_URL = "https://example.mova.cards";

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

function getJsonldPath(movaCardPath: string): string {
  return path.join(path.dirname(movaCardPath), "generated", "jsonld.json");
}

function getOpenapiPath(movaCardPath: string): string {
  return path.join(path.dirname(movaCardPath), "generated", "openapi.yaml");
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

  const movaCard = readJsonFile<MovaCard>(movaCardPath);
  const jsonld = fs.readFileSync(jsonldPath, "utf8");
  const selectedAssets = selectReferenceAssets(referencesDir);

  for (const warning of selectedAssets.warnings) {
    console.warn(warning);
  }

  resetOutputDirectory(outputDir);

  const copiedImages = copyStaticArtifacts({
    aiDiscoveryManifest: renderAiDiscoveryManifest(movaCard, baseUrlArg ?? getBaseUrl(movaCard)),
    movaCardPath,
    jsonldPath,
    openapiPath,
    referencesDir,
    outputDir,
    byRole: selectedAssets.byRole
  });

  const baseUrl = baseUrlArg ?? getBaseUrl(movaCard);

  writeTextFile(path.join(outputDir, "styles.css"), renderStyles());
  writeTextFile(
    path.join(outputDir, "index.html"),
    renderIndexHtml({
      baseUrl,
      byRole: selectedAssets.byRole,
      copiedImages,
      galleryImages: selectedAssets.galleryImages,
      jsonld,
      movaCard,
      openapiRelativeUrl: "/openapi.yaml",
      warnings: selectedAssets.warnings
    })
  );
  writeTextFile(path.join(outputDir, "robots.txt"), renderRobotsTxt(baseUrl));
  writeTextFile(path.join(outputDir, "sitemap.xml"), renderSitemapXml(baseUrl));
  writeTextFile(path.join(outputDir, "manifest.json"), renderManifest(movaCard));

  console.log(`Generated page output in ${outputDir}`);
}

main();
