import fs from "node:fs";
import path from "node:path";
import type { DiscoveryOutput, DiscoveredLink } from "./types.js";

function ensureDir(dirPath: string): void {
  fs.mkdirSync(dirPath, { recursive: true });
}

function groupLinksByConfidence(links: DiscoveredLink[], confidence: "high" | "medium" | "low"): DiscoveredLink[] {
  return links.filter((link) => link.confidence === confidence && link.status !== "ignored");
}

function groupLinksByType(links: DiscoveredLink[], type: string): DiscoveredLink[] {
  return links.filter((link) => link.type === type);
}

function renderLinkList(links: DiscoveredLink[]): string {
  return links
    .map((link) => `- ${link.platform}: ${link.url}`)
    .join("\n");
}

export function writeDiscoveryOutput(outputDir: string, output: DiscoveryOutput): void {
  ensureDir(outputDir);
  fs.writeFileSync(
    path.join(outputDir, "reference-links.json"),
    JSON.stringify(output, null, 2),
    "utf8"
  );

  const high = groupLinksByConfidence(output.links, "high");
  const medium = groupLinksByConfidence(output.links, "medium");
  const weak = groupLinksByConfidence(output.links, "low");
  const booking = groupLinksByType(high, "booking_platform");
  const maps = groupLinksByType(high, "google_maps");
  const social = groupLinksByType(high, "social_profile");

  const markdown = `# Reference Links

## Business

- Name: ${output.business.name}
- Category: ${output.business.category}
- Country: ${output.business.country}
- City: ${output.business.city}
- Address: ${output.business.address}

## High confidence

### Booking

${booking.length > 0 ? renderLinkList(booking) : "- none"}

### Maps

${maps.length > 0 ? renderLinkList(maps) : "- none"}

### Social

${social.length > 0 ? renderLinkList(social) : "- none"}

## Medium confidence

${medium.length > 0 ? renderLinkList(medium) : "- none"}

## Weak candidates

${weak.length > 0 ? renderLinkList(weak) : "- none"}

## Conflicts

${output.conflicts.length > 0 ? output.conflicts.map((item) => `- ${item}`).join("\n") : "- none"}

## Not found

${output.notFound.length > 0 ? output.notFound.map((item) => `- ${item}`).join("\n") : "- none"}
`;

  fs.writeFileSync(path.join(outputDir, "link.md"), markdown, "utf8");
}
