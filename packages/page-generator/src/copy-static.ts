import fs from "node:fs";
import path from "node:path";
import type { ClassifiedImage, PhotoRole } from "./reference-assets.js";

export type StaticCopyInput = {
  aiDiscoveryManifest: string;
  movaCardPath: string;
  jsonldPath: string;
  openapiPath: string;
  referencesDir: string;
  outputDir: string;
  byRole: Record<PhotoRole, ClassifiedImage[]>;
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
  copyFile(input.movaCardPath, path.join(input.outputDir, ".well-known", "mova-card.json"));
  copyFile(input.jsonldPath, path.join(input.outputDir, "jsonld.json"));
  copyFile(input.openapiPath, path.join(input.outputDir, "openapi.yaml"));
  fs.writeFileSync(path.join(input.outputDir, "ai-discovery.json"), input.aiDiscoveryManifest, "utf8");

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
