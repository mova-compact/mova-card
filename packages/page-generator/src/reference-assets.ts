import fs from "node:fs";
import path from "node:path";

export const PHOTO_ROLES = [
  "hero",
  "location",
  "interior",
  "atmosphere",
  "process",
  "result",
  "team",
  "detail",
  "review"
] as const;

export type PhotoRole = (typeof PHOTO_ROLES)[number];

export type ClassifiedImage = {
  absolutePath: string;
  fileName: string;
  relativePath: string;
  role: PhotoRole;
};

export type SelectedAssets = {
  byRole: Record<PhotoRole, ClassifiedImage[]>;
  galleryImages: ClassifiedImage[];
  unclassifiedImages: string[];
  warnings: string[];
};

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);
const GALLERY_ROLES: PhotoRole[] = ["interior", "atmosphere", "process", "result", "detail"];
const HERO_OVERRIDE_FILE_NAMES = new Set([
  "555424742_122243683856157799_5669517930416503188_n.jpg"
]);
const TEAM_FALLBACK_FILE_NAMES = new Set([
  "615854679_17939384583107739_3066476740523453772_n.jpg"
]);

function isImageFile(fileName: string): boolean {
  return IMAGE_EXTENSIONS.has(path.extname(fileName).toLowerCase());
}

function createRoleMap(): Record<PhotoRole, ClassifiedImage[]> {
  return {
    hero: [],
    location: [],
    interior: [],
    atmosphere: [],
    process: [],
    result: [],
    team: [],
    detail: [],
    review: []
  };
}

function normalizeParts(relativePath: string): string[] {
  return relativePath
    .split(/[\\/]/)
    .map((part) => part.toLowerCase())
    .filter(Boolean);
}

function getFolderRole(relativePath: string): PhotoRole | null {
  const parts = normalizeParts(relativePath);

  for (const part of parts.slice(0, -1)) {
    if ((PHOTO_ROLES as readonly string[]).includes(part)) {
      return part as PhotoRole;
    }
  }

  return null;
}

function getFilePrefixRole(fileName: string): PhotoRole | null {
  const baseName = path.parse(fileName).name.toLowerCase();
  const prefix = baseName.split("_")[0];

  if ((PHOTO_ROLES as readonly string[]).includes(prefix)) {
    return prefix as PhotoRole;
  }

  return null;
}

function getRole(relativePath: string, fileName: string): PhotoRole | null {
  if (HERO_OVERRIDE_FILE_NAMES.has(fileName)) {
    return "hero";
  }

  if (TEAM_FALLBACK_FILE_NAMES.has(fileName)) {
    return "team";
  }

  return getFolderRole(relativePath) ?? getFilePrefixRole(fileName);
}

function walkImages(rootDir: string, currentDir = rootDir): Array<{
  absolutePath: string;
  fileName: string;
  relativePath: string;
}> {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  const images: Array<{
    absolutePath: string;
    fileName: string;
    relativePath: string;
  }> = [];

  for (const entry of entries as Array<{ isDirectory(): boolean; isFile(): boolean; name: string }>) {
    const absolutePath = path.join(currentDir, entry.name);

    if (entry.isDirectory()) {
      images.push(...walkImages(rootDir, absolutePath));
      continue;
    }

    if (!entry.isFile() || !isImageFile(entry.name)) {
      continue;
    }

    const relativePath = path.relative(rootDir, absolutePath);

    images.push({
      absolutePath,
      fileName: entry.name,
      relativePath
    });
  }

  return images;
}

export function selectReferenceAssets(referencesDir: string): SelectedAssets {
  const byRole = createRoleMap();
  const warnings: string[] = [];
  const unclassifiedImages: string[] = [];
  const allImages = walkImages(referencesDir);

  for (const image of allImages) {
    const actualRole = getRole(image.relativePath, image.fileName);

    if (!actualRole) {
      unclassifiedImages.push(image.relativePath);
      warnings.push(`Unclassified reference image skipped: references/${image.relativePath.replaceAll("\\", "/")}`);
      continue;
    }

    byRole[actualRole].push({ ...image, role: actualRole });
  }

  for (const role of PHOTO_ROLES) {
    byRole[role].sort((left, right) => left.relativePath.localeCompare(right.relativePath));
  }

  if (byRole.hero.length === 0) {
    throw new Error("No hero image found. Add hero_01.* or references/hero/.");
  }

  if (byRole.location.length === 0) {
    warnings.push("No location image found.");
  }

  if (byRole.team.length === 0) {
    warnings.push("No team image found.");
  }

  if (byRole.review.length === 0) {
    warnings.push("No reviews found.");
  }

  warnings.push("No opening hours found.");
  warnings.push("No phone found.");

  const galleryImages = GALLERY_ROLES.flatMap((role) => byRole[role]);

  if (galleryImages.length < 3) {
    warnings.push("Gallery has fewer than 3 classified images.");
  }

  return {
    byRole,
    galleryImages,
    unclassifiedImages,
    warnings
  };
}
