import { 
  type Bounty, 
  type InsertBounty, 
  type Participant, 
  type InsertParticipant,
  type LeaderboardEntry,
  type InsertLeaderboard,
  type VideoEngagement,
  type InsertVideoEngagement,
  bounties,
  participants,
  leaderboard,
  videoEngagement
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and, lt } from "drizzle-orm";

export interface IStorage {
  // Bounty operations
  getBounty(id: string): Promise<Bounty | undefined>;
  getAllBounties(): Promise<Bounty[]>;
  createBounty(bounty: InsertBounty): Promise<Bounty>;
  updateBounty(id: string, updates: Partial<InsertBounty>): Promise<Bounty | undefined>;
  deleteBounty(id: string): Promise<boolean>;
  deleteExpiredBounties(): Promise<number>;
  
  // Participant operations
  joinBounty(participantData: InsertParticipant): Promise<Participant | null>;
  leaveBounty(bountyId: string, participantId: string): Promise<boolean>;
  getBountyParticipants(bountyId: string): Promise<Participant[]>;
  getParticipant(participantId: string): Promise<Participant | undefined>;
  
  // Leaderboard operations
  getBountyLeaderboard(bountyId: string): Promise<LeaderboardEntry[]>;
  updateParticipantScore(bountyId: string, participantId: string, scoreIncrement: number): Promise<LeaderboardEntry | undefined>;
  getParticipantScore(bountyId: string, participantId: string): Promise<LeaderboardEntry | undefined>;
  
  // Video engagement analytics operations
  createVideoEngagement(engagement: InsertVideoEngagement): Promise<VideoEngagement>;
  getVideoEngagement(bountyId: string): Promise<VideoEngagement[]>;
  updateVideoEngagement(id: string, updates: Partial<InsertVideoEngagement>): Promise<VideoEngagement | undefined>;
}

export class DatabaseStorage implements IStorage {
  constructor() {
    // Initialize with some demo bounties
    // this.initializeDemoBounties(); // Disabled to allow clean feeds
  }

  private async initializeDemoBounties() {
    try {
      // Check if bounties already exist
      const existingBounties = await db.select().from(bounties).limit(1);
      if (existingBounties.length > 0) return;

      // Add demo bounties
      const demoBounties = [
        {
          title: "Social Media Challenge",
          description: "Create engaging content for our brand and earn points for every like, share, and comment you generate.",
          videoUrl: "https://example.com/video1",
          prizePool: "1000.00",
          pointsPerAction: 10,
          expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
          maxParticipants: 100,
          brandName: "TechCorp",
          brandLogo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face"
        },
        {
          title: "Product Review Contest",
          description: "Write detailed reviews of our latest product lineup and compete for the top reviewer spot.",
          prizePool: "500.00",
          pointsPerAction: 25,
          expiryDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days from now
          maxParticipants: null, // unlimited
          brandName: "ReviewBrand",
          brandLogo: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face"
        },
        {
          title: "Creative Design Challenge",
          description: "Submit your most creative designs using our brand guidelines. Best designs win big prizes!",
          videoUrl: "https://example.com/video2",
          prizePool: "2000.00",
          pointsPerAction: 50,
          expiryDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // 45 days from now
          maxParticipants: 50,
          brandName: "DesignStudio",
          brandLogo: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face"
        }
      ];

      await db.insert(bounties).values(demoBounties);
    } catch (error) {
      console.error("Error initializing demo bounties:", error);
    }
  }

  // Bounty operations
  async getBounty(id: string): Promise<Bounty | undefined> {
    const [bounty] = await db.select().from(bounties).where(eq(bounties.id, id));
    return bounty || undefined;
  }

  async getAllBounties(): Promise<Bounty[]> {
    // Clean up expired bounties before returning the list
    await this.deleteExpiredBounties();
    
    return await db.select().from(bounties).orderBy(desc(bounties.createdAt));
  }

  async createBounty(bountyData: InsertBounty): Promise<Bounty> {
    const [bounty] = await db.insert(bounties).values({
      ...bountyData,
      expiryDate: new Date(bountyData.expiryDate)
    }).returning();
    return bounty;
  }

  async updateBounty(id: string, updates: Partial<InsertBounty>): Promise<Bounty | undefined> {
    const updateData: any = { ...updates, updatedAt: new Date() };
    
    // Convert expiryDate string to Date if provided
    if (updates.expiryDate) {
      updateData.expiryDate = new Date(updates.expiryDate);
    }
    
    const [bounty] = await db
      .update(bounties)
      .set(updateData)
      .where(eq(bounties.id, id))
      .returning();
    return bounty || undefined;
  }

  async deleteBounty(id: string): Promise<boolean> {
    const result = await db.delete(bounties).where(eq(bounties.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async deleteExpiredBounties(): Promise<number> {
    try {
      const result = await db
        .delete(bounties)
        .where(lt(bounties.expiryDate, new Date()));
      
      const deletedCount = result.rowCount ?? 0;
      
      if (deletedCount > 0) {
        console.log(`Automatically deleted ${deletedCount} expired bounties`);
      }
      
      return deletedCount;
    } catch (error) {
      console.error("Error deleting expired bounties:", error);
      return 0;
    }
  }

  // Participant operations
  async joinBounty(participantData: InsertParticipant): Promise<Participant | null> {
    try {
      // Check if bounty exists and has space
      const bounty = await this.getBounty(participantData.bountyId);
      if (!bounty) return null;

      // Check participant limit
      if (bounty.maxParticipants && bounty.currentParticipants >= bounty.maxParticipants) {
        return null; // Bounty is full
      }

      // Check if user already joined
      const existingParticipant = await db
        .select()
        .from(participants)
        .where(and(
          eq(participants.bountyId, participantData.bountyId),
          eq(participants.email, participantData.email)
        ))
        .limit(1);

      if (existingParticipant.length > 0) {
        return null; // Already joined
      }

      // Create participant
      const [participant] = await db.insert(participants).values(participantData).returning();

      // Initialize leaderboard entry
      await db.insert(leaderboard).values({
        bountyId: participantData.bountyId,
        participantId: participant.id,
        currentScore: 0,
        actionsCompleted: 0,
      });

      // Update participant count
      await db
        .update(bounties)
        .set({ 
          currentParticipants: sql`${bounties.currentParticipants} + 1`,
          updatedAt: new Date()
        })
        .where(eq(bounties.id, participantData.bountyId));

      return participant;
    } catch (error) {
      console.error("Error joining bounty:", error);
      return null;
    }
  }

  async leaveBounty(bountyId: string, participantId: string): Promise<boolean> {
    try {
      // Remove participant
      const result = await db
        .delete(participants)
        .where(and(
          eq(participants.id, participantId),
          eq(participants.bountyId, bountyId)
        ));

      if ((result.rowCount ?? 0) > 0) {
        // Update participant count
        await db
          .update(bounties)
          .set({ 
            currentParticipants: sql`${bounties.currentParticipants} - 1`,
            updatedAt: new Date()
          })
          .where(eq(bounties.id, bountyId));
        return true;
      }
      return false;
    } catch (error) {
      console.error("Error leaving bounty:", error);
      return false;
    }
  }

  async getBountyParticipants(bountyId: string): Promise<Participant[]> {
    return await db.select().from(participants).where(eq(participants.bountyId, bountyId));
  }

  async getParticipant(participantId: string): Promise<Participant | undefined> {
    const [participant] = await db.select().from(participants).where(eq(participants.id, participantId));
    return participant || undefined;
  }

  // Leaderboard operations
  async getBountyLeaderboard(bountyId: string): Promise<LeaderboardEntry[]> {
    return await db
      .select()
      .from(leaderboard)
      .where(eq(leaderboard.bountyId, bountyId))
      .orderBy(desc(leaderboard.currentScore));
  }

  async updateParticipantScore(bountyId: string, participantId: string, scoreIncrement: number): Promise<LeaderboardEntry | undefined> {
    try {
      const [entry] = await db
        .update(leaderboard)
        .set({
          currentScore: sql`${leaderboard.currentScore} + ${scoreIncrement}`,
          actionsCompleted: sql`${leaderboard.actionsCompleted} + 1`,
          lastActionAt: new Date(),
        })
        .where(and(
          eq(leaderboard.bountyId, bountyId),
          eq(leaderboard.participantId, participantId)
        ))
        .returning();
      return entry || undefined;
    } catch (error) {
      console.error("Error updating participant score:", error);
      return undefined;
    }
  }

  async getParticipantScore(bountyId: string, participantId: string): Promise<LeaderboardEntry | undefined> {
    const [entry] = await db
      .select()
      .from(leaderboard)
      .where(and(
        eq(leaderboard.bountyId, bountyId),
        eq(leaderboard.participantId, participantId)
      ));
    return entry || undefined;
  }

  // Video engagement analytics operations
  async createVideoEngagement(engagement: InsertVideoEngagement): Promise<VideoEngagement> {
    const [newEngagement] = await db
      .insert(videoEngagement)
      .values(engagement)
      .returning();
      
    return newEngagement;
  }

  async getVideoEngagement(bountyId: string): Promise<VideoEngagement[]> {
    const engagements = await db
      .select()
      .from(videoEngagement)
      .where(eq(videoEngagement.bountyId, bountyId))
      .orderBy(desc(videoEngagement.createdAt));
      
    return engagements;
  }

  async updateVideoEngagement(id: string, updates: Partial<InsertVideoEngagement>): Promise<VideoEngagement | undefined> {
    const [updatedEngagement] = await db
      .update(videoEngagement)
      .set({
        ...updates,
        updatedAt: sql`now()`
      })
      .where(eq(videoEngagement.id, id))
      .returning();
      
    return updatedEngagement || undefined;
  }
}

export const storage = new DatabaseStorage();
