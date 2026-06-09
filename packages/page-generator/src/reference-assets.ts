import fs from "node:fs";
import path from "node:path";

export type SelectedAssets = {
  heroImage: string | null;
  galleryImages: string[];
  selectionNotes: string[];
};

type AssetCandidate = {
  absolutePath: string;
  name: string;
  relativeName: string;
  size: number;
  priority: number;
};

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

function isImageFile(fileName: string): boolean {
  return IMAGE_EXTENSIONS.has(path.extname(fileName).toLowerCase());
}

function getPriority(fileName: string): number {
  const normalized = fileName.toLowerCase();

  if (normalized.includes("biz-photo") || normalized.includes("booksy")) {
    return 400;
  }

  if (normalized.includes("instagram") || normalized.includes("_n.")) {
    return 250;
  }

  return 100;
}

function collectCandidates(referencesDir: string): AssetCandidate[] {
  return fs
    .readdirSync(referencesDir, { withFileTypes: true })
    .filter((entry: { isFile(): boolean; name: string }) => entry.isFile() && isImageFile(entry.name))
    .map((entry: { name: string }) => {
      const absolutePath = path.join(referencesDir, entry.name);
      const stat = fs.statSync(absolutePath);

      return {
        absolutePath,
        name: entry.name,
        relativeName: entry.name,
        size: stat.size,
        priority: getPriority(entry.name)
      };
    })
    .filter((candidate: AssetCandidate) => candidate.size >= 50_000);
}

export function selectReferenceAssets(referencesDir: string): SelectedAssets {
  const candidates = collectCandidates(referencesDir).sort((left, right) => {
    if (right.priority !== left.priority) {
      return right.priority - left.priority;
    }

    if (right.size !== left.size) {
      return right.size - left.size;
    }

    return left.name.localeCompare(right.name);
  });

  const hero = candidates[0] ?? null;
  const galleryImages = candidates
    .slice(1)
    .map((candidate) => candidate.relativeName)
    .slice(0, 8);

  return {
    heroImage: hero?.relativeName ?? null,
    galleryImages,
    selectionNotes: [
      "Prefer filenames containing 'biz-photo' or 'booksy' for the hero image.",
      "Prefer remaining larger images as gallery candidates.",
      "Filter out tiny assets below 50 KB to avoid icons/thumbnails.",
      "Do not require perfect classification in v1; record limitations instead."
    ]
  };
}
