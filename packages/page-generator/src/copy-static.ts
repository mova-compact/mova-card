import fs, { type Dirent } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { ClassifiedImage, PhotoRole } from "./reference-assets.js";

export type StaticCopyInput = {
  aiDiscoveryPath: string;
  movaCardPath: string;
  jsonldPath: string;
  robotsPath: string;
  sitemapPath: string;
  openapiPath: string;
  referencesDir: string;
  outputDir: string;
  byRole: Record<PhotoRole, ClassifiedImage[]>;
};

const packageRoot = path.resolve(fileURLToPath(new URL("../", import.meta.url)));
const staticRoot = path.join(packageRoot, "static");

function ensureDir(dirPath: string): void {
  fs.mkdirSync(dirPath, { recursive: true });
}

function copyFile(source: string, destination: string): void {
  ensureDir(path.dirname(destination));
  fs.copyFileSync(source, destination);
}

function sanitizeCssBundle(filePath: string): void {
  if (!fs.existsSync(filePath)) {
    return;
  }

  const content = fs.readFileSync(filePath, "utf8");
  const sanitized = content.replace(/^@import url\([^)]+\);/, "");
  fs.writeFileSync(filePath, sanitized, "utf8");
}

export function resetOutputDirectory(outputDir: string): void {
  fs.rmSync(outputDir, { recursive: true, force: true });
  ensureDir(outputDir);
}

function copyDirectory(sourceDir: string, destinationDir: string): void {
  ensureDir(destinationDir);

  for (const entry of fs.readdirSync(sourceDir, { withFileTypes: true })) {
    const sourcePath = path.join(sourceDir, entry.name);
    const destinationPath = path.join(destinationDir, entry.name);

    if (entry.isDirectory()) {
      copyDirectory(sourcePath, destinationPath);
      continue;
    }

    if (entry.isFile()) {
      copyFile(sourcePath, destinationPath);
    }
  }
}

export function preserveGoogleVerificationFiles(outputDir: string): Array<{
  fileName: string;
  content: string;
}> {
  if (!fs.existsSync(outputDir)) {
    return [];
  }

  return fs
    .readdirSync(outputDir, { withFileTypes: true })
    .filter((entry: Dirent) => entry.isFile() && /^google[a-z0-9]+\.html$/i.test(entry.name))
    .map((entry: Dirent) => ({
      fileName: entry.name,
      content: fs.readFileSync(path.join(outputDir, entry.name), "utf8")
    }));
}

export function restoreGoogleVerificationFiles(
  outputDir: string,
  files: Array<{
    fileName: string;
    content: string;
  }>
): void {
  for (const file of files) {
    fs.writeFileSync(path.join(outputDir, file.fileName), file.content, "utf8");
  }
}

export function copyBusinessTemplateSkeleton(templateDir: string, outputDir: string): void {
  ensureDir(path.join(outputDir, "assets", "css"));
  ensureDir(path.join(outputDir, "assets", "js"));
  ensureDir(path.join(outputDir, "assets", "images", "favicon"));
  ensureDir(path.join(outputDir, "components"));

  copyFile(path.join(templateDir, "assets", "css", "output.css"), path.join(outputDir, "assets", "css", "output.css"));
  sanitizeCssBundle(path.join(outputDir, "assets", "css", "output.css"));
  copyDirectory(
    path.join(templateDir, "assets", "images", "favicon"),
    path.join(outputDir, "assets", "images", "favicon")
  );
  copyFile(path.join(staticRoot, "component-loader.js"), path.join(outputDir, "assets", "js", "component-loader.js"));
  copyFile(path.join(staticRoot, "global.js"), path.join(outputDir, "assets", "js", "global.js"));
}

export function copyStaticArtifacts(input: StaticCopyInput): string[] {
  const copiedAssets: string[] = [];
  const imagesOutputDir = path.join(input.outputDir, "assets", "images");

  ensureDir(imagesOutputDir);

  copyFile(input.movaCardPath, path.join(input.outputDir, "mova-card.json"));
  copyFile(input.movaCardPath, path.join(input.outputDir, ".well-known", "mova-card.json"));
  copyFile(input.jsonldPath, path.join(input.outputDir, "jsonld.json"));
  copyFile(input.openapiPath, path.join(input.outputDir, "openapi.yaml"));
  copyFile(input.robotsPath, path.join(input.outputDir, "robots.txt"));
  copyFile(input.sitemapPath, path.join(input.outputDir, "sitemap.xml"));
  copyFile(input.aiDiscoveryPath, path.join(input.outputDir, "ai-discovery.json"));

  const imageNames = Array.from(
    new Set(
      Object.values(input.byRole)
        .flat()
        .map((image) => image.relativePath)
    )
  );

  for (const imageName of imageNames as string[]) {
    const source = path.join(input.referencesDir, imageName);
    const destination = path.join(imagesOutputDir, path.basename(imageName));
    copyFile(source, destination);
    copiedAssets.push(path.basename(imageName));
  }

  return copiedAssets;
}

export function enforceCleanRoomOutput(outputDir: string): void {
  const forbiddenTargets = [
    path.join(outputDir, "pages"),
    path.join(outputDir, "assets", "icon"),
    path.join(outputDir, "components", "loader.html"),
    path.join(outputDir, "assets", "js", "barbers.js"),
    path.join(outputDir, "assets", "js", "booking.js"),
    path.join(outputDir, "assets", "js", "contact.js"),
    path.join(outputDir, "assets", "js", "gallery.js"),
    path.join(outputDir, "assets", "js", "index.js"),
    path.join(outputDir, "assets", "js", "services.js"),
    path.join(outputDir, "assets", "css", "barbers.css"),
    path.join(outputDir, "assets", "css", "booking.css"),
    path.join(outputDir, "assets", "css", "contact.css"),
    path.join(outputDir, "assets", "css", "gallery.css"),
    path.join(outputDir, "assets", "css", "services.css"),
    path.join(outputDir, "assets", "css", "global.css")
  ];

  for (const target of forbiddenTargets) {
    fs.rmSync(target, { recursive: true, force: true });
  }
}
