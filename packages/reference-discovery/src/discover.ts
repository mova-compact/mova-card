import fs from "node:fs";
import path from "node:path";
import { classifyLink } from "./classify-link.js";
import { writeDiscoveryOutput } from "./output.js";
import { buildQuerySet } from "./search-plan.js";
import type { BusinessInput, DiscoverOptions, DiscoveryOutput, DiscoveredLink } from "./types.js";

function usage(): never {
  console.error(
    "Usage: node packages/reference-discovery/dist/discover.js --name <name> --category <category> --country <country> --city <city> --address <address> --out <dir>"
  );
  process.exit(1);
  throw new Error("Unreachable");
}

function parseArgs(argv: string[]): DiscoverOptions {
  const result: Partial<DiscoverOptions> = {};

  for (let index = 2; index < argv.length; index += 2) {
    const key = argv[index];
    const value = argv[index + 1];
    if (!key?.startsWith("--") || !value) {
      usage();
    }
    const normalizedKey = key.slice(2) as keyof DiscoverOptions;
    result[normalizedKey] = value as never;
  }

  if (!result.name || !result.category || !result.country || !result.city || !result.address || !result.out) {
    usage();
  }

  return result as DiscoverOptions;
}

function readSeedLinks(outputDir: string): string[] {
  const linkFilePath = path.join(outputDir, "link.md");
  if (!fs.existsSync(linkFilePath)) {
    return [];
  }

  const content = fs.readFileSync(linkFilePath, "utf8");
  const matches = content.match(/https?:\/\/\S+/g) ?? [];
  return Array.from(new Set(matches.map((value: string) => value.trim())));
}

function dedupeLinks(links: DiscoveredLink[]): DiscoveredLink[] {
  const seen = new Set<string>();
  const output: DiscoveredLink[] = [];

  for (const link of links) {
    if (seen.has(link.url)) {
      continue;
    }
    seen.add(link.url);
    output.push(link);
  }

  return output;
}

function buildNotFoundList(discoveredLinks: DiscoveredLink[]): string[] {
  const platforms = new Set(discoveredLinks.map((link) => link.platform));
  const checks = [
    ["Official website", "official_website"],
    ["Fresha", "Fresha"],
    ["TikTok", "TikTok"],
    ["YouTube", "YouTube"],
    ["LinkedIn", "LinkedIn"]
  ] as const;

  return checks
    .filter(([label, platform]) => !platforms.has(platform) && !platforms.has(label))
    .map(([label]) => label);
}

function buildBusinessInput(options: DiscoverOptions): BusinessInput {
  return {
    name: options.name,
    category: options.category,
    country: options.country,
    city: options.city,
    address: options.address
  };
}

function main(): void {
  const options = parseArgs(process.argv);
  const outputDir = path.resolve(process.cwd(), options.out);
  const business = buildBusinessInput(options);
  const existingUrls = readSeedLinks(outputDir);
  const querySet = buildQuerySet(business, existingUrls);
  const links = dedupeLinks(existingUrls.map((url) => classifyLink(url, business.name)));

  const output: DiscoveryOutput = {
    business,
    querySet,
    links,
    conflicts: [],
    notFound: buildNotFoundList(links),
    generatedAt: new Date().toISOString()
  };

  writeDiscoveryOutput(outputDir, output);
  console.log(`Reference discovery output written to ${outputDir}`);
}

main();
