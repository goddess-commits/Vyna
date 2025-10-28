import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, decimal, pgEnum } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const bountyStatusEnum = pgEnum("bounty_status", ["active", "completed", "expired"]);
export const participantStatusEnum = pgEnum("participant_status", ["active", "completed", "disqualified"]);
export const projectStatusEnum = pgEnum("project_status", ["pending", "processing", "completed", "failed"]);
export const projectTypeEnum = pgEnum("project_type", ["image", "video"]);
export const userTierEnum = pgEnum("user_tier", ["free", "starter", "creator", "pro", "enterprise"]);
export const videoProviderEnum = pgEnum("video_provider", ["huggingface", "kling", "pika", "tavus"]);

// Bounties Table
export const bounties = pgTable("bounties", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  videoUrl: text("video_url"),
  prizePool: decimal("prize_pool", { precision: 10, scale: 2 }).notNull(),
  pointsPerAction: integer("points_per_action").notNull(),
  expiryDate: timestamp("expiry_date").notNull(),
  maxParticipants: integer("max_participants"), // null means unlimited
  currentParticipants: integer("current_participants").notNull().default(0),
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

// Relations
export const bountiesRelations = relations(bounties, ({ many }) => ({
  participants: many(participants),
  leaderboard: many(leaderboard),
}));

export const participantsRelations = relations(participants, ({ one, many }) => ({
  bounty: one(bounties, {
    fields: [participants.bountyId],
    references: [bounties.id],
  }),
  leaderboard: many(leaderboard),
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

// Insert Schemas
export const insertBountySchema = createInsertSchema(bounties).pick({
  title: true,
  description: true,
  videoUrl: true,
  prizePool: true,
  pointsPerAction: true,
  maxParticipants: true,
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

// Types
export type InsertBounty = {
  title: string;
  description: string;
  videoUrl?: string | null;
  prizePool: string;
  pointsPerAction: number;
  expiryDate: string; // Accept string, transform to Date
  maxParticipants?: number | null;
  brandName: string;
  brandLogo?: string | null;
};
export type Bounty = typeof bounties.$inferSelect;
export type InsertParticipant = z.infer<typeof insertParticipantSchema>;
export type Participant = typeof participants.$inferSelect;
export type InsertLeaderboard = z.infer<typeof insertLeaderboardSchema>;
export type LeaderboardEntry = typeof leaderboard.$inferSelect;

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

export const insertCardSchema = createInsertSchema(cards).pick({
  title: true,
  content: true,
  author: true,
  imageUrl: true,
});

export type InsertCard = z.infer<typeof insertCardSchema>;
export type Card = typeof cards.$inferSelect;

// User Credits Table
export const userCredits = pgTable("user_credits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull().unique(), // For future auth integration
  tier: userTierEnum("tier").notNull().default("free"),
  imageCredits: integer("image_credits").notNull().default(0),
  videoCredits: integer("video_credits").notNull().default(0), // in seconds
  imageGenerationsCount: integer("image_generations_count").notNull().default(0),
  videoGenerationsCount: integer("video_generations_count").notNull().default(0),
  lastResetAt: timestamp("last_reset_at").notNull().default(sql`now()`),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

// Image Projects Table
export const imageProjects = pgTable("image_projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull(), // For future auth integration
  prompt: text("prompt").notNull(),
  negativePrompt: text("negative_prompt"),
  model: text("model").notNull(), // e.g., "stabilityai/stable-diffusion-xl-base-1.0"
  status: projectStatusEnum("status").notNull().default("pending"),
  imageUrl: text("image_url"),
  errorMessage: text("error_message"),
  isFavorite: integer("is_favorite").notNull().default(0), // 0 = false, 1 = true
  cost: decimal("cost", { precision: 10, scale: 4 }).notNull().default("0"), // $0 for free tier
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  completedAt: timestamp("completed_at"),
});

// Video Projects Table (for Sprint 2)
export const videoProjects = pgTable("video_projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull(),
  prompt: text("prompt").notNull(),
  negativePrompt: text("negative_prompt"),
  provider: videoProviderEnum("provider").notNull().default("huggingface"), // AI provider used
  model: text("model").notNull(), // e.g., "tavus", "ltx-video", "kling-v1"
  duration: integer("duration").notNull().default(60), // in seconds (default 60s, range 30-120s)
  resolution: text("resolution").notNull().default("720p"),
  withAudio: integer("with_audio").notNull().default(1),
  status: projectStatusEnum("status").notNull().default("pending"),
  progress: integer("progress").notNull().default(0), // 0-100 percentage
  videoUrl: text("video_url"),
  thumbnailUrl: text("thumbnail_url"),
  errorMessage: text("error_message"),
  isFavorite: integer("is_favorite").notNull().default(0),
  isWatermarked: integer("is_watermarked").notNull().default(0), // 1 if video has watermark
  cost: decimal("cost", { precision: 10, scale: 4 }).notNull().default("0"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  completedAt: timestamp("completed_at"),
});

// Provider Credits Table (tracks daily usage per provider)
export const providerCredits = pgTable("provider_credits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull(),
  provider: videoProviderEnum("provider").notNull(),
  dailyUsed: integer("daily_used").notNull().default(0), // Credits used today
  dailyLimit: integer("daily_limit").notNull(), // Max credits per day
  lastResetAt: timestamp("last_reset_at").notNull().default(sql`now()`),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

// Insert Schemas
export const insertUserCreditsSchema = createInsertSchema(userCredits).pick({
  userId: true,
  tier: true,
});

export const insertImageProjectSchema = createInsertSchema(imageProjects).pick({
  userId: true,
  prompt: true,
  negativePrompt: true,
  model: true,
});

export const insertVideoProjectSchema = createInsertSchema(videoProjects).pick({
  userId: true,
  prompt: true,
  negativePrompt: true,
  provider: true,
  model: true,
  duration: true,
  resolution: true,
  withAudio: true,
});

export const insertProviderCreditsSchema = createInsertSchema(providerCredits).pick({
  userId: true,
  provider: true,
  dailyLimit: true,
});

// Types
export type InsertUserCredits = z.infer<typeof insertUserCreditsSchema>;
export type UserCredits = typeof userCredits.$inferSelect;
export type InsertImageProject = z.infer<typeof insertImageProjectSchema>;
export type ImageProject = typeof imageProjects.$inferSelect;
export type InsertVideoProject = z.infer<typeof insertVideoProjectSchema>;
export type VideoProject = typeof videoProjects.$inferSelect;
export type InsertProviderCredits = z.infer<typeof insertProviderCreditsSchema>;
export type ProviderCredits = typeof providerCredits.$inferSelect;
