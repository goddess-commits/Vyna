import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertBountySchema, insertParticipantSchema, insertVideoEngagementSchema } from "@shared/schema";
import { z } from "zod";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";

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

  // VIDEO ENGAGEMENT ANALYTICS ROUTES

  // Create video engagement analytics
  app.post("/api/video-engagement", async (req, res) => {
    try {
      const validatedData = insertVideoEngagementSchema.parse(req.body);
      const engagement = await storage.createVideoEngagement(validatedData as any);
      res.status(201).json(engagement);
    } catch (error) {
      console.error("Video engagement tracking error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Invalid engagement data", 
          errors: error.errors 
        });
      }
      res.status(500).json({ message: "Failed to track video engagement" });
    }
  });

  // Get video engagement analytics for a bounty
  app.get("/api/bounties/:id/analytics", async (req, res) => {
    try {
      const analytics = await storage.getVideoEngagement(req.params.id);
      res.json(analytics);
    } catch (error) {
      console.error("Analytics retrieval error:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  // OBJECT STORAGE ROUTES

  // Get upload URL for object storage
  app.post("/api/objects/upload", async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: "Failed to get upload URL" });
    }
  });

  // Serve private objects
  app.get("/objects/:objectPath(*)", async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(
        req.path,
      );
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error checking object access:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  // Serve public objects
  app.get("/public-objects/:filePath(*)", async (req, res) => {
    const filePath = req.params.filePath;
    const objectStorageService = new ObjectStorageService();
    try {
      const file = await objectStorageService.searchPublicObject(filePath);
      if (!file) {
        return res.status(404).json({ error: "File not found" });
      }
      objectStorageService.downloadObject(file, res);
    } catch (error) {
      console.error("Error searching for public object:", error);
      return res.status(500).json({ error: "Internal server error" });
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

  const httpServer = createServer(app);
  return httpServer;
}
