export type SubscriptionTier = "free" | "creator" | "pro" | "agency";

export interface TierLimits {
  monthlyCredits: number;
  maxResolution: "720p" | "1080p" | "4k";
  watermarked: boolean;
  maxProjects: number | null; // null = unlimited
  storageGB: number;
  maxSeats: number | null; // null = unlimited
  premiumTemplates: boolean;
  apiAccess: boolean;
  apiRequestsPerDay: number | null;
  whiteLabel: boolean;
  customIntegrations: boolean;
}

export const TIER_LIMITS: Record<SubscriptionTier, TierLimits> = {
  free: {
    monthlyCredits: 250,
    maxResolution: "720p",
    watermarked: true,
    maxProjects: 3,
    storageGB: 5,
    maxSeats: 1,
    premiumTemplates: false,
    apiAccess: false,
    apiRequestsPerDay: null,
    whiteLabel: false,
    customIntegrations: false,
  },
  creator: {
    monthlyCredits: 2000,
    maxResolution: "1080p",
    watermarked: false,
    maxProjects: null, // unlimited
    storageGB: 50,
    maxSeats: 1,
    premiumTemplates: true,
    apiAccess: false,
    apiRequestsPerDay: null,
    whiteLabel: false,
    customIntegrations: false,
  },
  pro: {
    monthlyCredits: 8000,
    maxResolution: "4k",
    watermarked: false,
    maxProjects: null, // unlimited
    storageGB: 200,
    maxSeats: 3,
    premiumTemplates: true,
    apiAccess: true,
    apiRequestsPerDay: 500,
    whiteLabel: false,
    customIntegrations: false,
  },
  agency: {
    monthlyCredits: 25000,
    maxResolution: "4k",
    watermarked: false,
    maxProjects: null, // unlimited
    storageGB: 500,
    maxSeats: null, // unlimited
    premiumTemplates: true,
    apiAccess: true,
    apiRequestsPerDay: null, // unlimited
    whiteLabel: true,
    customIntegrations: true,
  },
};

const TIER_HIERARCHY: Record<SubscriptionTier, number> = {
  free: 0,
  creator: 1,
  pro: 2,
  agency: 3,
};

export function canAccessFeature(userTier: SubscriptionTier, requiredTier: SubscriptionTier): boolean {
  return TIER_HIERARCHY[userTier] >= TIER_HIERARCHY[requiredTier];
}

export function getMaxResolution(tier: SubscriptionTier): "720p" | "1080p" | "4k" {
  return TIER_LIMITS[tier].maxResolution;
}

export function getTierLimits(tier: SubscriptionTier): TierLimits {
  return TIER_LIMITS[tier];
}

export function isResolutionAllowed(tier: SubscriptionTier, resolution: string): boolean {
  const maxResolution = TIER_LIMITS[tier].maxResolution;
  
  const resolutionHierarchy: Record<string, number> = {
    "720p": 0,
    "1080p": 1,
    "4k": 2,
  };
  
  const requestedLevel = resolutionHierarchy[resolution] ?? -1;
  const maxLevel = resolutionHierarchy[maxResolution];
  
  return requestedLevel >= 0 && requestedLevel <= maxLevel;
}
