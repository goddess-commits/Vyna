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
  type Submission,
  type InsertSubmission,
  type User,
  type InsertUser,
  type UserNotificationPreferences,
  type InsertUserNotificationPreferences,
  type Workspace,
  type InsertWorkspace,
  type WorkspaceMember,
  type InsertWorkspaceMember,
  type Subscription,
  type InsertSubscription,
  type Credits,
  type InsertCredits,
  type CreditTransaction,
  type InsertCreditTransaction,
  type Template,
  type InsertTemplate,
  type BrandKit,
  type InsertBrandKit,
  bounties,
  participants,
  leaderboard,
  imageProjects,
  videoProjects,
  submissions,
  users,
  userNotificationPreferences,
  workspaces,
  workspaceMembers,
  subscriptions,
  credits,
  creditTransactions,
  templates,
  brandKits
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and, lt } from "drizzle-orm";

export interface IStorage {
  // User operations
  createUser(userData: InsertUser): Promise<User>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserById(id: string): Promise<User | undefined>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  
  // User notification preferences
  getUserNotificationPreferences(userId: string): Promise<UserNotificationPreferences | undefined>;
  createUserNotificationPreferences(preferencesData: InsertUserNotificationPreferences): Promise<UserNotificationPreferences>;
  updateUserNotificationPreferences(userId: string, updates: Partial<UserNotificationPreferences>): Promise<UserNotificationPreferences | undefined>;
  
  // Workspace operations
  createWorkspace(workspaceData: InsertWorkspace): Promise<Workspace>;
  getWorkspace(id: string): Promise<Workspace | undefined>;
  getUserWorkspaces(userId: string): Promise<Workspace[]>;
  updateWorkspace(id: string, updates: Partial<Workspace>): Promise<Workspace | undefined>;
  
  // Workspace members operations
  addWorkspaceMember(memberData: InsertWorkspaceMember): Promise<WorkspaceMember>;
  removeWorkspaceMember(workspaceId: string, userId: string): Promise<boolean>;
  getWorkspaceMembers(workspaceId: string): Promise<WorkspaceMember[]>;
  
  // Subscription operations
  createSubscription(subscriptionData: InsertSubscription): Promise<Subscription>;
  getWorkspaceSubscription(workspaceId: string): Promise<Subscription | undefined>;
  updateSubscription(id: string, updates: Partial<Subscription>): Promise<Subscription | undefined>;
  
  // Credits operations
  getWorkspaceCredits(workspaceId: string): Promise<Credits | undefined>;
  deductCredits(workspaceId: string, amount: number, reason: string, metadata?: string): Promise<Credits | undefined>;
  addCredits(workspaceId: string, amount: number, reason: string, metadata?: string): Promise<Credits | undefined>;
  createCreditTransaction(transactionData: InsertCreditTransaction): Promise<CreditTransaction>;
  resetMonthlyCredits(workspaceId: string, newBalance: number): Promise<Credits | undefined>;
  getCreditTransactionsByPeriod(workspaceId: string, startDate: Date | null, endDate: Date | null): Promise<CreditTransaction[]>;
  
  // Template operations
  getAllTemplates(): Promise<Template[]>;
  getTemplate(id: string): Promise<Template | undefined>;
  createTemplate(templateData: InsertTemplate): Promise<Template>;
  getTemplatesByCategory(category: string): Promise<Template[]>;
  incrementTemplateUsage(id: string): Promise<Template | undefined>;
  
  // Brand Kit operations
  createBrandKit(brandKitData: InsertBrandKit): Promise<BrandKit>;
  getWorkspaceBrandKits(workspaceId: string): Promise<BrandKit[]>;
  updateBrandKit(id: string, updates: Partial<BrandKit>): Promise<BrandKit | undefined>;
  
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
  
  // User submission credits (global per-user limit)
  getUserSubmissionCredits(email: string): Promise<{ credits: number; used: number; remaining: number } | undefined>;
  deductUserSubmissionCredit(email: string): Promise<User | undefined>;
  
  // Leaderboard operations
  getBountyLeaderboard(bountyId: string): Promise<LeaderboardEntry[]>;
  getBountyLeaderboardWithParticipants(bountyId: string): Promise<Array<LeaderboardEntry & { participant: Participant }>>;
  updateParticipantScore(bountyId: string, participantId: string, scoreIncrement: number): Promise<LeaderboardEntry | undefined>;
  getParticipantScore(bountyId: string, participantId: string): Promise<LeaderboardEntry | undefined>;
  
  // Submission operations
  createSubmission(submissionData: InsertSubmission): Promise<Submission>;
  getParticipantSubmissions(participantEmail: string): Promise<Array<Submission & { bounty: Bounty; participant: Participant }>>;
  getBountySubmissions(bountyId: string): Promise<Array<Submission & { participant: Participant }>>;
  updateSubmissionStatus(id: string, status: "pending" | "approved" | "rejected"): Promise<Submission | undefined>;
  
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
  getWorkspaceImageProjects(workspaceId: string): Promise<ImageProject[]>;
  updateImageProject(id: string, updates: Partial<ImageProject>): Promise<ImageProject | undefined>;
  deleteImageProject(id: string): Promise<boolean>;
  toggleImageFavorite(id: string): Promise<ImageProject | undefined>;
  
  // Video Project operations
  createVideoProject(projectData: InsertVideoProject): Promise<VideoProject>;
  getVideoProject(id: string): Promise<VideoProject | undefined>;
  getWorkspaceVideoProjects(workspaceId: string): Promise<VideoProject[]>;
  updateVideoProject(id: string, updates: Partial<VideoProject>): Promise<VideoProject | undefined>;
  deleteVideoProject(id: string): Promise<boolean>;
  toggleVideoFavorite(id: string): Promise<VideoProject | undefined>;
  
  // Usage Dashboard operations
  getRecentProjects(workspaceId: string, limit: number): Promise<Array<{ id: string; type: 'image' | 'video'; prompt: string; status: string; creditCost: number; createdAt: Date }>>;
  getCreditTransactions(workspaceId: string, limit: number, offset: number): Promise<{ transactions: CreditTransaction[]; total: number }>;
  getProjectCounts(workspaceId: string): Promise<{ total: number; active: number }>;
  
  // Template operations
  getAllTemplates(): Promise<Template[]>;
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

  // User operations
  async createUser(userData: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async getUserById(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  // User notification preferences operations
  async getUserNotificationPreferences(userId: string): Promise<UserNotificationPreferences | undefined> {
    const [preferences] = await db
      .select()
      .from(userNotificationPreferences)
      .where(eq(userNotificationPreferences.userId, userId));
    return preferences || undefined;
  }

  async createUserNotificationPreferences(preferencesData: InsertUserNotificationPreferences): Promise<UserNotificationPreferences> {
    const [preferences] = await db
      .insert(userNotificationPreferences)
      .values(preferencesData)
      .returning();
    return preferences;
  }

  async updateUserNotificationPreferences(userId: string, updates: Partial<UserNotificationPreferences>): Promise<UserNotificationPreferences | undefined> {
    const [preferences] = await db
      .update(userNotificationPreferences)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(userNotificationPreferences.userId, userId))
      .returning();
    return preferences || undefined;
  }

  // Workspace operations
  async createWorkspace(workspaceData: InsertWorkspace): Promise<Workspace> {
    const [workspace] = await db.insert(workspaces).values(workspaceData).returning();
    
    // Create default subscription for workspace
    await this.createSubscription({
      workspaceId: workspace.id,
      tier: "free",
      status: "active"
    });
    
    // Create default credits for workspace
    await db.insert(credits).values({
      workspaceId: workspace.id,
      balance: 250,
      used: 0
    });
    
    return workspace;
  }

  async getWorkspace(id: string): Promise<Workspace | undefined> {
    const [workspace] = await db.select().from(workspaces).where(eq(workspaces.id, id));
    return workspace || undefined;
  }

  async getUserWorkspaces(userId: string): Promise<Workspace[]> {
    // Get workspaces where user is owner or member
    const ownedWorkspaces = await db
      .select()
      .from(workspaces)
      .where(eq(workspaces.ownerId, userId));
    
    const memberWorkspaces = await db
      .select({
        id: workspaces.id,
        name: workspaces.name,
        ownerId: workspaces.ownerId,
        createdAt: workspaces.createdAt,
        updatedAt: workspaces.updatedAt
      })
      .from(workspaceMembers)
      .innerJoin(workspaces, eq(workspaceMembers.workspaceId, workspaces.id))
      .where(eq(workspaceMembers.userId, userId));
    
    // Combine and deduplicate
    const allWorkspaces = [...ownedWorkspaces, ...memberWorkspaces];
    const uniqueWorkspaces = Array.from(
      new Map(allWorkspaces.map(w => [w.id, w])).values()
    );
    
    return uniqueWorkspaces;
  }

  async updateWorkspace(id: string, updates: Partial<Workspace>): Promise<Workspace | undefined> {
    const [workspace] = await db
      .update(workspaces)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(workspaces.id, id))
      .returning();
    return workspace || undefined;
  }

  // Workspace members operations
  async addWorkspaceMember(memberData: InsertWorkspaceMember): Promise<WorkspaceMember> {
    const [member] = await db.insert(workspaceMembers).values(memberData).returning();
    return member;
  }

  async removeWorkspaceMember(workspaceId: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(workspaceMembers)
      .where(and(
        eq(workspaceMembers.workspaceId, workspaceId),
        eq(workspaceMembers.userId, userId)
      ));
    return (result.rowCount ?? 0) > 0;
  }

  async getWorkspaceMembers(workspaceId: string): Promise<WorkspaceMember[]> {
    return await db
      .select()
      .from(workspaceMembers)
      .where(eq(workspaceMembers.workspaceId, workspaceId));
  }

  // Subscription operations
  async createSubscription(subscriptionData: InsertSubscription): Promise<Subscription> {
    const [subscription] = await db.insert(subscriptions).values(subscriptionData).returning();
    return subscription;
  }

  async getWorkspaceSubscription(workspaceId: string): Promise<Subscription | undefined> {
    const [subscription] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.workspaceId, workspaceId));
    return subscription || undefined;
  }

  async updateSubscription(id: string, updates: Partial<Subscription>): Promise<Subscription | undefined> {
    const [subscription] = await db
      .update(subscriptions)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(subscriptions.id, id))
      .returning();
    return subscription || undefined;
  }

  // Credits operations
  async getWorkspaceCredits(workspaceId: string): Promise<Credits | undefined> {
    const [workspaceCredits] = await db
      .select()
      .from(credits)
      .where(eq(credits.workspaceId, workspaceId));
    return workspaceCredits || undefined;
  }

  async deductCredits(workspaceId: string, amount: number, reason: string, metadata?: string): Promise<Credits | undefined> {
    try {
      const workspaceCredits = await this.getWorkspaceCredits(workspaceId);
      if (!workspaceCredits || workspaceCredits.balance < amount) {
        return undefined; // Insufficient credits
      }

      const [updated] = await db
        .update(credits)
        .set({
          balance: sql`${credits.balance} - ${amount}`,
          used: sql`${credits.used} + ${amount}`,
          updatedAt: new Date()
        })
        .where(eq(credits.workspaceId, workspaceId))
        .returning();

      // Create transaction record
      if (updated) {
        await this.createCreditTransaction({
          workspaceId,
          amount: -amount,
          balanceAfter: updated.balance,
          reason,
          metadata
        });
      }

      return updated || undefined;
    } catch (error) {
      console.error("Error deducting credits:", error);
      return undefined;
    }
  }

  async addCredits(workspaceId: string, amount: number, reason: string, metadata?: string): Promise<Credits | undefined> {
    try {
      const [updated] = await db
        .update(credits)
        .set({
          balance: sql`${credits.balance} + ${amount}`,
          updatedAt: new Date()
        })
        .where(eq(credits.workspaceId, workspaceId))
        .returning();

      // Create transaction record
      if (updated) {
        await this.createCreditTransaction({
          workspaceId,
          amount,
          balanceAfter: updated.balance,
          reason,
          metadata
        });
      }

      return updated || undefined;
    } catch (error) {
      console.error("Error adding credits:", error);
      return undefined;
    }
  }

  async createCreditTransaction(transactionData: InsertCreditTransaction): Promise<CreditTransaction> {
    const [transaction] = await db.insert(creditTransactions).values(transactionData).returning();
    return transaction;
  }

  async resetMonthlyCredits(workspaceId: string, newBalance: number): Promise<Credits | undefined> {
    try {
      const [updated] = await db
        .update(credits)
        .set({
          balance: newBalance,
          used: 0,
          lastResetAt: new Date(),
          updatedAt: new Date()
        })
        .where(eq(credits.workspaceId, workspaceId))
        .returning();

      // Create transaction record
      if (updated) {
        await this.createCreditTransaction({
          workspaceId,
          amount: newBalance,
          balanceAfter: newBalance,
          reason: "monthly_reset",
          metadata: JSON.stringify({ previousBalance: updated.balance })
        });
      }

      return updated || undefined;
    } catch (error) {
      console.error("Error resetting monthly credits:", error);
      return undefined;
    }
  }

  // Template operations
  async getAllTemplates(): Promise<Template[]> {
    return await db
      .select()
      .from(templates)
      .orderBy(desc(templates.usageCount), desc(templates.createdAt));
  }

  async getTemplate(id: string): Promise<Template | undefined> {
    const [template] = await db.select().from(templates).where(eq(templates.id, id));
    return template || undefined;
  }

  async createTemplate(templateData: InsertTemplate): Promise<Template> {
    const [template] = await db.insert(templates).values(templateData).returning();
    return template;
  }

  async getTemplatesByCategory(category: string): Promise<Template[]> {
    return await db
      .select()
      .from(templates)
      .where(eq(templates.category, category as any))
      .orderBy(desc(templates.usageCount));
  }

  async incrementTemplateUsage(id: string): Promise<Template | undefined> {
    const [template] = await db
      .update(templates)
      .set({ 
        usageCount: sql`${templates.usageCount} + 1`,
        updatedAt: new Date()
      })
      .where(eq(templates.id, id))
      .returning();
    return template || undefined;
  }

  // Brand Kit operations
  async createBrandKit(brandKitData: InsertBrandKit): Promise<BrandKit> {
    const [brandKit] = await db.insert(brandKits).values(brandKitData).returning();
    return brandKit;
  }

  async getWorkspaceBrandKits(workspaceId: string): Promise<BrandKit[]> {
    return await db
      .select()
      .from(brandKits)
      .where(eq(brandKits.workspaceId, workspaceId))
      .orderBy(desc(brandKits.createdAt));
  }

  async updateBrandKit(id: string, updates: Partial<BrandKit>): Promise<BrandKit | undefined> {
    const [brandKit] = await db
      .update(brandKits)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(brandKits.id, id))
      .returning();
    return brandKit || undefined;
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

  async getCreatorBounties(creatorId: string): Promise<Bounty[]> {
    return await db
      .select()
      .from(bounties)
      .where(eq(bounties.creatorId, creatorId))
      .orderBy(desc(bounties.createdAt));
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

  // User submission credits (global per-user limit, not per-bounty)
  async getUserSubmissionCredits(email: string): Promise<{ credits: number; used: number; remaining: number } | undefined> {
    const user = await this.getUserByEmail(email);
    if (!user) return undefined;
    
    return {
      credits: user.submissionCredits,
      used: user.submissionsUsed,
      remaining: user.submissionCredits - user.submissionsUsed,
    };
  }

  async deductUserSubmissionCredit(email: string): Promise<User | undefined> {
    const [updatedUser] = await db
      .update(users)
      .set({ 
        submissionsUsed: sql`${users.submissionsUsed} + 1` 
      })
      .where(eq(users.email, email))
      .returning();
    
    return updatedUser || undefined;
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

  // Submission operations
  async createSubmission(submissionData: InsertSubmission): Promise<Submission> {
    const [submission] = await db
      .insert(submissions)
      .values(submissionData)
      .returning();
    return submission;
  }

  async getParticipantSubmissions(participantEmail: string): Promise<Array<any>> {
    // First get the base submissions
    const baseResults = await db
      .select({
        id: submissions.id,
        bountyId: submissions.bountyId,
        participantId: submissions.participantId,
        imageProjectId: submissions.imageProjectId,
        videoProjectId: submissions.videoProjectId,
        status: submissions.status,
        submittedAt: submissions.submittedAt,
        bounty: bounties,
        participant: participants,
        leaderboardScore: leaderboard.currentScore,
        imageUrl: imageProjects.imageUrl,
        videoUrl: videoProjects.videoUrl,
      })
      .from(submissions)
      .innerJoin(bounties, eq(submissions.bountyId, bounties.id))
      .innerJoin(participants, eq(submissions.participantId, participants.id))
      .leftJoin(leaderboard, and(
        eq(leaderboard.bountyId, submissions.bountyId),
        eq(leaderboard.participantId, submissions.participantId)
      ))
      .leftJoin(imageProjects, eq(imageProjects.id, submissions.imageProjectId))
      .leftJoin(videoProjects, eq(videoProjects.id, submissions.videoProjectId))
      .where(eq(participants.email, participantEmail))
      .orderBy(desc(submissions.submittedAt));
    
    // Calculate leaderboard position for each submission
    const resultsWithPosition = await Promise.all(
      baseResults.map(async (result) => {
        let leaderboardPosition = null;
        
        if (result.leaderboardScore !== null) {
          // Get all leaderboard entries for this bounty ordered by score
          const bountyLeaderboard = await db
            .select({
              participantId: leaderboard.participantId,
              currentScore: leaderboard.currentScore,
            })
            .from(leaderboard)
            .where(eq(leaderboard.bountyId, result.bountyId))
            .orderBy(desc(leaderboard.currentScore));
          
          // Find the participant's position (1-indexed)
          const position = bountyLeaderboard.findIndex(
            entry => entry.participantId === result.participantId
          );
          leaderboardPosition = position >= 0 ? position + 1 : null;
        }
        
        return {
          ...result,
          leaderboardPosition,
        };
      })
    );
    
    return resultsWithPosition;
  }

  async getBountySubmissions(bountyId: string): Promise<Array<Submission & { participant: Participant }>> {
    const results = await db
      .select({
        id: submissions.id,
        bountyId: submissions.bountyId,
        participantId: submissions.participantId,
        imageProjectId: submissions.imageProjectId,
        videoProjectId: submissions.videoProjectId,
        status: submissions.status,
        submittedAt: submissions.submittedAt,
        participant: participants,
      })
      .from(submissions)
      .innerJoin(participants, eq(submissions.participantId, participants.id))
      .where(eq(submissions.bountyId, bountyId))
      .orderBy(desc(submissions.submittedAt));
    
    return results;
  }

  async updateSubmissionStatus(id: string, status: "pending" | "approved" | "rejected"): Promise<Submission | undefined> {
    const [submission] = await db
      .update(submissions)
      .set({ status })
      .where(eq(submissions.id, id))
      .returning();
    return submission || undefined;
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

  async getWorkspaceImageProjects(workspaceId: string): Promise<ImageProject[]> {
    return await db
      .select()
      .from(imageProjects)
      .where(eq(imageProjects.workspaceId, workspaceId))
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
        .set({ isFavorite: !project.isFavorite })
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
    const [project] = await db.insert(videoProjects).values([projectData]).returning();
    return project;
  }

  async getVideoProject(id: string): Promise<VideoProject | undefined> {
    const [project] = await db.select().from(videoProjects).where(eq(videoProjects.id, id));
    return project || undefined;
  }

  async getWorkspaceVideoProjects(workspaceId: string): Promise<VideoProject[]> {
    return await db
      .select()
      .from(videoProjects)
      .where(eq(videoProjects.workspaceId, workspaceId))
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
        .set({ isFavorite: !project.isFavorite })
        .where(eq(videoProjects.id, id))
        .returning();
      return updated || undefined;
    } catch (error) {
      console.error("Error toggling favorite:", error);
      return undefined;
    }
  }

  // Usage Dashboard operations
  async getRecentProjects(workspaceId: string, limit: number): Promise<Array<{ id: string; type: 'image' | 'video'; prompt: string; status: string; creditCost: number; createdAt: Date }>> {
    const imageProjs = await db
      .select({
        id: imageProjects.id,
        prompt: imageProjects.prompt,
        status: imageProjects.status,
        creditCost: imageProjects.creditCost,
        createdAt: imageProjects.createdAt,
      })
      .from(imageProjects)
      .where(eq(imageProjects.workspaceId, workspaceId))
      .orderBy(desc(imageProjects.createdAt))
      .limit(limit);

    const videoProjs = await db
      .select({
        id: videoProjects.id,
        prompt: videoProjects.prompt,
        status: videoProjects.status,
        creditCost: videoProjects.creditCost,
        createdAt: videoProjects.createdAt,
      })
      .from(videoProjects)
      .where(eq(videoProjects.workspaceId, workspaceId))
      .orderBy(desc(videoProjects.createdAt))
      .limit(limit);

    const allProjects = [
      ...imageProjs.map(p => ({ ...p, type: 'image' as const })),
      ...videoProjs.map(p => ({ ...p, type: 'video' as const })),
    ];

    return allProjects
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }

  async getCreditTransactions(workspaceId: string, limit: number, offset: number): Promise<{ transactions: CreditTransaction[]; total: number }> {
    const transactions = await db
      .select()
      .from(creditTransactions)
      .where(eq(creditTransactions.workspaceId, workspaceId))
      .orderBy(desc(creditTransactions.createdAt))
      .limit(limit)
      .offset(offset);

    const [{ count }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(creditTransactions)
      .where(eq(creditTransactions.workspaceId, workspaceId));

    return {
      transactions,
      total: count || 0,
    };
  }

  async getProjectCounts(workspaceId: string): Promise<{ total: number; active: number }> {
    const [imageCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(imageProjects)
      .where(eq(imageProjects.workspaceId, workspaceId));

    const [videoCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(videoProjects)
      .where(eq(videoProjects.workspaceId, workspaceId));

    const [activeImageCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(imageProjects)
      .where(and(
        eq(imageProjects.workspaceId, workspaceId),
        eq(imageProjects.status, 'completed')
      ));

    const [activeVideoCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(videoProjects)
      .where(and(
        eq(videoProjects.workspaceId, workspaceId),
        eq(videoProjects.status, 'completed')
      ));

    return {
      total: (imageCount?.count || 0) + (videoCount?.count || 0),
      active: (activeImageCount?.count || 0) + (activeVideoCount?.count || 0),
    };
  }

  async getCreditTransactionsByPeriod(workspaceId: string, startDate: Date | null, endDate: Date | null): Promise<CreditTransaction[]> {
    try {
      let query = db
        .select()
        .from(creditTransactions)
        .where(eq(creditTransactions.workspaceId, workspaceId));

      // If both dates are provided, filter by date range
      if (startDate && endDate) {
        const transactions = await db
          .select()
          .from(creditTransactions)
          .where(and(
            eq(creditTransactions.workspaceId, workspaceId),
            sql`${creditTransactions.createdAt} >= ${startDate}`,
            sql`${creditTransactions.createdAt} <= ${endDate}`
          ))
          .orderBy(desc(creditTransactions.createdAt));
        return transactions;
      } else if (startDate) {
        const transactions = await db
          .select()
          .from(creditTransactions)
          .where(and(
            eq(creditTransactions.workspaceId, workspaceId),
            sql`${creditTransactions.createdAt} >= ${startDate}`
          ))
          .orderBy(desc(creditTransactions.createdAt));
        return transactions;
      }

      // No date filter, return all transactions
      return await query.orderBy(desc(creditTransactions.createdAt));
    } catch (error) {
      console.error("Error getting credit transactions by period:", error);
      return [];
    }
  }
}

export const storage = new DatabaseStorage();
