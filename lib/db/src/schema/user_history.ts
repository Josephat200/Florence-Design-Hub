import { pgTable, text, serial, timestamp, integer, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const userHistoryTable = pgTable("user_history", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  action: varchar("action", { length: 100 }).notNull(),
  description: text("description").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const insertUserHistorySchema = createInsertSchema(userHistoryTable).omit({ id: true, timestamp: true });
export type InsertUserHistory = z.infer<typeof insertUserHistorySchema>;
export type UserHistory = typeof userHistoryTable.$inferSelect;
