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
