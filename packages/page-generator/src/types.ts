export type ActionMode = "DIRECT_API" | "ADMIN_CONFIRM" | "DEEP_LINK" | "INFO_ONLY";

export type MovaCardAction = {
  type: string;
  mode: ActionMode;
  requiresUserConfirmation?: boolean;
  channel?: string;
  endpoint?: string;
  urlTemplate?: string;
  description?: string;
};

export type MovaCard = {
  schema: "mova-card";
  version: "1.0";
  business: {
    id: string;
    name: string;
    category: string;
    location: {
      country: string;
      city: string;
      address?: string;
    };
    languages?: string[];
  };
  services: Array<{
    id: string;
    name: string;
    description?: string;
    durationMinutes: number;
    price?: {
      amount: number;
      currency: string;
    };
    active?: boolean;
  }>;
  actions: MovaCardAction[];
  policies?: unknown[];
  links?: Record<string, string>;
  trust: {
    verified: boolean;
    verifiedBy?: string;
    lastCheckedAt: string;
  };
  metadata?: Record<string, unknown>;
};
