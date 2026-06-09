import type { BusinessInput } from "./types.js";

function unique(items: string[]): string[] {
  const seen = new Set<string>();
  const output: string[] = [];

  for (const item of items) {
    if (!item || seen.has(item)) {
      continue;
    }
    seen.add(item);
    output.push(item);
  }

  return output;
}

function extractLocalityVariants(existingUrls: string[]): string[] {
  const variants = new Set<string>();

  for (const url of existingUrls) {
    const lowered = url.toLowerCase();
    if (lowered.includes("straszyn")) {
      variants.add("Straszyn");
    }
    if (lowered.includes("rotmanka")) {
      variants.add("Rotmanka");
    }
    if (lowered.includes("pruszcz-gdanski") || lowered.includes("pruszcz")) {
      variants.add("Pruszcz Gdański");
    }
  }

  return Array.from(variants);
}

export function buildQuerySet(business: BusinessInput, existingUrls: string[]): string[] {
  const variants = unique([business.city, ...extractLocalityVariants(existingUrls)]);
  const base = [
    `"${business.name}" "${business.city}"`,
    `"${business.name}" "${business.address}"`,
    `"${business.name}" Booksy`,
    `"${business.name}" Fresha`,
    `"${business.name}" Instagram`,
    `"${business.name}" Facebook`,
    `"${business.name}" Google Maps`,
    `"${business.name}" opinie`,
    `"${business.name}" cennik`,
    `"${business.name}" rezerwacja`,
    `"${business.name}" "${business.category}"`,
    `"${business.name}" "godziny otwarcia"`,
    `"${business.name}" "adres"`
  ];

  for (const variant of variants) {
    base.push(`"${business.name}" "${variant}"`);
  }

  return unique(base);
}
