import { pgTable, text, serial, timestamp, integer, numeric, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const paymentsTable = pgTable("payments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 10 }).notNull().default("KES"),
  method: varchar("method", { length: 20 }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  reference: text("reference").notNull(),
  description: text("description").notNull(),
  phone: varchar("phone", { length: 20 }),
  accountNumber: varchar("account_number", { length: 50 }),
  transactionCode: varchar("transaction_code", { length: 100 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertPaymentSchema = createInsertSchema(paymentsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Payment = typeof paymentsTable.$inferSelect;
