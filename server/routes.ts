import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertBountySchema, insertParticipantSchema, insertImageProjectSchema } from "@shared/schema";
import { z } from "zod";
import { generateImage } from "./services/huggingface";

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

  // Create new bounty
  app.post("/api/bounties", async (req, res) => {
    try {
      console.log("Received bounty data:", JSON.stringify(req.body, null, 2));
      const validatedData = insertBountySchema.parse(req.body);
      console.log("Validated bounty data:", JSON.stringify(validatedData, null, 2));
      const bounty = await storage.createBounty(validatedData as any);
      res.status(201).json(bounty);
    } catch (error) {
      console.error("Bounty creation error:", error);
      if (error instanceof z.ZodError) {
        console.error("Detailed Zod validation errors:", JSON.stringify(error.errors, null, 2));
        return res.status(400).json({ 
          message: "Invalid bounty data", 
          errors: error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message,
            code: err.code
          }))
        });
      }
      res.status(500).json({ message: "Failed to create bounty" });
    }
  });

  // Update bounty
  app.put("/api/bounties/:id", async (req, res) => {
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
      res.status(500).json({ message: "Failed to update bounty" });
    }
  });

  // Delete bounty
  app.delete("/api/bounties/:id", async (req, res) => {
    try {
      const success = await storage.deleteBounty(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Bounty not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete bounty" });
    }
  });

  // PARTICIPANT ROUTES

  // Join a bounty
  app.post("/api/bounties/:id/join", async (req, res) => {
    try {
      const { username, email } = req.body;
      
      if (!username || !email) {
        return res.status(400).json({ message: "Username and email are required" });
      }

      const participantData = {
        bountyId: req.params.id,
        username,
        email,
      };

      const participant = await storage.joinBounty(participantData);
      
      if (!participant) {
        return res.status(400).json({ 
          message: "Unable to join bounty. It may be full or you may already be a participant." 
        });
      }

      res.status(201).json(participant);
    } catch (error) {
      res.status(500).json({ message: "Failed to join bounty" });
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
      const leaderboard = await storage.getBountyLeaderboard(req.params.id);
      res.json(leaderboard);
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

  // Generate image
  app.post("/api/studio/generate", async (req, res) => {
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
          console.error("Image generation error:", error);
          await storage.updateImageProject(project.id, {
            status: "failed",
            errorMessage: error.message,
          });
        });

      res.status(201).json(project);
    } catch (error) {
      console.error("Generate image error:", error);
      res.status(500).json({ message: "Failed to start image generation" });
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
