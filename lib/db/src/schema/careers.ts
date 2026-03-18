import { pgTable, text, serial, timestamp, boolean, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const careersTable = pgTable("careers", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  department: text("department").notNull(),
  type: varchar("type", { length: 30 }).notNull(),
  location: text("location").notNull(),
  description: text("description").notNull(),
  requirements: text("requirements"),
  salary: text("salary"),
  isOpen: boolean("is_open").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const careerApplicationsTable = pgTable("career_applications", {
  id: serial("id").primaryKey(),
  careerId: serial("career_id").notNull(),
  name: text("name").notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  coverLetter: text("cover_letter").notNull(),
  resumeUrl: text("resume_url"),
  status: varchar("status", { length: 30 }).notNull().default("received"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCareerSchema = createInsertSchema(careersTable).omit({ id: true, createdAt: true });
export const insertCareerApplicationSchema = createInsertSchema(careerApplicationsTable).omit({ id: true, createdAt: true });
export type InsertCareer = z.infer<typeof insertCareerSchema>;
export type Career = typeof careersTable.$inferSelect;
export type CareerApplication = typeof careerApplicationsTable.$inferSelect;
