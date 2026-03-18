import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { paymentsTable, userHistoryTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { CreatePaymentBody, ConfirmPaymentBody } from "@workspace/api-zod";
import crypto from "crypto";

const router: IRouter = Router();

function generateReference(): string {
  return "FLR-" + crypto.randomBytes(4).toString("hex").toUpperCase();
}

router.get("/", async (req, res) => {
  try {
    const { userId } = req.query as { userId?: string };
    let payments = await db.select().from(paymentsTable).orderBy(paymentsTable.createdAt);
    if (userId) payments = payments.filter(p => p.userId === parseInt(userId));
    res.json(payments.map(p => ({
      ...p,
      amount: Number(p.amount),
      createdAt: p.createdAt?.toISOString(),
      updatedAt: p.updatedAt?.toISOString(),
    })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch payments" });
  }
});

router.post("/", async (req, res) => {
  try {
    const parsed = CreatePaymentBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.message });

    const reference = generateReference();
    const [payment] = await db.insert(paymentsTable).values({
      userId: parsed.data.userId,
      amount: String(parsed.data.amount),
      currency: parsed.data.currency || "KES",
      method: parsed.data.method,
      status: "pending",
      reference,
      description: parsed.data.description,
      phone: parsed.data.phone,
      accountNumber: parsed.data.accountNumber,
    }).returning();

    await db.insert(userHistoryTable).values({
      userId: parsed.data.userId,
      action: "payment_initiated",
      description: `Payment of KES ${parsed.data.amount} via ${parsed.data.method} initiated. Ref: ${reference}`,
    });

    res.status(201).json({
      ...payment,
      amount: Number(payment.amount),
      createdAt: payment.createdAt?.toISOString(),
      updatedAt: payment.updatedAt?.toISOString(),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create payment" });
  }
});

router.post("/:id/confirm", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const parsed = ConfirmPaymentBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.message });

    const [payment] = await db.update(paymentsTable).set({
      status: "completed",
      transactionCode: parsed.data.transactionCode,
      updatedAt: new Date(),
    }).where(eq(paymentsTable.id, id)).returning();

    if (!payment) return res.status(404).json({ error: "Payment not found" });

    await db.insert(userHistoryTable).values({
      userId: payment.userId,
      action: "payment_confirmed",
      description: `Payment confirmed. Transaction: ${parsed.data.transactionCode}`,
    });

    res.json({
      ...payment,
      amount: Number(payment.amount),
      createdAt: payment.createdAt?.toISOString(),
      updatedAt: payment.updatedAt?.toISOString(),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to confirm payment" });
  }
});

export default router;
