import { 
  type Bounty, 
  type InsertBounty, 
  type Participant, 
  type InsertParticipant,
  type LeaderboardEntry,
  type InsertLeaderboard,
  type ImageProject,
  type InsertImageProject,
  type VideoProject,
  type InsertVideoProject,
  type UserCredits,
  type InsertUserCredits,
  type ProviderCredits,
  type InsertProviderCredits,
  bounties,
  participants,
  leaderboard,
  imageProjects,
  videoProjects,
  userCredits,
  providerCredits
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
  incrementBountyViews(id: string): Promise<Bounty | undefined>;
  
  // Participant operations
  joinBounty(participantData: InsertParticipant): Promise<Participant | null>;
  leaveBounty(bountyId: string, participantId: string): Promise<boolean>;
  getBountyParticipants(bountyId: string): Promise<Participant[]>;
  getParticipant(participantId: string): Promise<Participant | undefined>;
  
  // Leaderboard operations
  getBountyLeaderboard(bountyId: string): Promise<LeaderboardEntry[]>;
  getBountyLeaderboardWithParticipants(bountyId: string): Promise<Array<LeaderboardEntry & { participant: Participant }>>;
  updateParticipantScore(bountyId: string, participantId: string, scoreIncrement: number): Promise<LeaderboardEntry | undefined>;
  getParticipantScore(bountyId: string, participantId: string): Promise<LeaderboardEntry | undefined>;
  
  // Stats and Analytics operations
  getPlatformStats(): Promise<{
    totalRewards: string;
    activeCreators: number;
    totalCampaigns: number;
    totalViews: number;
  }>;
  getTopCreators(limit?: number): Promise<Array<{
    participantId: string;
    username: string;
    email: string;
    totalEarnings: string;
    bountiesCompleted: number;
    totalScore: number;
  }>>;
  
  // Image Project operations
  createImageProject(projectData: InsertImageProject): Promise<ImageProject>;
  getImageProject(id: string): Promise<ImageProject | undefined>;
  getUserImageProjects(userId: string): Promise<ImageProject[]>;
  updateImageProject(id: string, updates: Partial<ImageProject>): Promise<ImageProject | undefined>;
  deleteImageProject(id: string): Promise<boolean>;
  toggleImageFavorite(id: string): Promise<ImageProject | undefined>;
  
  // Video Project operations
  createVideoProject(projectData: InsertVideoProject): Promise<VideoProject>;
  getVideoProject(id: string): Promise<VideoProject | undefined>;
  getUserVideoProjects(userId: string): Promise<VideoProject[]>;
  updateVideoProject(id: string, updates: Partial<VideoProject>): Promise<VideoProject | undefined>;
  deleteVideoProject(id: string): Promise<boolean>;
  toggleVideoFavorite(id: string): Promise<VideoProject | undefined>;
  
  // User Credits operations
  getUserCredits(userId: string): Promise<UserCredits | undefined>;
  createUserCredits(creditsData: InsertUserCredits): Promise<UserCredits>;
  updateUserCredits(userId: string, updates: Partial<UserCredits>): Promise<UserCredits | undefined>;
  incrementImageGenerationCount(userId: string): Promise<UserCredits | undefined>;
  incrementVideoGenerationCount(userId: string): Promise<UserCredits | undefined>;
  
  // Provider Credits operations
  getProviderCredits(userId: string, provider: string): Promise<ProviderCredits | undefined>;
  getAllProviderCredits(userId: string): Promise<ProviderCredits[]>;
  createProviderCredits(creditsData: InsertProviderCredits): Promise<ProviderCredits>;
  useProviderCredit(userId: string, provider: string, amount: number): Promise<ProviderCredits | undefined>;
  resetDailyCredits(userId: string, provider: string): Promise<ProviderCredits | undefined>;
  checkAndResetExpiredCredits(userId: string, provider: string): Promise<ProviderCredits | undefined>;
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

  async incrementBountyViews(id: string): Promise<Bounty | undefined> {
    try {
      const [bounty] = await db
        .update(bounties)
        .set({ 
          views: sql`${bounties.views} + 1`,
          updatedAt: new Date()
        })
        .where(eq(bounties.id, id))
        .returning();
      return bounty || undefined;
    } catch (error) {
      console.error("Error incrementing bounty views:", error);
      return undefined;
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

  async getBountyLeaderboardWithParticipants(bountyId: string): Promise<Array<LeaderboardEntry & { participant: Participant }>> {
    const results = await db
      .select({
        id: leaderboard.id,
        bountyId: leaderboard.bountyId,
        participantId: leaderboard.participantId,
        currentScore: leaderboard.currentScore,
        actionsCompleted: leaderboard.actionsCompleted,
        lastActionAt: leaderboard.lastActionAt,
        participant: participants,
      })
      .from(leaderboard)
      .innerJoin(participants, eq(leaderboard.participantId, participants.id))
      .where(eq(leaderboard.bountyId, bountyId))
      .orderBy(desc(leaderboard.currentScore));
    
    return results;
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

  // Stats and Analytics operations
  async getPlatformStats(): Promise<{
    totalRewards: string;
    activeCreators: number;
    totalCampaigns: number;
    totalViews: number;
  }> {
    try {
      // Get total rewards from all active bounties
      const [rewardsResult] = await db
        .select({ 
          total: sql<string>`COALESCE(SUM(CAST(${bounties.prizePool} AS DECIMAL)), 0)::text` 
        })
        .from(bounties)
        .where(eq(bounties.status, "active"));

      // Get count of unique participants (active creators)
      const [creatorsResult] = await db
        .select({ 
          count: sql<number>`COUNT(DISTINCT ${participants.email})` 
        })
        .from(participants)
        .where(eq(participants.status, "active"));

      // Get total number of bounties
      const [campaignsResult] = await db
        .select({ 
          count: sql<number>`COUNT(*)` 
        })
        .from(bounties);

      // Get total views across all bounties
      const [viewsResult] = await db
        .select({ 
          total: sql<number>`COALESCE(SUM(${bounties.views}), 0)` 
        })
        .from(bounties);

      return {
        totalRewards: rewardsResult?.total || "0",
        activeCreators: Number(creatorsResult?.count) || 0,
        totalCampaigns: Number(campaignsResult?.count) || 0,
        totalViews: Number(viewsResult?.total) || 0,
      };
    } catch (error) {
      console.error("Error getting platform stats:", error);
      return {
        totalRewards: "0",
        activeCreators: 0,
        totalCampaigns: 0,
        totalViews: 0,
      };
    }
  }

  async getTopCreators(limit: number = 10): Promise<Array<{
    participantId: string;
    username: string;
    email: string;
    totalEarnings: string;
    bountiesCompleted: number;
    totalScore: number;
  }>> {
    try {
      const results = await db
        .select({
          participantId: participants.id,
          username: participants.username,
          email: participants.email,
          totalScore: sql<number>`COALESCE(SUM(${leaderboard.currentScore}), 0)`,
          bountiesCompleted: sql<number>`COUNT(DISTINCT ${leaderboard.bountyId})`,
          totalEarnings: sql<string>`COALESCE(SUM(
            CAST(${bounties.prizePool} AS DECIMAL) * 
            (CAST(${leaderboard.currentScore} AS DECIMAL) / NULLIF(
              (SELECT SUM(l2.current_score) 
               FROM ${leaderboard} l2 
               WHERE l2.bounty_id = ${leaderboard.bountyId}), 0
            ))
          ), 0)::text`,
        })
        .from(participants)
        .leftJoin(leaderboard, eq(participants.id, leaderboard.participantId))
        .leftJoin(bounties, eq(leaderboard.bountyId, bounties.id))
        .where(eq(participants.status, "active"))
        .groupBy(participants.id, participants.username, participants.email)
        .orderBy(desc(sql`COALESCE(SUM(${leaderboard.currentScore}), 0)`))
        .limit(limit);

      return results.map(r => ({
        participantId: r.participantId,
        username: r.username,
        email: r.email,
        totalEarnings: r.totalEarnings || "0",
        bountiesCompleted: Number(r.bountiesCompleted) || 0,
        totalScore: Number(r.totalScore) || 0,
      }));
    } catch (error) {
      console.error("Error getting top creators:", error);
      return [];
    }
  }

  // Image Project operations
  async createImageProject(projectData: InsertImageProject): Promise<ImageProject> {
    const [project] = await db.insert(imageProjects).values(projectData).returning();
    return project;
  }

  async getImageProject(id: string): Promise<ImageProject | undefined> {
    const [project] = await db.select().from(imageProjects).where(eq(imageProjects.id, id));
    return project || undefined;
  }

  async getUserImageProjects(userId: string): Promise<ImageProject[]> {
    return await db
      .select()
      .from(imageProjects)
      .where(eq(imageProjects.userId, userId))
      .orderBy(desc(imageProjects.createdAt));
  }

  async updateImageProject(id: string, updates: Partial<ImageProject>): Promise<ImageProject | undefined> {
    const [project] = await db
      .update(imageProjects)
      .set(updates)
      .where(eq(imageProjects.id, id))
      .returning();
    return project || undefined;
  }

  async deleteImageProject(id: string): Promise<boolean> {
    const result = await db.delete(imageProjects).where(eq(imageProjects.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async toggleImageFavorite(id: string): Promise<ImageProject | undefined> {
    try {
      const project = await this.getImageProject(id);
      if (!project) return undefined;

      const [updated] = await db
        .update(imageProjects)
        .set({ isFavorite: project.isFavorite === 1 ? 0 : 1 })
        .where(eq(imageProjects.id, id))
        .returning();
      return updated || undefined;
    } catch (error) {
      console.error("Error toggling favorite:", error);
      return undefined;
    }
  }

  // Video Project operations
  async createVideoProject(projectData: InsertVideoProject): Promise<VideoProject> {
    const [project] = await db.insert(videoProjects).values(projectData).returning();
    return project;
  }

  async getVideoProject(id: string): Promise<VideoProject | undefined> {
    const [project] = await db.select().from(videoProjects).where(eq(videoProjects.id, id));
    return project || undefined;
  }

  async getUserVideoProjects(userId: string): Promise<VideoProject[]> {
    return await db
      .select()
      .from(videoProjects)
      .where(eq(videoProjects.userId, userId))
      .orderBy(desc(videoProjects.createdAt));
  }

  async updateVideoProject(id: string, updates: Partial<VideoProject>): Promise<VideoProject | undefined> {
    const [project] = await db
      .update(videoProjects)
      .set(updates)
      .where(eq(videoProjects.id, id))
      .returning();
    return project || undefined;
  }

  async deleteVideoProject(id: string): Promise<boolean> {
    const result = await db.delete(videoProjects).where(eq(videoProjects.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async toggleVideoFavorite(id: string): Promise<VideoProject | undefined> {
    try {
      const project = await this.getVideoProject(id);
      if (!project) return undefined;

      const [updated] = await db
        .update(videoProjects)
        .set({ isFavorite: project.isFavorite === 1 ? 0 : 1 })
        .where(eq(videoProjects.id, id))
        .returning();
      return updated || undefined;
    } catch (error) {
      console.error("Error toggling favorite:", error);
      return undefined;
    }
  }

  // User Credits operations
  async getUserCredits(userId: string): Promise<UserCredits | undefined> {
    const [credits] = await db.select().from(userCredits).where(eq(userCredits.userId, userId));
    return credits || undefined;
  }

  async createUserCredits(creditsData: InsertUserCredits): Promise<UserCredits> {
    const [credits] = await db.insert(userCredits).values(creditsData).returning();
    return credits;
  }

  async updateUserCredits(userId: string, updates: Partial<UserCredits>): Promise<UserCredits | undefined> {
    const updateData: any = { ...updates, updatedAt: new Date() };
    
    const [credits] = await db
      .update(userCredits)
      .set(updateData)
      .where(eq(userCredits.userId, userId))
      .returning();
    return credits || undefined;
  }

  async incrementImageGenerationCount(userId: string): Promise<UserCredits | undefined> {
    try {
      // Get or create user credits
      let credits = await this.getUserCredits(userId);
      if (!credits) {
        credits = await this.createUserCredits({ userId, tier: "free" });
      }

      const [updated] = await db
        .update(userCredits)
        .set({
          imageGenerationsCount: sql`${userCredits.imageGenerationsCount} + 1`,
          updatedAt: new Date()
        })
        .where(eq(userCredits.userId, userId))
        .returning();
      return updated || undefined;
    } catch (error) {
      console.error("Error incrementing generation count:", error);
      return undefined;
    }
  }

  async incrementVideoGenerationCount(userId: string): Promise<UserCredits | undefined> {
    try {
      // Get or create user credits
      let credits = await this.getUserCredits(userId);
      if (!credits) {
        credits = await this.createUserCredits({ userId, tier: "free" });
      }

      const [updated] = await db
        .update(userCredits)
        .set({
          videoGenerationsCount: sql`${userCredits.videoGenerationsCount} + 1`,
          updatedAt: new Date()
        })
        .where(eq(userCredits.userId, userId))
        .returning();
      return updated || undefined;
    } catch (error) {
      console.error("Error incrementing video generation count:", error);
      return undefined;
    }
  }

  // Provider Credits operations
  async getProviderCredits(userId: string, provider: string): Promise<ProviderCredits | undefined> {
    const [credits] = await db
      .select()
      .from(providerCredits)
      .where(and(eq(providerCredits.userId, userId), eq(providerCredits.provider, provider as any)));
    return credits || undefined;
  }

  async getAllProviderCredits(userId: string): Promise<ProviderCredits[]> {
    return await db
      .select()
      .from(providerCredits)
      .where(eq(providerCredits.userId, userId));
  }

  async createProviderCredits(creditsData: InsertProviderCredits): Promise<ProviderCredits> {
    const [credits] = await db.insert(providerCredits).values(creditsData).returning();
    return credits;
  }

  async useProviderCredit(userId: string, provider: string, amount: number = 1): Promise<ProviderCredits | undefined> {
    try {
      const credits = await this.getProviderCredits(userId, provider);
      if (!credits) return undefined;

      const [updated] = await db
        .update(providerCredits)
        .set({
          dailyUsed: sql`${providerCredits.dailyUsed} + ${amount}`,
          updatedAt: new Date()
        })
        .where(and(eq(providerCredits.userId, userId), eq(providerCredits.provider, provider as any)))
        .returning();
      return updated || undefined;
    } catch (error) {
      console.error("Error using provider credit:", error);
      return undefined;
    }
  }

  async resetDailyCredits(userId: string, provider: string): Promise<ProviderCredits | undefined> {
    const [updated] = await db
      .update(providerCredits)
      .set({
        dailyUsed: 0,
        lastResetAt: new Date(),
        updatedAt: new Date()
      })
      .where(and(eq(providerCredits.userId, userId), eq(providerCredits.provider, provider as any)))
      .returning();
    return updated || undefined;
  }

  async checkAndResetExpiredCredits(userId: string, provider: string): Promise<ProviderCredits | undefined> {
    try {
      const credits = await this.getProviderCredits(userId, provider);
      if (!credits) return undefined;

      // Check if it's been more than 24 hours since last reset
      const now = new Date();
      const lastReset = new Date(credits.lastResetAt);
      const hoursSinceReset = (now.getTime() - lastReset.getTime()) / (1000 * 60 * 60);

      if (hoursSinceReset >= 24) {
        return await this.resetDailyCredits(userId, provider);
      }

      return credits;
    } catch (error) {
      console.error("Error checking/resetting expired credits:", error);
      return undefined;
    }
  }
}

export const storage = new DatabaseStorage();
