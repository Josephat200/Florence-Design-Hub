import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable, userHistoryTable, appointmentsTable, paymentsTable } from "@workspace/db/schema";
import { eq, count } from "drizzle-orm";
import { RegisterUserBody, LoginUserBody } from "@workspace/api-zod";
import crypto from "crypto";
import jwt from "jsonwebtoken";

const router: IRouter = Router();
const JWT_SECRET = process.env.JWT_SECRET || "florence-architecture-secret-2024";

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "florence_salt").digest("hex");
}

function generateToken(userId: number, email: string, role: string): string {
  return jwt.sign({ userId, email, role }, JWT_SECRET, { expiresIn: "7d" });
}

function verifyToken(token: string): { userId: number; email: string; role: string } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: number; email: string; role: string };
  } catch {
    return null;
  }
}

function getAuthUser(req: any): { userId: number; email: string; role: string } | null {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) return null;
  return verifyToken(auth.slice(7));
}

router.post("/register", async (req, res) => {
  try {
    const parsed = RegisterUserBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.message });

    const existing = await db.select().from(usersTable).where(eq(usersTable.email, parsed.data.email));
    if (existing.length > 0) return res.status(400).json({ error: "Email already in use" });

    const [user] = await db.insert(usersTable).values({
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash: hashPassword(parsed.data.password),
      phone: parsed.data.phone,
      role: "client",
    }).returning();

    const token = generateToken(user.id, user.email, user.role);

    await db.insert(userHistoryTable).values({
      userId: user.id,
      action: "account_created",
      description: "Account created successfully",
    });

    res.status(201).json({
      token,
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role, createdAt: user.createdAt?.toISOString() },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to register user" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const parsed = LoginUserBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.message });

    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, parsed.data.email));
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const hash = hashPassword(parsed.data.password);
    if (hash !== user.passwordHash) return res.status(401).json({ error: "Invalid credentials" });

    const token = generateToken(user.id, user.email, user.role);

    await db.insert(userHistoryTable).values({
      userId: user.id,
      action: "login",
      description: "User logged in",
    });

    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role, createdAt: user.createdAt?.toISOString() },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to login" });
  }
});

router.get("/me", async (req, res) => {
  try {
    const auth = getAuthUser(req);
    if (!auth) return res.status(401).json({ error: "Unauthorized" });

    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, auth.userId));
    if (!user) return res.status(401).json({ error: "User not found" });

    res.json({ id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role, createdAt: user.createdAt?.toISOString() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to get user" });
  }
});

router.get("/me/history", async (req, res) => {
  try {
    const auth = getAuthUser(req);
    if (!auth) return res.status(401).json({ error: "Unauthorized" });

    const history = await db.select().from(userHistoryTable)
      .where(eq(userHistoryTable.userId, auth.userId))
      .orderBy(userHistoryTable.timestamp);

    res.json(history.map(h => ({ ...h, timestamp: h.timestamp?.toISOString() })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to get history" });
  }
});

router.get("/me/usage", async (req, res) => {
  try {
    const auth = getAuthUser(req);
    if (!auth) return res.status(401).json({ error: "Unauthorized" });

    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, auth.userId));
    if (!user) return res.status(401).json({ error: "User not found" });

    const [apptCount] = await db.select({ count: count() }).from(appointmentsTable).where(eq(appointmentsTable.userId, auth.userId));
    const [payCount] = await db.select({ count: count() }).from(paymentsTable).where(eq(paymentsTable.userId, auth.userId));
    const [msgCount] = await db.select({ count: count() }).from(userHistoryTable).where(eq(userHistoryTable.userId, auth.userId));

    res.json({
      totalAppointments: Number(apptCount?.count ?? 0),
      totalPayments: Number(payCount?.count ?? 0),
      totalMessages: Number(msgCount?.count ?? 0),
      memberSince: user.createdAt?.toISOString(),
      lastActive: new Date().toISOString(),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to get usage" });
  }
});

export default router;
