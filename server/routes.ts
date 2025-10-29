import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertBountySchema, insertParticipantSchema, insertImageProjectSchema, insertVideoProjectSchema } from "@shared/schema";
import { z } from "zod";
import { generateImage } from "./services/huggingface";
import { generateVideo, getVideoStatus, getStockReplicas } from "./services/tavus";
import { generateHFVideo, getHFVideoStatus } from "./services/huggingface-video";
import { PROVIDER_CONFIGS, getAvailableProviders, hasCreditsRemaining } from "./services/providers";
import { requireApiKey, aiGenerationLimiter, sanitizeError } from "./middleware/security";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // BOUNTY ROUTES
  
  // Get all bounties
  app.get("/api/bounties", async (req, res) => {
    try {
      const bounties = await storage.getAllBounties();
      res.json(bounties);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch bounties" });
    }
  });

  // Get single bounty
  app.get("/api/bounties/:id", async (req, res) => {
    try {
      const bounty = await storage.getBounty(req.params.id);
      if (!bounty) {
        return res.status(404).json({ message: "Bounty not found" });
      }
      res.json(bounty);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch bounty" });
    }
  });

  // Increment bounty views
  app.post("/api/bounties/:id/view", async (req, res) => {
    try {
      const bounty = await storage.incrementBountyViews(req.params.id);
      if (!bounty) {
        return res.status(404).json({ message: "Bounty not found" });
      }
      res.json(bounty);
    } catch (error) {
      res.status(500).json({ message: "Failed to increment views" });
    }
  });

  // Create new bounty (protected endpoint)
  app.post("/api/bounties", requireApiKey, async (req, res) => {
    try {
      const validatedData = insertBountySchema.parse(req.body);
      const bounty = await storage.createBounty(validatedData as any);
      res.status(201).json(bounty);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Invalid bounty data", 
          errors: error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message,
            code: err.code
          }))
        });
      }
      res.status(500).json({ message: sanitizeError(error) });
    }
  });

  // Update bounty (protected endpoint)
  app.put("/api/bounties/:id", requireApiKey, async (req, res) => {
    try {
      const validatedData = insertBountySchema.partial().parse(req.body);
      const bounty = await storage.updateBounty(req.params.id, validatedData as any);
      if (!bounty) {
        return res.status(404).json({ message: "Bounty not found" });
      }
      res.json(bounty);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Invalid bounty data", 
          errors: error.errors 
        });
      }
      res.status(500).json({ message: sanitizeError(error) });
    }
  });

  // Delete bounty (protected endpoint)
  app.delete("/api/bounties/:id", requireApiKey, async (req, res) => {
    try {
      const success = await storage.deleteBounty(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Bounty not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: sanitizeError(error) });
    }
  });

  // PARTICIPANT ROUTES

  // Join a bounty
  app.post("/api/bounties/:id/join", async (req, res) => {
    try {
      // Validate input using Zod schema
      const participantData = insertParticipantSchema.parse({
        bountyId: req.params.id,
        username: req.body.username,
        email: req.body.email,
      });

      const participant = await storage.joinBounty(participantData);
      
      if (!participant) {
        return res.status(400).json({ 
          message: "Unable to join bounty. It may be full or you may already be a participant." 
        });
      }

      res.status(201).json(participant);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Invalid participant data", 
          errors: error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message,
          }))
        });
      }
      res.status(500).json({ message: sanitizeError(error) });
    }
  });

  // Leave a bounty
  app.delete("/api/bounties/:bountyId/participants/:participantId", async (req, res) => {
    try {
      const success = await storage.leaveBounty(req.params.bountyId, req.params.participantId);
      if (!success) {
        return res.status(404).json({ message: "Participant not found or already left" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to leave bounty" });
    }
  });

  // Get bounty participants
  app.get("/api/bounties/:id/participants", async (req, res) => {
    try {
      const participants = await storage.getBountyParticipants(req.params.id);
      res.json(participants);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch participants" });
    }
  });

  // LEADERBOARD ROUTES

  // Get bounty leaderboard
  app.get("/api/bounties/:id/leaderboard", async (req, res) => {
    try {
      const includeParticipants = req.query.includeParticipants === 'true';
      
      if (includeParticipants) {
        const leaderboard = await storage.getBountyLeaderboardWithParticipants(req.params.id);
        res.json(leaderboard);
      } else {
        const leaderboard = await storage.getBountyLeaderboard(req.params.id);
        res.json(leaderboard);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });

  // Update participant score (complete an action)
  app.post("/api/bounties/:bountyId/participants/:participantId/action", async (req, res) => {
    try {
      const { scoreIncrement = 1 } = req.body;
      
      const updatedEntry = await storage.updateParticipantScore(
        req.params.bountyId,
        req.params.participantId,
        scoreIncrement
      );

      if (!updatedEntry) {
        return res.status(404).json({ message: "Participant not found in this bounty" });
      }

      res.json(updatedEntry);
    } catch (error) {
      res.status(500).json({ message: "Failed to update participant score" });
    }
  });

  // Get participant score
  app.get("/api/bounties/:bountyId/participants/:participantId/score", async (req, res) => {
    try {
      const score = await storage.getParticipantScore(req.params.bountyId, req.params.participantId);
      if (!score) {
        return res.status(404).json({ message: "Participant score not found" });
      }
      res.json(score);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch participant score" });
    }
  });

  // STATS AND ANALYTICS ROUTES

  // Get platform-wide stats
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getPlatformStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch platform stats" });
    }
  });

  // Get top creators leaderboard
  app.get("/api/creators/top", async (req, res) => {
    try {
      const limitParam = parseInt(req.query.limit as string);
      const limit = isNaN(limitParam) || limitParam <= 0 ? 10 : Math.min(limitParam, 100);
      
      const topCreators = await storage.getTopCreators(limit);
      res.json(topCreators);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch top creators" });
    }
  });

  // LEGACY CARD ROUTES (for backward compatibility)
  app.get("/api/cards", async (req, res) => {
    // Redirect to bounties
    try {
      const bounties = await storage.getAllBounties();
      res.json(bounties);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch cards" });
    }
  });

  // VYNA AD CREATOR - STUDIO ROUTES

  // Generate image (rate limited)
  app.post("/api/studio/generate", aiGenerationLimiter, async (req, res) => {
    try {
      const { prompt, negativePrompt, model = "stabilityai/stable-diffusion-xl-base-1.0" } = req.body;
      
      if (!prompt) {
        return res.status(400).json({ message: "Prompt is required" });
      }

      // For now, use a hardcoded userId (will be replaced with auth in future)
      const userId = "demo-user";

      // Check rate limiting for free tier
      let credits = await storage.getUserCredits(userId);
      if (!credits) {
        credits = await storage.createUserCredits({ userId, tier: "free" });
      }

      // Enforce free tier rate limits (100 images max for demo/testing)
      const FREE_TIER_LIMIT = 100;
      if (credits.tier === "free" && credits.imageGenerationsCount >= FREE_TIER_LIMIT) {
        return res.status(429).json({ 
          message: `Free tier limit reached (${FREE_TIER_LIMIT} images). Upgrade to continue generating images.` 
        });
      }

      // Create project record
      const project = await storage.createImageProject({
        userId,
        prompt,
        negativePrompt: negativePrompt || null,
        model,
      });

      // Start async image generation
      generateImage(prompt, negativePrompt, model, project.id)
        .then(async (imageUrl: string) => {
          await storage.updateImageProject(project.id, {
            status: "completed",
            imageUrl,
            completedAt: new Date(),
          });
          await storage.incrementImageGenerationCount(userId);
        })
        .catch(async (error: any) => {
          await storage.updateImageProject(project.id, {
            status: "failed",
            errorMessage: error.message || "Image generation failed",
          });
        });

      res.status(201).json(project);
    } catch (error) {
      res.status(500).json({ message: sanitizeError(error) });
    }
  });

  // Get user's image projects
  app.get("/api/studio/projects", async (req, res) => {
    try {
      const userId = "demo-user"; // Hardcoded for now
      const projects = await storage.getUserImageProjects(userId);
      res.json(projects);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  // Get single project
  app.get("/api/studio/projects/:id", async (req, res) => {
    try {
      const project = await storage.getImageProject(req.params.id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch project" });
    }
  });

  // Delete project
  app.delete("/api/studio/projects/:id", async (req, res) => {
    try {
      const success = await storage.deleteImageProject(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete project" });
    }
  });

  // Toggle favorite
  app.patch("/api/studio/projects/:id/favorite", async (req, res) => {
    try {
      const project = await storage.toggleImageFavorite(req.params.id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      res.status(500).json({ message: "Failed to toggle favorite" });
    }
  });

  // Get user credits
  app.get("/api/studio/credits", async (req, res) => {
    try {
      const userId = "demo-user"; // Hardcoded for now
      let credits = await storage.getUserCredits(userId);
      
      if (!credits) {
        credits = await storage.createUserCredits({ userId, tier: "free" });
      }
      
      res.json(credits);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch credits" });
    }
  });

  // VIDEO GENERATION ROUTES

  // Get available video providers with credit status
  app.get("/api/studio/providers", async (req, res) => {
    try {
      const userId = "demo-user";
      const providers = getAvailableProviders();
      
      // Get credit status for each provider
      const providersWithCredits = await Promise.all(
        providers.map(async (provider) => {
          let credits = await storage.getProviderCredits(userId, provider.id);
          
          // Initialize provider credits if not exists
          if (!credits && provider.dailyLimit > 0) {
            credits = await storage.createProviderCredits({
              userId,
              provider: provider.id,
              dailyLimit: provider.dailyLimit,
            });
          }
          
          // Check and reset if 24 hours passed
          if (credits) {
            credits = await storage.checkAndResetExpiredCredits(userId, provider.id);
          }
          
          const used = credits?.dailyUsed || 0;
          const limit = provider.dailyLimit;
          const remaining = limit === 0 ? Infinity : Math.max(0, limit - used);
          
          return {
            ...provider,
            dailyUsed: used,
            dailyRemaining: remaining,
            available: hasCreditsRemaining(used, limit),
          };
        })
      );
      
      res.json(providersWithCredits);
    } catch (error) {
      res.status(500).json({ message: sanitizeError(error) });
    }
  });

  // Get stock replicas/avatars (for Tavus provider)
  app.get("/api/studio/replicas", async (req, res) => {
    try {
      const replicas = await getStockReplicas();
      res.json(replicas);
    } catch (error) {
      res.status(500).json({ message: sanitizeError(error) });
    }
  });

  // Unified video generation (supports multiple providers)
  app.post("/api/studio/video/generate-v2", aiGenerationLimiter, async (req, res) => {
    try {
      const { provider = "huggingface", prompt, replicaId, duration = 60 } = req.body;
      
      if (!prompt) {
        return res.status(400).json({ message: "Prompt is required" });
      }

      const userId = "demo-user";
      const providerConfig = PROVIDER_CONFIGS[provider];
      
      if (!providerConfig || !providerConfig.enabled) {
        return res.status(400).json({ message: `Provider '${provider}' is not available` });
      }

      // Check and reset credits if needed
      if (providerConfig.dailyLimit > 0) {
        let credits = await storage.getProviderCredits(userId, provider);
        
        if (!credits) {
          credits = await storage.createProviderCredits({
            userId,
            provider: provider as any,
            dailyLimit: providerConfig.dailyLimit,
          });
        }
        
        credits = await storage.checkAndResetExpiredCredits(userId, provider);
        
        if (!hasCreditsRemaining(credits!.dailyUsed, credits!.dailyLimit)) {
          return res.status(429).json({
            message: `Daily limit reached for ${providerConfig.displayName}. Try another provider or wait 24 hours.`,
          });
        }
      }

      // Validate duration
      const validatedDuration = Math.max(5, Math.min(providerConfig.maxDuration, duration));

      // Create video project
      const project = await storage.createVideoProject({
        userId,
        prompt,
        negativePrompt: null,
        provider: provider as any,
        model: providerConfig.name,
        duration: validatedDuration,
        resolution: "720p",
        withAudio: 1,
      });

      // Generate video based on provider
      if (provider === "huggingface") {
        generateHFVideo(prompt, validatedDuration, project.id)
          .then(async (videoData) => {
            await storage.updateVideoProject(project.id, {
              status: videoData.status === "completed" ? "completed" : "processing",
              videoUrl: videoData.video_url || videoData.video_id,
              progress: videoData.status === "completed" ? 100 : 50,
              completedAt: videoData.status === "completed" ? new Date() : undefined,
            });
            
            if (videoData.status === "completed") {
              await storage.incrementVideoGenerationCount(userId);
            }
          })
          .catch(async (error) => {
            await storage.updateVideoProject(project.id, {
              status: "failed",
              errorMessage: error.message,
            });
          });
      } else if (provider === "tavus") {
        if (!replicaId) {
          return res.status(400).json({ message: "Replica ID is required for Tavus provider" });
        }
        
        generateVideo(replicaId, prompt, `Vyna Video ${project.id}`, project.id, validatedDuration)
          .then(async (videoData: any) => {
            await storage.updateVideoProject(project.id, {
              status: "processing",
              videoUrl: videoData.video_id,
              progress: 10,
            });
            
            // Use provider credit
            if (providerConfig.dailyLimit > 0) {
              await storage.useProviderCredit(userId, provider, 1);
            }
          })
          .catch(async (error: any) => {
            await storage.updateVideoProject(project.id, {
              status: "failed",
              errorMessage: error.message,
            });
          });
      } else if (provider === "kling") {
        const { generateKlingVideo } = await import("./services/kling-video");
        generateKlingVideo(prompt, validatedDuration, project.id)
          .then(async (videoData) => {
            await storage.updateVideoProject(project.id, {
              status: videoData.status === "completed" ? "completed" : "processing",
              videoUrl: videoData.video_url || videoData.video_id,
              progress: videoData.status === "completed" ? 100 : 50,
              completedAt: videoData.status === "completed" ? new Date() : undefined,
            });
            
            if (videoData.status === "completed") {
              await storage.incrementVideoGenerationCount(userId);
            }
            
            // Use provider credit
            if (providerConfig.dailyLimit > 0) {
              await storage.useProviderCredit(userId, provider, 1);
            }
          })
          .catch(async (error) => {
            await storage.updateVideoProject(project.id, {
              status: "failed",
              errorMessage: error.message,
            });
          });
      } else if (provider === "pika") {
        const { generatePikaVideo } = await import("./services/pika-video");
        generatePikaVideo(prompt, validatedDuration, project.id)
          .then(async (videoData) => {
            await storage.updateVideoProject(project.id, {
              status: videoData.status === "completed" ? "completed" : "processing",
              videoUrl: videoData.video_url || videoData.video_id,
              progress: videoData.status === "completed" ? 100 : 50,
              completedAt: videoData.status === "completed" ? new Date() : undefined,
            });
            
            if (videoData.status === "completed") {
              await storage.incrementVideoGenerationCount(userId);
            }
            
            // Use provider credit
            if (providerConfig.dailyLimit > 0) {
              await storage.useProviderCredit(userId, provider, 1);
            }
          })
          .catch(async (error) => {
            await storage.updateVideoProject(project.id, {
              status: "failed",
              errorMessage: error.message,
            });
          });
      } else {
        await storage.updateVideoProject(project.id, {
          status: "failed",
          errorMessage: `Provider ${provider} not yet implemented`,
        });
      }

      res.status(201).json(project);
    } catch (error) {
      res.status(500).json({ message: sanitizeError(error) });
    }
  });

  // Legacy Tavus video generation route (for backward compatibility)
  app.post("/api/studio/video/generate", aiGenerationLimiter, async (req, res) => {
    try {
      const { replicaId, script, videoName, duration = 60 } = req.body;
      
      if (!replicaId || !script) {
        return res.status(400).json({ message: "Replica ID and script are required" });
      }

      // Validate duration (30-120 seconds)
      const validatedDuration = Math.max(30, Math.min(120, duration));

      const userId = "demo-user";

      // Check rate limiting for free tier
      let credits = await storage.getUserCredits(userId);
      if (!credits) {
        credits = await storage.createUserCredits({ userId, tier: "free" });
      }

      // Enforce free tier rate limits (5 minutes = 300 seconds of video for free tier)
      const FREE_TIER_VIDEO_LIMIT_SECONDS = 300;
      if (credits.tier === "free" && credits.videoGenerationsCount >= FREE_TIER_VIDEO_LIMIT_SECONDS) {
        return res.status(429).json({ 
          message: `Free tier limit reached (${FREE_TIER_VIDEO_LIMIT_SECONDS} seconds). Upgrade to continue generating videos.` 
        });
      }

      // Create video project record
      const project = await storage.createVideoProject({
        userId,
        prompt: script,
        negativePrompt: null,
        model: "tavus",
        duration: validatedDuration,
        resolution: "720p",
        withAudio: 1,
      });

      // Start async video generation
      generateVideo(replicaId, script, videoName || `Vyna Video ${project.id}`, project.id, validatedDuration)
        .then(async (videoData: any) => {
          // Save Tavus video ID for polling
          await storage.updateVideoProject(project.id, {
            status: "processing",
            videoUrl: videoData.video_id, // Store video_id temporarily
            progress: 10, // Initial progress
          });
        })
        .catch(async (error: any) => {
          await storage.updateVideoProject(project.id, {
            status: "failed",
            errorMessage: error.message || "Video generation failed",
          });
        });

      res.status(201).json(project);
    } catch (error) {
      res.status(500).json({ message: sanitizeError(error) });
    }
  });

  // Get user's video projects
  app.get("/api/studio/video/projects", async (req, res) => {
    try {
      const userId = "demo-user";
      const projects = await storage.getUserVideoProjects(userId);
      res.json(projects);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch video projects" });
    }
  });

  // Poll video status (check with provider API and update project)
  app.get("/api/studio/video/projects/:id/status", async (req, res) => {
    try {
      const project = await storage.getVideoProject(req.params.id);
      if (!project) {
        return res.status(404).json({ message: "Video project not found" });
      }

      // If already completed or failed, return as is
      if (project.status === "completed" || project.status === "failed") {
        return res.json(project);
      }

      // If processing, check provider status
      if (project.videoUrl && project.status === "processing") {
        try {
          let providerResponse: any;
          let progress = project.progress || 20;
          
          // Check status based on provider
          if (project.provider === "tavus") {
            providerResponse = await getVideoStatus(project.videoUrl);
            // Calculate progress based on Tavus status
            if (providerResponse.status === "queued") {
              progress = 30;
            } else if (providerResponse.status === "generating") {
              progress = 60;
            } else if (providerResponse.status === "completed") {
              progress = 100;
            }
          } else if (project.provider === "pika") {
            const { checkPikaVideoStatus } = await import("./services/pika-video");
            providerResponse = await checkPikaVideoStatus(project.videoUrl);
            if (providerResponse.status === "processing") {
              progress = 50;
            } else if (providerResponse.status === "completed") {
              progress = 100;
            }
          } else if (project.provider === "kling") {
            const { checkKlingVideoStatus } = await import("./services/kling-video");
            providerResponse = await checkKlingVideoStatus(project.videoUrl);
            if (providerResponse.status === "processing") {
              progress = 50;
            } else if (providerResponse.status === "completed") {
              progress = 100;
            }
          } else if (project.provider === "huggingface") {
            const { checkHuggingFaceVideoStatus } = await import("./services/huggingface-video");
            providerResponse = await checkHuggingFaceVideoStatus(project.videoUrl);
            if (providerResponse.status === "processing") {
              progress = 50;
            } else if (providerResponse.status === "completed") {
              progress = 100;
            }
          }
          
          // Handle completed status (provider-specific URL fields)
          if (providerResponse && providerResponse.status === "completed") {
            // Different providers use different field names for video URLs
            const videoUrl = providerResponse.video_url || providerResponse.download_url;
            const thumbnailUrl = providerResponse.hosted_url || providerResponse.thumbnail_url || null;
            
            if (videoUrl) {
              const updated = await storage.updateVideoProject(project.id, {
                status: "completed",
                progress: 100,
                videoUrl: videoUrl,
                thumbnailUrl: thumbnailUrl,
                completedAt: new Date(),
              });
              await storage.incrementVideoGenerationCount(project.userId);
              return res.json(updated);
            }
          } else if (providerResponse && providerResponse.status === "failed") {
            const updated = await storage.updateVideoProject(project.id, {
              status: "failed",
              progress: 0,
              errorMessage: providerResponse.error || "Video generation failed",
            });
            return res.json(updated);
          } else if (providerResponse) {
            // Update progress for in-progress statuses
            const updated = await storage.updateVideoProject(project.id, {
              progress,
            });
            return res.json(updated);
          }
        } catch (error) {
          // Log error server-side only, don't expose to client
          console.error(`Status check error for project ${project.id}:`, error);
        }
      }

      res.json(project);
    } catch (error) {
      res.status(500).json({ message: "Failed to check video status" });
    }
  });

  // Delete video project
  app.delete("/api/studio/video/projects/:id", async (req, res) => {
    try {
      const success = await storage.deleteVideoProject(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Video project not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete video project" });
    }
  });

  // Toggle video favorite
  app.patch("/api/studio/video/projects/:id/favorite", async (req, res) => {
    try {
      const project = await storage.toggleVideoFavorite(req.params.id);
      if (!project) {
        return res.status(404).json({ message: "Video project not found" });
      }
      res.json(project);
    } catch (error) {
      res.status(500).json({ message: "Failed to toggle favorite" });
    }
  });

  // DESIGN SYSTEM PREVIEW
  app.get("/design-preview", async (req, res) => {
    try {
      res.sendFile("design-system-preview-v3.html", { root: "." });
    } catch (error) {
      res.status(500).json({ message: "Failed to load preview" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
