import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, decimal, pgEnum } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const bountyStatusEnum = pgEnum("bounty_status", ["active", "completed", "expired"]);
export const participantStatusEnum = pgEnum("participant_status", ["active", "completed", "disqualified"]);

// Bounties Table
export const bounties = pgTable("bounties", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  videoUrl: text("video_url"),
  explanationVideoUrl: text("explanation_video_url"), // New field for picture-in-picture videos
  prizePool: decimal("prize_pool", { precision: 10, scale: 2 }).notNull(),
  pointsPerAction: integer("points_per_action").notNull(),
  expiryDate: timestamp("expiry_date").notNull(),
  maxParticipants: integer("max_participants"), // null means unlimited
  currentParticipants: integer("current_participants").notNull().default(0),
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

// Video Engagement Analytics Table
export const videoEngagement = pgTable("video_engagement", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bountyId: varchar("bounty_id").notNull().references(() => bounties.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull(), // Anonymous user tracking via session/fingerprint
  videoType: text("video_type").notNull(), // "content" or "explanation"
  watchTime: integer("watch_time").notNull().default(0), // seconds watched
  totalDuration: integer("total_duration"), // total video duration in seconds
  completionRate: decimal("completion_rate", { precision: 5, scale: 4 }).default("0"), // 0-1
  pipInteractions: integer("pip_interactions").notNull().default(0), // PiP button clicks
  pipResizes: integer("pip_resizes").notNull().default(0), // Size changes
  pipRepositions: integer("pip_repositions").notNull().default(0), // Position changes
  volumeChanges: integer("volume_changes").notNull().default(0), // Volume adjustments
  replays: integer("replays").notNull().default(0), // Replay count
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

// Relations
export const bountiesRelations = relations(bounties, ({ many }) => ({
  participants: many(participants),
  leaderboard: many(leaderboard),
  videoEngagement: many(videoEngagement),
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

export const videoEngagementRelations = relations(videoEngagement, ({ one }) => ({
  bounty: one(bounties, {
    fields: [videoEngagement.bountyId],
    references: [bounties.id],
  }),
}));

// Insert Schemas
export const insertBountySchema = createInsertSchema(bounties).pick({
  title: true,
  description: true,
  videoUrl: true,
  explanationVideoUrl: true,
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

export const insertVideoEngagementSchema = createInsertSchema(videoEngagement).pick({
  bountyId: true,
  userId: true,
  videoType: true,
  watchTime: true,
  totalDuration: true,
  completionRate: true,
  pipInteractions: true,
  pipResizes: true,
  pipRepositions: true,
  volumeChanges: true,
  replays: true,
}).extend({
  // Override completionRate to accept numbers
  completionRate: z.number().min(0).max(1),
  watchTime: z.number().min(0),
  totalDuration: z.number().min(0).optional(),
  pipInteractions: z.number().min(0),
  pipResizes: z.number().min(0),
  pipRepositions: z.number().min(0),
  volumeChanges: z.number().min(0),
  replays: z.number().min(0),
});

// Types
export type InsertBounty = {
  title: string;
  description: string;
  videoUrl?: string | null;
  explanationVideoUrl?: string | null;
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
export type InsertVideoEngagement = z.infer<typeof insertVideoEngagementSchema>;
export type VideoEngagement = typeof videoEngagement.$inferSelect;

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
