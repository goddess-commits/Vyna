import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertBountySchema, insertParticipantSchema, insertImageProjectSchema, insertVideoProjectSchema, insertSubmissionSchema, updateUserNotificationPreferencesSchema, type User, type InsertTemplate } from "@shared/schema";
import { z } from "zod";
import { generateImage } from "./services/huggingface";
import { generateVideo, getVideoStatus, getStockReplicas } from "./services/tavus";
import { generateHFVideo, getHFVideoStatus } from "./services/huggingface-video";
import { PROVIDER_CONFIGS, getAvailableProviders, hasCreditsRemaining } from "./services/providers";
import { requireApiKey, aiGenerationLimiter, sanitizeError } from "./middleware/security";
import { requireAuth } from "./middleware/auth";
import { checkProjectLimit, checkExportQuality, checkTemplateAccess, checkTeamSize } from "./middleware/tier-gates";
import authRoutes from "./auth-routes";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // AUTH ROUTES
  app.use("/api/auth", authRoutes);
  
  // Update user role (for first-time onboarding)
  app.patch("/api/auth/update-role", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      const { role } = req.body;
      
      if (!role || (role !== 'creator' && role !== 'participant')) {
        return res.status(400).json({ message: "Invalid role. Must be 'creator' or 'participant'" });
      }
      
      const updatedUser = await storage.updateUser(user.id, { role });
      
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json(updatedUser);
    } catch (error) {
      res.status(500).json({ message: "Failed to update user role" });
    }
  });
  
  // NOTIFICATION PREFERENCES ROUTES
  
  // Get user notification preferences
  app.get("/api/notifications/preferences", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      if (!user) {
        return res.status(401).json({ message: "Authentication required" });
      }
      
      let preferences = await storage.getUserNotificationPreferences(user.id);
      
      // Create default preferences if they don't exist
      if (!preferences) {
        preferences = await storage.createUserNotificationPreferences({
          userId: user.id,
          emailNotifications: true,
          deadlineReminders: true,
          daysBeforeDeadline: 3,
          submissionUpdates: true,
          newBountyAlerts: true,
          categoryFilters: [],
        });
      }
      
      res.json(preferences);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch notification preferences" });
    }
  });
  
  // Update user notification preferences
  app.patch("/api/notifications/preferences", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      if (!user) {
        return res.status(401).json({ message: "Authentication required" });
      }
      
      // Validate request body
      const validation = updateUserNotificationPreferencesSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Invalid request data",
          errors: validation.error.errors 
        });
      }
      
      const preferences = await storage.updateUserNotificationPreferences(user.id, validation.data);
      
      if (!preferences) {
        return res.status(404).json({ message: "Preferences not found" });
      }
      
      res.json(preferences);
    } catch (error) {
      res.status(500).json({ message: "Failed to update notification preferences" });
    }
  });
  
  // BOUNTY ROUTES
  
  // Get creator's bounties
  app.get("/api/bounties/my-bounties", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      const bounties = await storage.getCreatorBounties(user.id);
      res.json(bounties);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch bounties" });
    }
  });

  // Get creator stats
  app.get("/api/bounties/my-stats", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      const bounties = await storage.getCreatorBounties(user.id);
      
      const stats = {
        totalBounties: bounties.length,
        activeBounties: bounties.filter(b => b.status === 'active').length,
        totalParticipants: bounties.reduce((sum, b) => sum + b.currentParticipants, 0),
        totalViews: bounties.reduce((sum, b) => sum + b.views, 0),
      };
      
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });
  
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
  app.post("/api/bounties", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      const validatedData = insertBountySchema.parse(req.body);
      const bounty = await storage.createBounty({
        ...validatedData,
        creatorId: user.id,
      } as any);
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

  // SUBMISSION ROUTES

  // Check submission credits for a user (global across all bounties)
  app.get("/api/bounties/:id/credits/:participantEmail", async (req, res) => {
    try {
      const userCredits = await storage.getUserSubmissionCredits(req.params.participantEmail);

      if (!userCredits) {
        return res.status(404).json({ 
          message: "User not found. Please create an account or join the bounty first." 
        });
      }

      res.json(userCredits);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch submission credits" });
    }
  });

  // Submit a project to a bounty
  app.post("/api/bounties/:id/submit", async (req, res) => {
    try {
      const { participantEmail, imageProjectId, videoProjectId } = req.body;

      // Validate inputs
      if (!participantEmail) {
        return res.status(400).json({ message: "participantEmail is required" });
      }

      if (!imageProjectId && !videoProjectId) {
        return res.status(400).json({ 
          message: "Either imageProjectId or videoProjectId must be provided" 
        });
      }

      // Look up participant by email and bounty
      const participants = await storage.getBountyParticipants(req.params.id);
      const participant = participants.find(p => p.email === participantEmail);

      if (!participant) {
        return res.status(404).json({ 
          message: "Participant not found. Please join the bounty first." 
        });
      }

      // Check submission credits (global per-user limit)
      const userCredits = await storage.getUserSubmissionCredits(participantEmail);
      if (!userCredits) {
        return res.status(404).json({ 
          message: "User not found. Please create an account first." 
        });
      }

      const creditsRemaining = userCredits.remaining;
      if (creditsRemaining <= 0) {
        return res.status(403).json({ 
          message: "No submission credits remaining. You've reached the free tier limit of 10 submissions per month across all bounties.",
          creditsRemaining: 0,
          creditsUsed: userCredits.used,
          creditsTotal: userCredits.credits
        });
      }

      // Validate and create submission
      const submissionData = insertSubmissionSchema.parse({
        bountyId: req.params.id,
        participantId: participant.id,
        imageProjectId: imageProjectId || null,
        videoProjectId: videoProjectId || null,
      });

      const submission = await storage.createSubmission(submissionData);

      // Deduct submission credit from user account
      await storage.deductUserSubmissionCredit(participantEmail);

      // Update participant score (award points for submission)
      await storage.updateParticipantScore(
        req.params.id,
        participant.id,
        1 // Increment score by 1 action completed
      );

      res.status(201).json({
        ...submission,
        creditsRemaining: creditsRemaining - 1
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Invalid submission data", 
          errors: error.errors 
        });
      }
      res.status(500).json({ message: sanitizeError(error) });
    }
  });

  // Get submissions by participant email
  app.get("/api/submissions/my", async (req, res) => {
    try {
      const email = req.query.email as string;
      
      if (!email) {
        return res.status(400).json({ message: "Email parameter is required" });
      }

      const submissions = await storage.getParticipantSubmissions(email);
      res.json(submissions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch submissions" });
    }
  });

  // Get submissions for a bounty (for bounty creators)
  app.get("/api/bounties/:id/submissions", async (req, res) => {
    try {
      const submissions = await storage.getBountySubmissions(req.params.id);
      res.json(submissions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch bounty submissions" });
    }
  });

  // Update submission status (approve/reject)
  app.patch("/api/submissions/:id/status", requireApiKey, async (req, res) => {
    try {
      const { status } = req.body;
      
      if (!status || !["pending", "approved", "rejected"].includes(status)) {
        return res.status(400).json({ 
          message: "Valid status is required (pending, approved, or rejected)" 
        });
      }

      const submission = await storage.updateSubmissionStatus(req.params.id, status);
      
      if (!submission) {
        return res.status(404).json({ message: "Submission not found" });
      }

      res.json(submission);
    } catch (error) {
      res.status(500).json({ message: sanitizeError(error) });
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
  app.post("/api/studio/generate", requireAuth, checkProjectLimit, aiGenerationLimiter, async (req, res) => {
    try {
      const { prompt, negativePrompt, model = "stabilityai/stable-diffusion-xl-base-1.0" } = req.body;
      
      if (!prompt) {
        return res.status(400).json({ message: "Prompt is required" });
      }

      // Get authenticated user
      const user = req.user as User;
      if (!user) {
        return res.status(401).json({ message: "Authentication required" });
      }

      // Get user's workspace
      const workspaces = await storage.getUserWorkspaces(user.id);
      if (!workspaces || workspaces.length === 0) {
        return res.status(404).json({ message: "No workspace found. Please create a workspace first." });
      }
      const workspace = workspaces[0]; // Use first workspace

      // Check workspace credits
      const credits = await storage.getWorkspaceCredits(workspace.id);
      if (!credits) {
        return res.status(500).json({ message: "Credits not initialized for workspace" });
      }

      // Image generation costs 5 credits
      const CREDIT_COST = 5;
      if (credits.balance < CREDIT_COST) {
        return res.status(402).json({ 
          message: `Insufficient credits. You need ${CREDIT_COST} credits but only have ${credits.balance}. Please upgrade your plan.` 
        });
      }

      // Deduct credits BEFORE generation
      const updatedCredits = await storage.deductCredits(workspace.id, CREDIT_COST, "image_generation", JSON.stringify({ model, prompt: prompt.substring(0, 100) }));
      if (!updatedCredits) {
        return res.status(500).json({ message: "Failed to deduct credits" });
      }

      // Create project record
      const project = await storage.createImageProject({
        workspaceId: workspace.id,
        userId: user.id,
        prompt,
        negativePrompt: negativePrompt || null,
        model,
      } as any);

      // Start async image generation
      generateImage(prompt, negativePrompt, model, project.id)
        .then(async (imageUrl: string) => {
          await storage.updateImageProject(project.id, {
            status: "completed",
            imageUrl,
            completedAt: new Date(),
          });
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
  app.get("/api/studio/projects", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      if (!user) {
        return res.status(401).json({ message: "Authentication required" });
      }

      // Get user's workspace
      const workspaces = await storage.getUserWorkspaces(user.id);
      if (!workspaces || workspaces.length === 0) {
        return res.status(404).json({ message: "No workspace found" });
      }
      const workspace = workspaces[0];

      const projects = await storage.getWorkspaceImageProjects(workspace.id);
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

  // Get workspace credits
  app.get("/api/studio/credits", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      if (!user) {
        return res.status(401).json({ message: "Authentication required" });
      }

      // Get user's workspace
      const workspaces = await storage.getUserWorkspaces(user.id);
      if (!workspaces || workspaces.length === 0) {
        return res.status(404).json({ message: "No workspace found" });
      }
      const workspace = workspaces[0];

      const credits = await storage.getWorkspaceCredits(workspace.id);
      if (!credits) {
        return res.status(500).json({ message: "Credits not initialized for workspace" });
      }
      
      res.json(credits);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch credits" });
    }
  });

  // Get template library
  app.get("/api/studio/templates", async (req, res) => {
    try {
      const { category, search, premium } = req.query;
      
      // Get all templates with optional filtering
      let templates = await storage.getAllTemplates();
      
      // Filter by category
      if (category && category !== "all") {
        templates = templates.filter((t) => t.category === category);
      }
      
      // Filter by premium status
      if (premium !== undefined) {
        const isPremium = premium === "true";
        templates = templates.filter((t) => t.isPremium === isPremium);
      }
      
      // Search filter (name or description)
      if (search) {
        const searchLower = String(search).toLowerCase();
        templates = templates.filter((t) => 
          t.name.toLowerCase().includes(searchLower) ||
          t.description.toLowerCase().includes(searchLower)
        );
      }
      
      res.json(templates);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch templates" });
    }
  });

  // Increment template usage (when user applies a template)
  app.post("/api/studio/templates/:id/use", async (req, res) => {
    try {
      const { id } = req.params;
      const template = await storage.incrementTemplateUsage(id);
      
      if (!template) {
        return res.status(404).json({ message: "Template not found" });
      }
      
      res.json(template);
    } catch (error) {
      res.status(500).json({ message: "Failed to increment template usage" });
    }
  });

  // VIDEO GENERATION ROUTES

  // Get available video providers
  app.get("/api/studio/providers", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      if (!user) {
        return res.status(401).json({ message: "Authentication required" });
      }

      // Get user's workspace credits to determine if they can use providers
      const workspaces = await storage.getUserWorkspaces(user.id);
      if (!workspaces || workspaces.length === 0) {
        return res.status(404).json({ message: "No workspace found" });
      }
      const workspace = workspaces[0];
      const credits = await storage.getWorkspaceCredits(workspace.id);

      const providers = getAvailableProviders();
      
      // Map providers with credit availability
      const providersWithCredits = providers.map((provider) => {
        const balance = credits?.balance || 0;
        // Credit costs: HuggingFace=duration*1, Pika=10, Kling=50, Tavus=80
        let minCost = 10; // Default min cost
        if (provider.id === "huggingface") minCost = 10; // 10 sec video
        else if (provider.id === "pika") minCost = 10;
        else if (provider.id === "kling") minCost = 50;
        else if (provider.id === "tavus") minCost = 80;
        
        return {
          ...provider,
          available: balance >= minCost,
          creditsRequired: minCost,
        };
      });
      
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
  app.post("/api/studio/video/generate-v2", requireAuth, checkProjectLimit, checkExportQuality(), checkTemplateAccess, aiGenerationLimiter, async (req, res) => {
    try {
      const { provider = "huggingface", prompt, replicaId, duration = 60 } = req.body;
      
      if (!prompt) {
        return res.status(400).json({ message: "Prompt is required" });
      }

      // Get authenticated user
      const user = req.user as User;
      if (!user) {
        return res.status(401).json({ message: "Authentication required" });
      }

      // Get user's workspace
      const workspaces = await storage.getUserWorkspaces(user.id);
      if (!workspaces || workspaces.length === 0) {
        return res.status(404).json({ message: "No workspace found. Please create a workspace first." });
      }
      const workspace = workspaces[0];

      const providerConfig = PROVIDER_CONFIGS[provider];
      
      if (!providerConfig || !providerConfig.enabled) {
        return res.status(400).json({ message: `Provider '${provider}' is not available` });
      }

      // Validate duration
      const validatedDuration = Math.max(5, Math.min(providerConfig.maxDuration, duration));

      // Calculate credit cost based on provider
      let creditCost = 0;
      if (provider === "huggingface") {
        creditCost = validatedDuration * 1; // 1 credit per second
      } else if (provider === "pika") {
        creditCost = 10;
      } else if (provider === "kling") {
        creditCost = 50;
      } else if (provider === "tavus") {
        creditCost = 80;
      }

      // Check workspace credits
      const credits = await storage.getWorkspaceCredits(workspace.id);
      if (!credits) {
        return res.status(500).json({ message: "Credits not initialized for workspace" });
      }

      if (credits.balance < creditCost) {
        return res.status(402).json({
          message: `Insufficient credits. You need ${creditCost} credits but only have ${credits.balance}. Please upgrade your plan.`,
        });
      }

      // Deduct credits BEFORE generation
      const updatedCredits = await storage.deductCredits(workspace.id, creditCost, `video_generation_${provider}`, JSON.stringify({ prompt: prompt.substring(0, 100), duration: validatedDuration }));
      if (!updatedCredits) {
        return res.status(500).json({ message: "Failed to deduct credits" });
      }

      // Create video project
      const project = await storage.createVideoProject({
        workspaceId: workspace.id,
        userId: user.id,
        prompt,
        negativePrompt: null,
        provider: provider as any,
        model: providerConfig.name,
        duration: validatedDuration,
        resolution: req.body.resolution, // Use validated resolution from checkExportQuality middleware
        withAudio: true,
        creditCost: 0, // Free tier providers
      } as any);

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
  app.post("/api/studio/video/generate", requireAuth, checkProjectLimit, checkExportQuality(), checkTemplateAccess, aiGenerationLimiter, async (req, res) => {
    try {
      const { replicaId, script, videoName, duration = 60 } = req.body;
      
      if (!replicaId || !script) {
        return res.status(400).json({ message: "Replica ID and script are required" });
      }

      // Validate duration (30-120 seconds)
      const validatedDuration = Math.max(30, Math.min(120, duration));

      // Get authenticated user
      const user = req.user as User;
      if (!user) {
        return res.status(401).json({ message: "Authentication required" });
      }

      // Get user's workspace
      const workspaces = await storage.getUserWorkspaces(user.id);
      if (!workspaces || workspaces.length === 0) {
        return res.status(404).json({ message: "No workspace found. Please create a workspace first." });
      }
      const workspace = workspaces[0];

      // Tavus costs 80 credits
      const CREDIT_COST = 80;

      // Check workspace credits
      const credits = await storage.getWorkspaceCredits(workspace.id);
      if (!credits) {
        return res.status(500).json({ message: "Credits not initialized for workspace" });
      }

      if (credits.balance < CREDIT_COST) {
        return res.status(402).json({
          message: `Insufficient credits. You need ${CREDIT_COST} credits but only have ${credits.balance}. Please upgrade your plan.`,
        });
      }

      // Deduct credits BEFORE generation
      const updatedCredits = await storage.deductCredits(workspace.id, CREDIT_COST, "video_generation_tavus", JSON.stringify({ script: script.substring(0, 100), duration: validatedDuration }));
      if (!updatedCredits) {
        return res.status(500).json({ message: "Failed to deduct credits" });
      }

      // Create video project record
      const project = await storage.createVideoProject({
        workspaceId: workspace.id,
        userId: user.id,
        prompt: script,
        negativePrompt: null,
        provider: "tavus",
        model: "tavus",
        duration: validatedDuration,
        resolution: req.body.resolution, // Use validated resolution from checkExportQuality middleware
        withAudio: true,
        creditCost: 0, // Free tier provider
      } as any);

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
  app.get("/api/studio/video/projects", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      if (!user) {
        return res.status(401).json({ message: "Authentication required" });
      }

      // Get user's workspace
      const workspaces = await storage.getUserWorkspaces(user.id);
      if (!workspaces || workspaces.length === 0) {
        return res.status(404).json({ message: "No workspace found" });
      }
      const workspace = workspaces[0];

      const projects = await storage.getWorkspaceVideoProjects(workspace.id);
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

  // USAGE DASHBOARD ROUTES

  // Get usage dashboard data
  app.get("/api/usage/dashboard", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      if (!user) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const workspaces = await storage.getUserWorkspaces(user.id);
      if (!workspaces || workspaces.length === 0) {
        return res.status(404).json({ message: "No workspace found" });
      }
      const workspace = workspaces[0];

      const [subscription, credits, recentGenerations, projectCounts] = await Promise.all([
        storage.getWorkspaceSubscription(workspace.id),
        storage.getWorkspaceCredits(workspace.id),
        storage.getRecentProjects(workspace.id, 10),
        storage.getProjectCounts(workspace.id),
      ]);

      if (!subscription || !credits) {
        return res.status(500).json({ message: "Workspace data incomplete" });
      }

      const { getTierLimits } = await import("@shared/tier-config");
      const tierLimits = getTierLimits(subscription.tier);

      // Calculate monthly usage from credit transactions
      const transactions = await storage.getCreditTransactionsByPeriod(
        workspace.id,
        subscription.currentPeriodStart,
        subscription.currentPeriodEnd
      );
      const usedThisMonth = transactions
        .filter(t => t.amount < 0)
        .reduce((sum, t) => sum + Math.abs(t.amount), 0);

      const monthlyAllocation = tierLimits.monthlyCredits;
      const isUnlimited = monthlyAllocation === null;
      const balance = credits.balance;

      const creditsRemaining = balance;
      const creditsUsedPercent = monthlyAllocation && monthlyAllocation > 0 ? (usedThisMonth / monthlyAllocation) * 100 : 0;

      let lowCredits = false;
      let projectLimit = false;
      let suggestedTier: 'creator' | 'pro' | 'agency' = 'creator';

      // Check for low credits (only if not unlimited)
      if (!isUnlimited && monthlyAllocation && creditsRemaining < monthlyAllocation * 0.2) {
        lowCredits = true;
        if (subscription.tier === 'free') {
          suggestedTier = 'creator';
        } else if (subscription.tier === 'creator') {
          suggestedTier = 'pro';
        } else if (subscription.tier === 'pro') {
          suggestedTier = 'agency';
        }
      }

      // Check for project limit
      if (tierLimits.maxProjects !== null && projectCounts.total >= tierLimits.maxProjects * 0.67) {
        projectLimit = true;
        if (subscription.tier === 'free') {
          suggestedTier = 'creator';
        } else if (subscription.tier === 'creator') {
          suggestedTier = 'pro';
        } else if (subscription.tier === 'pro') {
          suggestedTier = 'agency';
        }
      }

      const dashboardData = {
        workspace: {
          id: workspace.id,
          name: workspace.name,
        },
        subscription: {
          tier: subscription.tier,
          status: subscription.status,
          currentPeriodStart: subscription.currentPeriodStart,
          currentPeriodEnd: subscription.currentPeriodEnd,
        },
        credits: {
          balance: creditsRemaining,
          monthlyAllocation: monthlyAllocation,
          usedThisMonth,
          isUnlimited,
        },
        tierLimits: {
          credits: tierLimits.monthlyCredits,
          resolution: tierLimits.maxResolution,
          projects: tierLimits.maxProjects,
          storage: tierLimits.storageGB,
          seats: tierLimits.maxSeats,
          features: {
            premiumTemplates: tierLimits.premiumTemplates,
            apiAccess: tierLimits.apiAccess,
            whiteLabel: tierLimits.whiteLabel,
            customIntegrations: tierLimits.customIntegrations,
          },
        },
        recentGenerations,
        projectCounts,
        upgradePrompts: {
          lowCredits,
          projectLimit,
          suggestedTier,
        },
      };

      res.json(dashboardData);
    } catch (error) {
      console.error("Dashboard error:", error);
      res.status(500).json({ message: sanitizeError(error) });
    }
  });

  // Get credit transactions with pagination
  app.get("/api/usage/transactions", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      if (!user) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const workspaces = await storage.getUserWorkspaces(user.id);
      if (!workspaces || workspaces.length === 0) {
        return res.status(404).json({ message: "No workspace found" });
      }
      const workspace = workspaces[0];

      const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);
      const offset = Math.max(parseInt(req.query.offset as string) || 0, 0);

      const result = await storage.getCreditTransactions(workspace.id, limit, offset);

      res.json(result);
    } catch (error) {
      console.error("Transactions error:", error);
      res.status(500).json({ message: sanitizeError(error) });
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
