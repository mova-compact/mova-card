import fs from "node:fs";
import path from "node:path";

export type StaticCopyInput = {
  movaCardPath: string;
  jsonldPath: string;
  openapiPath: string;
  referencesDir: string;
  outputDir: string;
  heroImage: string | null;
  galleryImages: string[];
};

function ensureDir(dirPath: string): void {
  fs.mkdirSync(dirPath, { recursive: true });
}

function copyFile(source: string, destination: string): void {
  ensureDir(path.dirname(destination));
  fs.copyFileSync(source, destination);
}

export function resetOutputDirectory(outputDir: string): void {
  fs.rmSync(outputDir, { recursive: true, force: true });
  ensureDir(outputDir);
}

export function copyStaticArtifacts(input: StaticCopyInput): string[] {
  const copiedAssets: string[] = [];
  const imagesOutputDir = path.join(input.outputDir, "assets", "images");

  ensureDir(imagesOutputDir);

  copyFile(input.movaCardPath, path.join(input.outputDir, "mova-card.json"));
  copyFile(input.jsonldPath, path.join(input.outputDir, "jsonld.json"));
  copyFile(input.openapiPath, path.join(input.outputDir, "openapi.yaml"));

  const imageNames = [input.heroImage, ...input.galleryImages].filter(
    (value): value is string => Boolean(value)
  );

  for (const imageName of imageNames) {
    const source = path.join(input.referencesDir, imageName);
    const destination = path.join(imagesOutputDir, imageName);
    copyFile(source, destination);
    copiedAssets.push(imageName);
  }

  return copiedAssets;
}
