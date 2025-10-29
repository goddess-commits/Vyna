import { Request, Response, NextFunction } from "express";
import { storage } from "../storage";
import { type User } from "@shared/schema";
import { TIER_LIMITS, canAccessFeature, isResolutionAllowed, getTierLimits, type SubscriptionTier } from "@shared/tier-config";

export { TIER_LIMITS, getTierLimits };

interface TierGateError {
  error: string;
  upgrade_required: boolean;
  required_tier: SubscriptionTier;
  current_tier: SubscriptionTier;
}

async function getWorkspaceAndTier(req: Request, res: Response): Promise<{ workspaceId: string; tier: SubscriptionTier } | null> {
  const user = req.user as User;
  if (!user) {
    res.status(401).json({ message: "Authentication required" });
    return null;
  }

  const workspaces = await storage.getUserWorkspaces(user.id);
  if (!workspaces || workspaces.length === 0) {
    res.status(404).json({ message: "No workspace found" });
    return null;
  }

  const workspace = workspaces[0];
  const subscription = await storage.getWorkspaceSubscription(workspace.id);
  
  if (!subscription) {
    res.status(500).json({ message: "Subscription not found" });
    return null;
  }

  return {
    workspaceId: workspace.id,
    tier: subscription.tier as SubscriptionTier,
  };
}

export function checkTierAccess(requiredTier: SubscriptionTier) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await getWorkspaceAndTier(req, res);
      if (!result) return;

      const { tier } = result;

      if (!canAccessFeature(tier, requiredTier)) {
        const error: TierGateError = {
          error: `This feature requires ${requiredTier.charAt(0).toUpperCase() + requiredTier.slice(1)} tier or higher`,
          upgrade_required: true,
          required_tier: requiredTier,
          current_tier: tier,
        };
        return res.status(403).json(error);
      }

      next();
    } catch (error) {
      res.status(500).json({ message: "Failed to check tier access" });
    }
  };
}

export async function checkProjectLimit(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await getWorkspaceAndTier(req, res);
    if (!result) return;

    const { workspaceId, tier } = result;
    const limits = TIER_LIMITS[tier];

    if (limits.maxProjects === null) {
      return next();
    }

    const imageProjects = await storage.getWorkspaceImageProjects(workspaceId);
    const videoProjects = await storage.getWorkspaceVideoProjects(workspaceId);
    const totalProjects = imageProjects.length + videoProjects.length;

    if (totalProjects >= limits.maxProjects) {
      const requiredTier: SubscriptionTier = "creator";
      const error: TierGateError = {
        error: `You've reached the maximum of ${limits.maxProjects} projects for ${tier.charAt(0).toUpperCase() + tier.slice(1)} tier. Upgrade to Creator for unlimited projects.`,
        upgrade_required: true,
        required_tier: requiredTier,
        current_tier: tier,
      };
      return res.status(403).json(error);
    }

    next();
  } catch (error) {
    res.status(500).json({ message: "Failed to check project limit" });
  }
}

export async function checkTeamSize(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await getWorkspaceAndTier(req, res);
    if (!result) return;

    const { workspaceId, tier } = result;
    const limits = TIER_LIMITS[tier];

    if (limits.maxSeats === null) {
      return next();
    }

    const members = await storage.getWorkspaceMembers(workspaceId);
    const workspace = await storage.getWorkspace(workspaceId);
    
    const totalSeats = members.length + 1; // +1 for owner

    if (totalSeats >= limits.maxSeats) {
      let requiredTier: SubscriptionTier = "pro";
      let errorMessage = `You've reached the maximum of ${limits.maxSeats} seat(s) for ${tier.charAt(0).toUpperCase() + tier.slice(1)} tier. Upgrade to Pro for team collaboration (3 seats).`;
      
      if (tier === "pro") {
        requiredTier = "agency";
        errorMessage = `You've reached the maximum of ${limits.maxSeats} seats for Pro tier. Upgrade to Agency for unlimited seats.`;
      }

      const error: TierGateError = {
        error: errorMessage,
        upgrade_required: true,
        required_tier: requiredTier,
        current_tier: tier,
      };
      return res.status(403).json(error);
    }

    next();
  } catch (error) {
    res.status(500).json({ message: "Failed to check team size limit" });
  }
}

export async function checkStorageLimit(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await getWorkspaceAndTier(req, res);
    if (!result) return;

    const { tier } = result;
    const limits = TIER_LIMITS[tier];

    // Note: This is a placeholder. In a real implementation, you would:
    // 1. Track actual storage usage in the database
    // 2. Calculate total file sizes from imageProjects and videoProjects
    // 3. Compare against limits.storageGB
    
    // For now, we'll just pass through since storage tracking isn't implemented
    next();
  } catch (error) {
    res.status(500).json({ message: "Failed to check storage limit" });
  }
}

export function checkExportQuality() {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await getWorkspaceAndTier(req, res);
      if (!result) return;

      const { tier } = result;
      const limits = getTierLimits(tier);
      
      // Extract actual resolution from request body
      // If no resolution provided, default to tier's max resolution (security: don't allow upgrades by omission)
      const requestedResolution = req.body.resolution;
      const resolution = requestedResolution || limits.maxResolution;

      // Validate the requested resolution against tier limits
      if (!isResolutionAllowed(tier, resolution)) {
        let requiredTier: SubscriptionTier = "creator";
        
        if (resolution === "4k") {
          requiredTier = "pro";
        } else if (resolution === "1080p") {
          requiredTier = "creator";
        }

        const error: TierGateError = {
          error: `${resolution} exports require ${requiredTier.charAt(0).toUpperCase() + requiredTier.slice(1)} tier or higher. Your current tier allows up to ${limits.maxResolution}.`,
          upgrade_required: true,
          required_tier: requiredTier,
          current_tier: tier,
        };
        return res.status(403).json(error);
      }

      // Set req.body.resolution to the validated resolution so route handlers use the correct value
      req.body.resolution = resolution;

      next();
    } catch (error) {
      res.status(500).json({ message: "Failed to check export quality limits" });
    }
  };
}

export async function checkTemplateAccess(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await getWorkspaceAndTier(req, res);
    if (!result) return;

    const { tier } = result;
    const limits = TIER_LIMITS[tier];

    // Get template ID from request body
    const templateId = req.body.templateId;

    if (!templateId) {
      return next();
    }

    const template = await storage.getTemplate(templateId);

    if (!template) {
      return res.status(404).json({ message: "Template not found" });
    }

    if (template.isPremium && !limits.premiumTemplates) {
      const requiredTier: SubscriptionTier = "creator";
      const error: TierGateError = {
        error: "Premium templates require Creator tier or higher. Upgrade to access 500+ premium templates.",
        upgrade_required: true,
        required_tier: requiredTier,
        current_tier: tier,
      };
      return res.status(403).json(error);
    }

    next();
  } catch (error) {
    res.status(500).json({ message: "Failed to check template access" });
  }
}
