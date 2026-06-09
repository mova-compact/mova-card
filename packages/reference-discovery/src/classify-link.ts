import type { Confidence, DiscoveredLink, LinkStatus, LinkType } from "./types.js";

type PlatformRule = {
  matchers: string[];
  platform: string;
  type: LinkType;
  confidence: Confidence;
  status: LinkStatus;
};

const PLATFORM_RULES: PlatformRule[] = [
  { matchers: ["booksy.com"], platform: "Booksy", type: "booking_platform", confidence: "high", status: "candidate" },
  { matchers: ["fresha.com"], platform: "Fresha", type: "booking_platform", confidence: "medium", status: "candidate" },
  { matchers: ["google.com", "google.", "share.google"], platform: "Google Maps", type: "google_maps", confidence: "high", status: "candidate" },
  { matchers: ["facebook.com"], platform: "Facebook", type: "social_profile", confidence: "high", status: "candidate" },
  { matchers: ["instagram.com"], platform: "Instagram", type: "social_profile", confidence: "high", status: "candidate" },
  { matchers: ["tiktok.com"], platform: "TikTok", type: "social_profile", confidence: "medium", status: "weak_candidate" },
  { matchers: ["youtube.com", "youtu.be"], platform: "YouTube", type: "social_profile", confidence: "medium", status: "weak_candidate" },
  { matchers: ["linkedin.com"], platform: "LinkedIn", type: "social_profile", confidence: "medium", status: "weak_candidate" },
  { matchers: ["tripadvisor."], platform: "Tripadvisor", type: "review_platform", confidence: "medium", status: "weak_candidate" },
  { matchers: ["yelp."], platform: "Yelp", type: "review_platform", confidence: "medium", status: "weak_candidate" },
  { matchers: ["panoramafirm.pl"], platform: "Panorama Firm", type: "business_directory", confidence: "medium", status: "weak_candidate" },
  { matchers: ["pkt.pl"], platform: "pkt.pl", type: "business_directory", confidence: "medium", status: "weak_candidate" },
  { matchers: ["cylex"], platform: "Cylex", type: "business_directory", confidence: "medium", status: "weak_candidate" },
  { matchers: ["oferteo"], platform: "Oferteo", type: "marketplace", confidence: "medium", status: "weak_candidate" },
  { matchers: ["aleo"], platform: "AleO", type: "business_directory", confidence: "medium", status: "weak_candidate" },
  { matchers: ["gowork"], platform: "GoWork", type: "review_platform", confidence: "medium", status: "weak_candidate" },
  { matchers: ["firmy.net"], platform: "Firmy.net", type: "local_directory", confidence: "medium", status: "weak_candidate" }
];

function containsAny(value: string, items: string[]): boolean {
  return items.some((item) => value.includes(item));
}

function normalizeSlug(input: string): string {
  return input.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

export function classifyLink(url: string, businessName: string): DiscoveredLink {
  const normalizedBusinessName = normalizeSlug(businessName);

  try {
    const parsed = new URL(url);
    const hostAndPath = `${parsed.hostname}${parsed.pathname}`.toLowerCase();
    const matchingRule = PLATFORM_RULES.find((rule) => containsAny(hostAndPath, rule.matchers));
    const urlSlug = normalizeSlug(`${parsed.pathname} ${parsed.hostname}`);

    if (matchingRule) {
      const evidence = [`platform match: ${matchingRule.platform}`];
      if (urlSlug.includes(normalizedBusinessName)) {
        evidence.push("business name slug match");
      } else if (matchingRule.platform === "Google Maps") {
        evidence.push("user-provided public maps link");
      } else {
        evidence.push("public seed link preserved from references/link.md");
      }

      return {
        url,
        type: matchingRule.type,
        platform: matchingRule.platform,
        confidence: matchingRule.confidence,
        status: matchingRule.status,
        evidence,
        notes: "Seed/manual mode classification from known public link."
      };
    }

    return {
      url,
      type: "unknown_but_relevant",
      platform: parsed.hostname,
      confidence: "low",
      status: "weak_candidate",
      evidence: ["public URL preserved from existing references"],
      notes: "Unknown but relevant seed link; requires human review."
    };
  } catch {
    return {
      url,
      type: "unknown_but_relevant",
      platform: "invalid_url",
      confidence: "low",
      status: "ignored",
      evidence: ["input could not be parsed as URL"],
      notes: "Skipped invalid URL."
    };
  }
}
