import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import { db } from "@workspace/db";
import {
  adminUsersTable,
  adminAuditLogsTable,
  systemSettingsTable,
  contactRepliesTable,
  usersTable,
  projectsTable,
  appointmentsTable,
  contactsTable,
  careersTable,
  careerApplicationsTable,
  clientsTable,
  paymentsTable,
  userHistoryTable,
} from "@workspace/db/schema";
import { eq, count, sum, desc } from "drizzle-orm";
import {
  AdminLoginBody,
  AdminCreateAdminUserBody,
  AdminUpdateAdminUserBody,
  AdminUpdateAppointmentBody,
  AdminReplyContactBody,
  AdminCreateProjectBody,
  AdminUpdateProjectBody,
  AdminCreateCareerBody,
  AdminUpdateCareerBody,
  AdminUpdateApplicationBody,
  AdminUpdatePaymentBody,
  AdminCreateClientBody,
  AdminUpdateSettingsBody,
} from "@workspace/api-zod";
import crypto from "crypto";
import jwt from "jsonwebtoken";

const router: IRouter = Router();
const JWT_SECRET = process.env.JWT_SECRET || "florence-architecture-secret-2024";
const ADMIN_JWT_SECRET = process.env.ADMIN_JWT_SECRET || "florence-admin-secret-2024";

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "florence_salt").digest("hex");
}

function generatePassword(): string {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#$!";
  let pw = "";
  for (let i = 0; i < 12; i++) {
    pw += chars[Math.floor(Math.random() * chars.length)];
  }
  return pw;
}

function generateAdminToken(adminId: number, email: string, role: string): string {
  return jwt.sign({ adminId, email, role, isAdmin: true }, ADMIN_JWT_SECRET, { expiresIn: "8h" });
}

function verifyAdminToken(token: string): { adminId: number; email: string; role: string } | null {
  try {
    const payload = jwt.verify(token, ADMIN_JWT_SECRET) as any;
    if (!payload.isAdmin) return null;
    return payload;
  } catch {
    return null;
  }
}

function getAdminAuth(req: Request): { adminId: number; email: string; role: string } | null {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) return null;
  return verifyAdminToken(auth.slice(7));
}

const ROLE_LEVELS: Record<string, number> = {
  support: 1,
  editor: 2,
  manager: 3,
  admin: 4,
  super_admin: 5,
};

function hasRole(role: string, minRole: string): boolean {
  return (ROLE_LEVELS[role] ?? 0) >= (ROLE_LEVELS[minRole] ?? 99);
}

function requireAdmin(minRole = "support") {
  return async (req: Request, res: Response, next: NextFunction) => {
    const auth = getAdminAuth(req);
    if (!auth) return res.status(401).json({ error: "Unauthorized" });
    if (!hasRole(auth.role, minRole)) return res.status(403).json({ error: "Insufficient permissions" });
    (req as any).adminAuth = auth;
    next();
  };
}

async function auditLog(adminId: number, adminName: string, action: string, resource: string, resourceId?: string, details?: string) {
  try {
    await db.insert(adminAuditLogsTable).values({ adminId, adminName, action, resource, resourceId, details });
  } catch {}
}

function formatUser(u: any) {
  return { id: u.id, name: u.name, email: u.email, role: u.role, department: u.department, isActive: u.isActive, lastLogin: u.lastLogin?.toISOString() ?? null, createdBy: u.createdBy, createdAt: u.createdAt?.toISOString() };
}

// ─── AUTH ────────────────────────────────────────────────────────────────────

router.post("/login", async (req, res) => {
  const parsed = AdminLoginBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const [admin] = await db.select().from(adminUsersTable).where(eq(adminUsersTable.email, parsed.data.email));
  if (!admin || !admin.isActive) return res.status(401).json({ error: "Invalid credentials" });
  if (hashPassword(parsed.data.password) !== admin.passwordHash) return res.status(401).json({ error: "Invalid credentials" });
  await db.update(adminUsersTable).set({ lastLogin: new Date() }).where(eq(adminUsersTable.id, admin.id));
  await auditLog(admin.id, admin.name, "login", "auth");
  const token = generateAdminToken(admin.id, admin.email, admin.role);
  res.json({ token, admin: formatUser(admin) });
});

router.get("/me", requireAdmin(), async (req, res) => {
  const auth = (req as any).adminAuth;
  const [admin] = await db.select().from(adminUsersTable).where(eq(adminUsersTable.id, auth.adminId));
  if (!admin) return res.status(401).json({ error: "Not found" });
  res.json(formatUser(admin));
});

// ─── STATS ───────────────────────────────────────────────────────────────────

router.get("/stats", requireAdmin(), async (req, res) => {
  try {
    const [totalUsers] = await db.select({ count: count() }).from(usersTable);
    const [totalProjects] = await db.select({ count: count() }).from(projectsTable);
    const [totalAppointments] = await db.select({ count: count() }).from(appointmentsTable);
    const pendingAppts = await db.select().from(appointmentsTable).where(eq(appointmentsTable.status, "pending"));
    const [totalPayments] = await db.select({ count: count() }).from(paymentsTable);
    const revenueRows = await db.select().from(paymentsTable).where(eq(paymentsTable.status, "completed"));
    const totalRevenue = revenueRows.reduce((s, p) => s + Number(p.amount), 0);
    const [totalContacts] = await db.select({ count: count() }).from(contactsTable);
    const [totalCareers] = await db.select({ count: count() }).from(careersTable);
    const [totalApplications] = await db.select({ count: count() }).from(careerApplicationsTable);
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const recentUsers = await db.select().from(usersTable);
    const recentSignups = recentUsers.filter(u => u.createdAt > thirtyDaysAgo).length;
    const unreadContacts = await db.select().from(contactsTable);
    const repliedIds = await db.select().from(contactRepliesTable);
    const repliedContactIds = new Set(repliedIds.map(r => r.contactId));
    const unreadCount = unreadContacts.filter(c => !repliedContactIds.has(c.id)).length;
    res.json({
      totalUsers: Number(totalUsers.count),
      totalProjects: Number(totalProjects.count),
      totalAppointments: Number(totalAppointments.count),
      pendingAppointments: pendingAppts.length,
      totalPayments: Number(totalPayments.count),
      totalRevenue,
      totalContacts: Number(totalContacts.count),
      unreadContacts: unreadCount,
      totalCareers: Number(totalCareers.count),
      totalApplications: Number(totalApplications.count),
      recentSignups,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to get stats" });
  }
});

// ─── SYSTEM USERS ────────────────────────────────────────────────────────────

router.get("/users", requireAdmin("admin"), async (req, res) => {
  const admins = await db.select().from(adminUsersTable).orderBy(desc(adminUsersTable.createdAt));
  res.json(admins.map(formatUser));
});

router.post("/users", requireAdmin("admin"), async (req: Request, res: Response) => {
  const auth = (req as any).adminAuth;
  const parsed = AdminCreateAdminUserBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const existing = await db.select().from(adminUsersTable).where(eq(adminUsersTable.email, parsed.data.email));
  if (existing.length > 0) return res.status(400).json({ error: "Email already in use" });
  const generatedPassword = generatePassword();
  const [admin] = await db.insert(adminUsersTable).values({
    name: parsed.data.name,
    email: parsed.data.email,
    passwordHash: hashPassword(generatedPassword),
    role: parsed.data.role,
    department: parsed.data.department,
    createdBy: auth.adminId,
    isActive: true,
  }).returning();
  await auditLog(auth.adminId, auth.email, "create_admin_user", "admin_user", String(admin.id), `Created ${parsed.data.role}: ${parsed.data.name}`);
  res.status(201).json({ admin: formatUser(admin), generatedPassword });
});

router.patch("/users/:id", requireAdmin("admin"), async (req: Request, res: Response) => {
  const auth = (req as any).adminAuth;
  const id = parseInt(req.params.id);
  const parsed = AdminUpdateAdminUserBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const [target] = await db.select().from(adminUsersTable).where(eq(adminUsersTable.id, id));
  if (!target) return res.status(404).json({ error: "Not found" });
  if (target.role === "super_admin" && auth.role !== "super_admin") return res.status(403).json({ error: "Cannot modify super admin" });
  const updates: any = {};
  if (parsed.data.name !== undefined) updates.name = parsed.data.name;
  if (parsed.data.role !== undefined) updates.role = parsed.data.role;
  if (parsed.data.department !== undefined) updates.department = parsed.data.department;
  if (parsed.data.isActive !== undefined) updates.isActive = parsed.data.isActive;
  const [updated] = await db.update(adminUsersTable).set(updates).where(eq(adminUsersTable.id, id)).returning();
  await auditLog(auth.adminId, auth.email, "update_admin_user", "admin_user", String(id), JSON.stringify(updates));
  res.json(formatUser(updated));
});

router.delete("/users/:id", requireAdmin("admin"), async (req: Request, res: Response) => {
  const auth = (req as any).adminAuth;
  const id = parseInt(req.params.id);
  if (id === auth.adminId) return res.status(400).json({ error: "Cannot delete yourself" });
  const [target] = await db.select().from(adminUsersTable).where(eq(adminUsersTable.id, id));
  if (!target) return res.status(404).json({ error: "Not found" });
  if (target.role === "super_admin") return res.status(403).json({ error: "Cannot delete super admin" });
  await db.delete(adminUsersTable).where(eq(adminUsersTable.id, id));
  await auditLog(auth.adminId, auth.email, "delete_admin_user", "admin_user", String(id), `Deleted ${target.name}`);
  res.json({ success: true });
});

router.post("/users/:id/reset-password", requireAdmin("admin"), async (req: Request, res: Response) => {
  const auth = (req as any).adminAuth;
  const id = parseInt(req.params.id);
  const [target] = await db.select().from(adminUsersTable).where(eq(adminUsersTable.id, id));
  if (!target) return res.status(404).json({ error: "Not found" });
  const generatedPassword = generatePassword();
  await db.update(adminUsersTable).set({ passwordHash: hashPassword(generatedPassword) }).where(eq(adminUsersTable.id, id));
  await auditLog(auth.adminId, auth.email, "reset_password", "admin_user", String(id), `Reset password for ${target.name}`);
  res.json({ generatedPassword });
});

// ─── WEBSITE USERS ───────────────────────────────────────────────────────────

router.get("/clients-list", requireAdmin("manager"), async (req, res) => {
  const users = await db.select().from(usersTable).orderBy(desc(usersTable.createdAt));
  res.json(users.map(u => ({ id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role, createdAt: u.createdAt?.toISOString() })));
});

router.delete("/clients-list/:id", requireAdmin("admin"), async (req: Request, res: Response) => {
  const auth = (req as any).adminAuth;
  const id = parseInt(req.params.id);
  await db.delete(usersTable).where(eq(usersTable.id, id));
  await auditLog(auth.adminId, auth.email, "delete_website_user", "user", String(id));
  res.json({ success: true });
});

// ─── APPOINTMENTS ─────────────────────────────────────────────────────────────

router.get("/appointments", requireAdmin("support"), async (req, res) => {
  const appts = await db.select().from(appointmentsTable).orderBy(desc(appointmentsTable.createdAt));
  res.json(appts.map(a => ({ ...a, createdAt: a.createdAt?.toISOString() })));
});

router.patch("/appointments/:id", requireAdmin("support"), async (req: Request, res: Response) => {
  const auth = (req as any).adminAuth;
  const id = parseInt(req.params.id);
  const parsed = AdminUpdateAppointmentBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const updates: any = {};
  if (parsed.data.status) updates.status = parsed.data.status;
  if (parsed.data.date) updates.date = parsed.data.date;
  if (parsed.data.time) updates.time = parsed.data.time;
  const [appt] = await db.update(appointmentsTable).set(updates).where(eq(appointmentsTable.id, id)).returning();
  if (!appt) return res.status(404).json({ error: "Not found" });
  await auditLog(auth.adminId, auth.email, "update_appointment", "appointment", String(id), JSON.stringify(updates));
  res.json({ ...appt, createdAt: appt.createdAt?.toISOString() });
});

router.delete("/appointments/:id", requireAdmin("manager"), async (req: Request, res: Response) => {
  const auth = (req as any).adminAuth;
  const id = parseInt(req.params.id);
  await db.delete(appointmentsTable).where(eq(appointmentsTable.id, id));
  await auditLog(auth.adminId, auth.email, "delete_appointment", "appointment", String(id));
  res.json({ success: true });
});

// ─── CONTACTS ────────────────────────────────────────────────────────────────

router.get("/contacts", requireAdmin("support"), async (req, res) => {
  const contacts = await db.select().from(contactsTable).orderBy(desc(contactsTable.createdAt));
  const replies = await db.select().from(contactRepliesTable);
  const replyMap = new Map(replies.map(r => [r.contactId, r]));
  res.json(contacts.map(c => ({
    ...c,
    createdAt: c.createdAt?.toISOString(),
    replied: replyMap.has(c.id),
    replyText: replyMap.get(c.id)?.reply ?? null,
  })));
});

router.delete("/contacts/:id", requireAdmin("manager"), async (req: Request, res: Response) => {
  const auth = (req as any).adminAuth;
  const id = parseInt(req.params.id);
  await db.delete(contactsTable).where(eq(contactsTable.id, id));
  await auditLog(auth.adminId, auth.email, "delete_contact", "contact", String(id));
  res.json({ success: true });
});

router.post("/contacts/:id/reply", requireAdmin("support"), async (req: Request, res: Response) => {
  const auth = (req as any).adminAuth;
  const id = parseInt(req.params.id);
  const parsed = AdminReplyContactBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const [contact] = await db.select().from(contactsTable).where(eq(contactsTable.id, id));
  if (!contact) return res.status(404).json({ error: "Not found" });
  await db.insert(contactRepliesTable).values({
    contactId: id,
    reply: parsed.data.reply,
    repliedBy: auth.adminId,
    repliedByName: auth.email,
  });
  await auditLog(auth.adminId, auth.email, "reply_contact", "contact", String(id));
  res.json({ ...contact, createdAt: contact.createdAt?.toISOString(), replied: true, replyText: parsed.data.reply });
});

// ─── PROJECTS ────────────────────────────────────────────────────────────────

router.get("/projects", requireAdmin("editor"), async (req, res) => {
  const projects = await db.select().from(projectsTable).orderBy(desc(projectsTable.createdAt));
  res.json(projects.map(p => ({ ...p, createdAt: p.createdAt?.toISOString() })));
});

router.post("/projects", requireAdmin("editor"), async (req: Request, res: Response) => {
  const auth = (req as any).adminAuth;
  const parsed = AdminCreateProjectBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const [project] = await db.insert(projectsTable).values({ ...parsed.data, featured: parsed.data.featured ?? false }).returning();
  await auditLog(auth.adminId, auth.email, "create_project", "project", String(project.id), project.title);
  res.status(201).json({ ...project, createdAt: project.createdAt?.toISOString() });
});

router.patch("/projects/:id", requireAdmin("editor"), async (req: Request, res: Response) => {
  const auth = (req as any).adminAuth;
  const id = parseInt(req.params.id);
  const parsed = AdminUpdateProjectBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const [project] = await db.update(projectsTable).set({ ...parsed.data, featured: parsed.data.featured ?? false }).where(eq(projectsTable.id, id)).returning();
  if (!project) return res.status(404).json({ error: "Not found" });
  await auditLog(auth.adminId, auth.email, "update_project", "project", String(id), project.title);
  res.json({ ...project, createdAt: project.createdAt?.toISOString() });
});

router.delete("/projects/:id", requireAdmin("manager"), async (req: Request, res: Response) => {
  const auth = (req as any).adminAuth;
  const id = parseInt(req.params.id);
  await db.delete(projectsTable).where(eq(projectsTable.id, id));
  await auditLog(auth.adminId, auth.email, "delete_project", "project", String(id));
  res.json({ success: true });
});

// ─── CAREERS ─────────────────────────────────────────────────────────────────

router.get("/careers", requireAdmin("editor"), async (req, res) => {
  const careers = await db.select().from(careersTable).orderBy(desc(careersTable.createdAt));
  res.json(careers.map(c => ({ ...c, createdAt: c.createdAt?.toISOString() })));
});

router.post("/careers", requireAdmin("editor"), async (req: Request, res: Response) => {
  const auth = (req as any).adminAuth;
  const parsed = AdminCreateCareerBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const [career] = await db.insert(careersTable).values({ ...parsed.data, isOpen: parsed.data.isOpen ?? true }).returning();
  await auditLog(auth.adminId, auth.email, "create_career", "career", String(career.id), career.title);
  res.status(201).json({ ...career, createdAt: career.createdAt?.toISOString() });
});

router.patch("/careers/:id", requireAdmin("editor"), async (req: Request, res: Response) => {
  const auth = (req as any).adminAuth;
  const id = parseInt(req.params.id);
  const parsed = AdminUpdateCareerBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const [career] = await db.update(careersTable).set({ ...parsed.data, isOpen: parsed.data.isOpen ?? true }).where(eq(careersTable.id, id)).returning();
  if (!career) return res.status(404).json({ error: "Not found" });
  await auditLog(auth.adminId, auth.email, "update_career", "career", String(id), career.title);
  res.json({ ...career, createdAt: career.createdAt?.toISOString() });
});

router.delete("/careers/:id", requireAdmin("manager"), async (req: Request, res: Response) => {
  const auth = (req as any).adminAuth;
  const id = parseInt(req.params.id);
  await db.delete(careersTable).where(eq(careersTable.id, id));
  await auditLog(auth.adminId, auth.email, "delete_career", "career", String(id));
  res.json({ success: true });
});

// ─── APPLICATIONS ─────────────────────────────────────────────────────────────

router.get("/applications", requireAdmin("manager"), async (req, res) => {
  const apps = await db.select().from(careerApplicationsTable).orderBy(desc(careerApplicationsTable.createdAt));
  res.json(apps.map(a => ({ id: a.id, careerId: a.careerId, name: a.name, email: a.email, status: a.status, createdAt: a.createdAt?.toISOString() })));
});

router.patch("/applications/:id", requireAdmin("manager"), async (req: Request, res: Response) => {
  const auth = (req as any).adminAuth;
  const id = parseInt(req.params.id);
  const parsed = AdminUpdateApplicationBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const [app] = await db.update(careerApplicationsTable).set({ status: parsed.data.status }).where(eq(careerApplicationsTable.id, id)).returning();
  if (!app) return res.status(404).json({ error: "Not found" });
  await auditLog(auth.adminId, auth.email, "update_application", "application", String(id), parsed.data.status);
  res.json({ id: app.id, careerId: app.careerId, name: app.name, email: app.email, status: app.status, createdAt: app.createdAt?.toISOString() });
});

// ─── PAYMENTS ────────────────────────────────────────────────────────────────

router.get("/payments", requireAdmin("manager"), async (req, res) => {
  const payments = await db.select().from(paymentsTable).orderBy(desc(paymentsTable.createdAt));
  res.json(payments.map(p => ({ ...p, amount: Number(p.amount), createdAt: p.createdAt?.toISOString(), updatedAt: p.updatedAt?.toISOString() })));
});

router.patch("/payments/:id", requireAdmin("manager"), async (req: Request, res: Response) => {
  const auth = (req as any).adminAuth;
  const id = parseInt(req.params.id);
  const parsed = AdminUpdatePaymentBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const [payment] = await db.update(paymentsTable).set({ status: parsed.data.status, updatedAt: new Date() }).where(eq(paymentsTable.id, id)).returning();
  if (!payment) return res.status(404).json({ error: "Not found" });
  await auditLog(auth.adminId, auth.email, "update_payment", "payment", String(id), parsed.data.status);
  res.json({ ...payment, amount: Number(payment.amount), createdAt: payment.createdAt?.toISOString(), updatedAt: payment.updatedAt?.toISOString() });
});

// ─── SHOWCASE CLIENTS ─────────────────────────────────────────────────────────

router.get("/clients-showcase", requireAdmin("manager"), async (req, res) => {
  const clients = await db.select().from(clientsTable).orderBy(clientsTable.id);
  res.json(clients);
});

router.post("/clients-showcase", requireAdmin("manager"), async (req: Request, res: Response) => {
  const auth = (req as any).adminAuth;
  const parsed = AdminCreateClientBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const [client] = await db.insert(clientsTable).values(parsed.data).returning();
  await auditLog(auth.adminId, auth.email, "create_client", "client", String(client.id), client.name);
  res.status(201).json(client);
});

router.delete("/clients-showcase/:id", requireAdmin("manager"), async (req: Request, res: Response) => {
  const auth = (req as any).adminAuth;
  const id = parseInt(req.params.id);
  await db.delete(clientsTable).where(eq(clientsTable.id, id));
  await auditLog(auth.adminId, auth.email, "delete_client", "client", String(id));
  res.json({ success: true });
});

// ─── AUDIT LOGS ──────────────────────────────────────────────────────────────

router.get("/audit-logs", requireAdmin("admin"), async (req, res) => {
  const logs = await db.select().from(adminAuditLogsTable).orderBy(desc(adminAuditLogsTable.timestamp)).limit(500);
  res.json(logs.map(l => ({ ...l, timestamp: l.timestamp?.toISOString() })));
});

// ─── SETTINGS ────────────────────────────────────────────────────────────────

const DEFAULT_SETTINGS = {
  companyName: "FLORENCE Architecture",
  companyEmail: "info@florencearchitecture.com",
  companyPhone: "+254 700 000 000",
  companyAddress: "Westlands, Nairobi, Kenya",
  mpesaPaybill: "522522",
  bankName: "Equity Bank",
  bankAccount: "1234567890",
  bankSortCode: "068",
  maintenanceMode: false,
  allowRegistrations: true,
};

async function getSettingsObj() {
  const rows = await db.select().from(systemSettingsTable);
  const map: Record<string, string> = {};
  rows.forEach(r => { if (r.key && r.value !== null) map[r.key] = r.value; });
  return {
    companyName: map.companyName ?? DEFAULT_SETTINGS.companyName,
    companyEmail: map.companyEmail ?? DEFAULT_SETTINGS.companyEmail,
    companyPhone: map.companyPhone ?? DEFAULT_SETTINGS.companyPhone,
    companyAddress: map.companyAddress ?? DEFAULT_SETTINGS.companyAddress,
    mpesaPaybill: map.mpesaPaybill ?? DEFAULT_SETTINGS.mpesaPaybill,
    bankName: map.bankName ?? DEFAULT_SETTINGS.bankName,
    bankAccount: map.bankAccount ?? DEFAULT_SETTINGS.bankAccount,
    bankSortCode: map.bankSortCode ?? DEFAULT_SETTINGS.bankSortCode,
    maintenanceMode: map.maintenanceMode === "true",
    allowRegistrations: map.allowRegistrations !== "false",
  };
}

router.get("/settings", requireAdmin("super_admin"), async (req, res) => {
  res.json(await getSettingsObj());
});

router.patch("/settings", requireAdmin("super_admin"), async (req: Request, res: Response) => {
  const auth = (req as any).adminAuth;
  const parsed = AdminUpdateSettingsBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const entries = Object.entries(parsed.data) as [string, any][];
  for (const [key, value] of entries) {
    if (value === undefined) continue;
    const strVal = typeof value === "boolean" ? String(value) : String(value);
    const existing = await db.select().from(systemSettingsTable).where(eq(systemSettingsTable.key, key));
    if (existing.length > 0) {
      await db.update(systemSettingsTable).set({ value: strVal, updatedAt: new Date() }).where(eq(systemSettingsTable.key, key));
    } else {
      await db.insert(systemSettingsTable).values({ key, value: strVal });
    }
  }
  await auditLog(auth.adminId, auth.email, "update_settings", "settings", undefined, "System settings updated");
  res.json(await getSettingsObj());
});

export default router;
