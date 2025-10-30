import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, decimal, pgEnum, boolean } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const bountyStatusEnum = pgEnum("bounty_status", ["active", "completed", "expired"]);
export const participantStatusEnum = pgEnum("participant_status", ["active", "completed", "disqualified"]);
export const projectStatusEnum = pgEnum("project_status", ["pending", "processing", "completed", "failed"]);
export const projectTypeEnum = pgEnum("project_type", ["image", "video"]);
export const submissionStatusEnum = pgEnum("submission_status", ["pending", "approved", "rejected"]);
export const subscriptionTierEnum = pgEnum("subscription_tier", ["free", "creator", "pro", "agency"]);
export const subscriptionStatusEnum = pgEnum("subscription_status", ["active", "cancelled", "past_due", "trialing"]);
export const videoProviderEnum = pgEnum("video_provider", ["huggingface", "kling", "pika", "tavus"]);
export const templateCategoryEnum = pgEnum("template_category", ["product_demo", "testimonial", "social", "explainer", "promo", "announcement"]);
export const workspaceRoleEnum = pgEnum("workspace_role", ["owner", "admin", "member"]);

// Users Table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
  avatarUrl: text("avatar_url"),
  role: text("role"), // "creator", "participant", or null for first-time users
  submissionCredits: integer("submission_credits").notNull().default(10), // Free tier: 10 submissions per month
  submissionsUsed: integer("submissions_used").notNull().default(0),
  creditsLastResetAt: timestamp("credits_last_reset_at").notNull().default(sql`now()`), // Track monthly reset
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

// User Notification Preferences Table
export const userNotificationPreferences = pgTable("user_notification_preferences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }).unique(),
  emailNotifications: boolean("email_notifications").notNull().default(true),
  deadlineReminders: boolean("deadline_reminders").notNull().default(true),
  daysBeforeDeadline: integer("days_before_deadline").notNull().default(3), // 3, 7, or 14 days
  submissionUpdates: boolean("submission_updates").notNull().default(true),
  newBountyAlerts: boolean("new_bounty_alerts").notNull().default(true),
  categoryFilters: text("category_filters").array().notNull().default(sql`ARRAY[]::text[]`), // Empty = all categories
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

// Workspaces Table (for team collaboration)
export const workspaces = pgTable("workspaces", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  ownerId: varchar("owner_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

// Workspace Members Table
export const workspaceMembers = pgTable("workspace_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  workspaceId: varchar("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  role: workspaceRoleEnum("role").notNull().default("member"),
  joinedAt: timestamp("joined_at").notNull().default(sql`now()`),
});

// Subscriptions Table
export const subscriptions = pgTable("subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  workspaceId: varchar("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }).unique(),
  tier: subscriptionTierEnum("tier").notNull().default("free"),
  status: subscriptionStatusEnum("status").notNull().default("active"),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  stripePriceId: text("stripe_price_id"),
  currentPeriodStart: timestamp("current_period_start"),
  currentPeriodEnd: timestamp("current_period_end"),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").notNull().default(false),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

// Credits Table (monthly allocation per workspace)
export const credits = pgTable("credits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  workspaceId: varchar("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }).unique(),
  balance: integer("balance").notNull().default(250), // Free tier starts with 250 credits
  used: integer("used").notNull().default(0),
  lastResetAt: timestamp("last_reset_at").notNull().default(sql`now()`),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

// Credit Transactions Table (audit log)
export const creditTransactions = pgTable("credit_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  workspaceId: varchar("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  amount: integer("amount").notNull(), // negative for deductions, positive for additions
  balanceAfter: integer("balance_after").notNull(),
  reason: text("reason").notNull(), // e.g., "video_generation_kling", "monthly_reset", "purchase"
  metadata: text("metadata"), // JSON string for additional details
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// Templates Table
export const templates = pgTable("templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  category: templateCategoryEnum("category").notNull(),
  prompt: text("prompt").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  isPremium: boolean("is_premium").notNull().default(false), // false = free community, true = premium
  provider: videoProviderEnum("provider").notNull().default("huggingface"),
  duration: integer("duration").notNull().default(10),
  createdById: varchar("created_by_id").references(() => users.id, { onDelete: "set null" }),
  usageCount: integer("usage_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

// Brand Kits Table
export const brandKits = pgTable("brand_kits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  workspaceId: varchar("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  name: text("name").notNull().default("Primary Brand"),
  logoUrl: text("logo_url"),
  primaryColor: text("primary_color"), // hex color
  secondaryColor: text("secondary_color"), // hex color
  fontFamily: text("font_family"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

// Bounties Table
export const bounties = pgTable("bounties", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  creatorId: varchar("creator_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  videoUrl: text("video_url"),
  prizePool: decimal("prize_pool", { precision: 10, scale: 2 }).notNull(),
  pointsPerAction: integer("points_per_action").notNull(),
  expiryDate: timestamp("expiry_date").notNull(),
  maxParticipants: integer("max_participants"),
  currentParticipants: integer("current_participants").notNull().default(0),
  maxSubmissionsPerParticipant: integer("max_submissions_per_participant"), // Creator decides: null = unlimited
  pointsRules: text("points_rules"), // JSON string for custom points rules (creator-defined)
  views: integer("views").notNull().default(0),
  status: bountyStatusEnum("status").notNull().default("active"),
  brandName: text("brand_name").notNull(),
  brandLogo: text("brand_logo"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

// Participants Table
export const participants = pgTable("participants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bountyId: varchar("bounty_id").notNull().references(() => bounties.id, { onDelete: "cascade" }),
  username: text("username").notNull(),
  email: text("email").notNull(),
  joinedAt: timestamp("joined_at").notNull().default(sql`now()`),
  status: participantStatusEnum("status").notNull().default("active"),
});

// Leaderboard/Scores Table
export const leaderboard = pgTable("leaderboard", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bountyId: varchar("bounty_id").notNull().references(() => bounties.id, { onDelete: "cascade" }),
  participantId: varchar("participant_id").notNull().references(() => participants.id, { onDelete: "cascade" }),
  currentScore: integer("current_score").notNull().default(0),
  actionsCompleted: integer("actions_completed").notNull().default(0),
  lastActionAt: timestamp("last_action_at"),
});

// Submissions Table (links studio content to bounty participation)
export const submissions = pgTable("submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bountyId: varchar("bounty_id").notNull().references(() => bounties.id, { onDelete: "cascade" }),
  participantId: varchar("participant_id").notNull().references(() => participants.id, { onDelete: "cascade" }),
  imageProjectId: varchar("image_project_id").references(() => imageProjects.id, { onDelete: "set null" }),
  videoProjectId: varchar("video_project_id").references(() => videoProjects.id, { onDelete: "set null" }),
  status: submissionStatusEnum("status").notNull().default("pending"),
  submittedAt: timestamp("submitted_at").notNull().default(sql`now()`),
});

// Legacy cards (keeping for backward compatibility)
export const cards = pgTable("cards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  content: text("content").notNull(),
  author: text("author").notNull(),
  imageUrl: text("image_url").notNull(),
  likes: text("likes").notNull().default("0"),
  comments: text("comments").notNull().default("0"),
  shares: text("shares").notNull().default("0"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// Image Projects Table
export const imageProjects = pgTable("image_projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  workspaceId: varchar("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  prompt: text("prompt").notNull(),
  negativePrompt: text("negative_prompt"),
  model: text("model").notNull(),
  status: projectStatusEnum("status").notNull().default("pending"),
  imageUrl: text("image_url"),
  errorMessage: text("error_message"),
  isFavorite: boolean("is_favorite").notNull().default(false),
  creditCost: integer("credit_cost").notNull().default(5), // 5 credits per image
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  completedAt: timestamp("completed_at"),
});

// Video Projects Table
export const videoProjects = pgTable("video_projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  workspaceId: varchar("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  templateId: varchar("template_id").references(() => templates.id, { onDelete: "set null" }),
  prompt: text("prompt").notNull(),
  negativePrompt: text("negative_prompt"),
  provider: videoProviderEnum("provider").notNull().default("huggingface"),
  model: text("model").notNull(),
  duration: integer("duration").notNull().default(10),
  resolution: text("resolution").notNull().default("720p"),
  withAudio: boolean("with_audio").notNull().default(true),
  status: projectStatusEnum("status").notNull().default("pending"),
  progress: integer("progress").notNull().default(0),
  videoUrl: text("video_url"),
  thumbnailUrl: text("thumbnail_url"),
  errorMessage: text("error_message"),
  isFavorite: boolean("is_favorite").notNull().default(false),
  isWatermarked: boolean("is_watermarked").notNull().default(false),
  creditCost: integer("credit_cost").notNull(), // varies by provider
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  completedAt: timestamp("completed_at"),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  workspaces: many(workspaces),
  workspaceMembers: many(workspaceMembers),
  imageProjects: many(imageProjects),
  videoProjects: many(videoProjects),
}));

export const workspacesRelations = relations(workspaces, ({ one, many }) => ({
  owner: one(users, {
    fields: [workspaces.ownerId],
    references: [users.id],
  }),
  members: many(workspaceMembers),
  subscription: one(subscriptions),
  credits: one(credits),
  brandKits: many(brandKits),
  imageProjects: many(imageProjects),
  videoProjects: many(videoProjects),
}));

export const workspaceMembersRelations = relations(workspaceMembers, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [workspaceMembers.workspaceId],
    references: [workspaces.id],
  }),
  user: one(users, {
    fields: [workspaceMembers.userId],
    references: [users.id],
  }),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [subscriptions.workspaceId],
    references: [workspaces.id],
  }),
}));

export const creditsRelations = relations(credits, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [credits.workspaceId],
    references: [workspaces.id],
  }),
}));

export const templatesRelations = relations(templates, ({ one }) => ({
  createdBy: one(users, {
    fields: [templates.createdById],
    references: [users.id],
  }),
}));

export const brandKitsRelations = relations(brandKits, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [brandKits.workspaceId],
    references: [workspaces.id],
  }),
}));

export const imageProjectsRelations = relations(imageProjects, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [imageProjects.workspaceId],
    references: [workspaces.id],
  }),
  user: one(users, {
    fields: [imageProjects.userId],
    references: [users.id],
  }),
}));

export const videoProjectsRelations = relations(videoProjects, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [videoProjects.workspaceId],
    references: [workspaces.id],
  }),
  user: one(users, {
    fields: [videoProjects.userId],
    references: [users.id],
  }),
  template: one(templates, {
    fields: [videoProjects.templateId],
    references: [templates.id],
  }),
}));

export const bountiesRelations = relations(bounties, ({ many }) => ({
  participants: many(participants),
  leaderboard: many(leaderboard),
  submissions: many(submissions),
}));

export const participantsRelations = relations(participants, ({ one, many }) => ({
  bounty: one(bounties, {
    fields: [participants.bountyId],
    references: [bounties.id],
  }),
  leaderboard: many(leaderboard),
  submissions: many(submissions),
}));

export const leaderboardRelations = relations(leaderboard, ({ one }) => ({
  bounty: one(bounties, {
    fields: [leaderboard.bountyId],
    references: [bounties.id],
  }),
  participant: one(participants, {
    fields: [leaderboard.participantId],
    references: [participants.id],
  }),
}));

export const submissionsRelations = relations(submissions, ({ one }) => ({
  bounty: one(bounties, {
    fields: [submissions.bountyId],
    references: [bounties.id],
  }),
  participant: one(participants, {
    fields: [submissions.participantId],
    references: [participants.id],
  }),
  imageProject: one(imageProjects, {
    fields: [submissions.imageProjectId],
    references: [imageProjects.id],
  }),
  videoProject: one(videoProjects, {
    fields: [submissions.videoProjectId],
    references: [videoProjects.id],
  }),
}));

// Insert Schemas
export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  passwordHash: true,
  name: true,
  avatarUrl: true,
});

export const insertUserNotificationPreferencesSchema = createInsertSchema(userNotificationPreferences).pick({
  userId: true,
  emailNotifications: true,
  deadlineReminders: true,
  daysBeforeDeadline: true,
  submissionUpdates: true,
  newBountyAlerts: true,
  categoryFilters: true,
});

export const updateUserNotificationPreferencesSchema = insertUserNotificationPreferencesSchema.omit({
  userId: true,
}).partial();

export const insertWorkspaceSchema = createInsertSchema(workspaces).pick({
  name: true,
  ownerId: true,
});

export const insertWorkspaceMemberSchema = createInsertSchema(workspaceMembers).pick({
  workspaceId: true,
  userId: true,
  role: true,
});

export const insertSubscriptionSchema = createInsertSchema(subscriptions).pick({
  workspaceId: true,
  tier: true,
  status: true,
});

export const insertCreditsSchema = createInsertSchema(credits).pick({
  workspaceId: true,
  balance: true,
});

export const insertCreditTransactionSchema = createInsertSchema(creditTransactions).pick({
  workspaceId: true,
  amount: true,
  balanceAfter: true,
  reason: true,
  metadata: true,
});

export const insertTemplateSchema = createInsertSchema(templates).pick({
  name: true,
  description: true,
  category: true,
  prompt: true,
  thumbnailUrl: true,
  isPremium: true,
  provider: true,
  duration: true,
  createdById: true,
});

export const insertBrandKitSchema = createInsertSchema(brandKits).pick({
  workspaceId: true,
  name: true,
  logoUrl: true,
  primaryColor: true,
  secondaryColor: true,
  fontFamily: true,
});

export const insertImageProjectSchema = createInsertSchema(imageProjects).pick({
  workspaceId: true,
  userId: true,
  prompt: true,
  negativePrompt: true,
  model: true,
});

export const insertVideoProjectSchema = createInsertSchema(videoProjects).pick({
  workspaceId: true,
  userId: true,
  templateId: true,
  prompt: true,
  negativePrompt: true,
  provider: true,
  model: true,
  duration: true,
  resolution: true,
  withAudio: true,
  creditCost: true,
});

export const insertBountySchema = createInsertSchema(bounties).pick({
  title: true,
  description: true,
  videoUrl: true,
  prizePool: true,
  pointsPerAction: true,
  maxParticipants: true,
  maxSubmissionsPerParticipant: true,
  pointsRules: true,
  brandName: true,
  brandLogo: true,
}).extend({
  expiryDate: z.string().transform((str) => new Date(str)),
});

export const insertParticipantSchema = createInsertSchema(participants).pick({
  bountyId: true,
  username: true,
  email: true,
});

export const insertLeaderboardSchema = createInsertSchema(leaderboard).pick({
  bountyId: true,
  participantId: true,
  currentScore: true,
  actionsCompleted: true,
});

export const insertSubmissionSchema = createInsertSchema(submissions).pick({
  bountyId: true,
  participantId: true,
  imageProjectId: true,
  videoProjectId: true,
  status: true,
});

export const insertCardSchema = createInsertSchema(cards).pick({
  title: true,
  content: true,
  author: true,
  imageUrl: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertUserNotificationPreferences = z.infer<typeof insertUserNotificationPreferencesSchema>;
export type UserNotificationPreferences = typeof userNotificationPreferences.$inferSelect;
export type InsertWorkspace = z.infer<typeof insertWorkspaceSchema>;
export type Workspace = typeof workspaces.$inferSelect;
export type InsertWorkspaceMember = z.infer<typeof insertWorkspaceMemberSchema>;
export type WorkspaceMember = typeof workspaceMembers.$inferSelect;
export type InsertSubscription = z.infer<typeof insertSubscriptionSchema>;
export type Subscription = typeof subscriptions.$inferSelect;
export type InsertCredits = z.infer<typeof insertCreditsSchema>;
export type Credits = typeof credits.$inferSelect;
export type InsertCreditTransaction = z.infer<typeof insertCreditTransactionSchema>;
export type CreditTransaction = typeof creditTransactions.$inferSelect;
export type InsertTemplate = z.infer<typeof insertTemplateSchema>;
export type Template = typeof templates.$inferSelect;
export type InsertBrandKit = z.infer<typeof insertBrandKitSchema>;
export type BrandKit = typeof brandKits.$inferSelect;
export type InsertImageProject = z.infer<typeof insertImageProjectSchema>;
export type ImageProject = typeof imageProjects.$inferSelect;
export type InsertVideoProject = z.infer<typeof insertVideoProjectSchema>;
export type VideoProject = typeof videoProjects.$inferSelect;
export type InsertBounty = {
  title: string;
  description: string;
  videoUrl?: string | null;
  prizePool: string;
  pointsPerAction: number;
  expiryDate: string;
  maxParticipants?: number | null;
  maxSubmissionsPerParticipant?: number | null;
  pointsRules?: string | null;
  brandName: string;
  brandLogo?: string | null;
};
export type Bounty = typeof bounties.$inferSelect;
export type InsertParticipant = z.infer<typeof insertParticipantSchema>;
export type Participant = typeof participants.$inferSelect;
export type InsertLeaderboard = z.infer<typeof insertLeaderboardSchema>;
export type LeaderboardEntry = typeof leaderboard.$inferSelect;
export type InsertSubmission = z.infer<typeof insertSubmissionSchema>;
export type Submission = typeof submissions.$inferSelect;
export type InsertCard = z.infer<typeof insertCardSchema>;
export type Card = typeof cards.$inferSelect;
