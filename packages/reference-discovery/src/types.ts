export type LinkType =
  | "official_website"
  | "google_maps"
  | "booking_platform"
  | "social_profile"
  | "review_platform"
  | "business_directory"
  | "local_directory"
  | "ticketing_or_reservation_platform"
  | "marketplace"
  | "press_or_article"
  | "unknown_but_relevant";

export type Confidence = "high" | "medium" | "low";
export type LinkStatus =
  | "candidate"
  | "verified_public"
  | "weak_candidate"
  | "conflict"
  | "not_found"
  | "ignored";

export type BusinessInput = {
  name: string;
  category: string;
  country: string;
  city: string;
  address: string;
};

export type DiscoveredLink = {
  url: string;
  type: LinkType;
  platform: string;
  confidence: Confidence;
  status: LinkStatus;
  evidence: string[];
  notes: string;
};

export type DiscoveryOutput = {
  business: BusinessInput;
  querySet: string[];
  links: DiscoveredLink[];
  conflicts: string[];
  notFound: string[];
  generatedAt: string;
};

export type DiscoverOptions = BusinessInput & {
  out: string;
};
