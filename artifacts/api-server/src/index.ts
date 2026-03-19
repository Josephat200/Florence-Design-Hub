import app from "./app";
import { db } from "@workspace/db";
import { adminUsersTable } from "@workspace/db/schema";
import crypto from "crypto";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "florence_salt").digest("hex");
}

async function ensureAdminUsers() {
  try {
    const existing = await db.select().from(adminUsersTable);
    if (existing.length > 0) {
      console.log(`Admin users already seeded (${existing.length} found).`);
      return;
    }

    console.log("No admin users found — seeding default accounts...");

    const [superAdmin] = await db.insert(adminUsersTable).values({
      name: "System Administrator",
      email: "superadmin@florencearchitecture.com",
      passwordHash: hashPassword("Florence@Admin2024!"),
      role: "super_admin",
      department: "Administration",
      isActive: true,
    }).returning();

    const [adminUser] = await db.insert(adminUsersTable).values({
      name: "Operations Manager",
      email: "admin@florencearchitecture.com",
      passwordHash: hashPassword("Florence@Mgr2024!"),
      role: "admin",
      department: "Operations",
      isActive: true,
      createdBy: superAdmin.id,
    }).returning();

    await db.insert(adminUsersTable).values({
      name: "Support Officer",
      email: "support@florencearchitecture.com",
      passwordHash: hashPassword("Florence@Support24!"),
      role: "support",
      department: "Client Services",
      isActive: true,
      createdBy: superAdmin.id,
    }).returning();

    console.log("✅ Admin users seeded successfully.");
  } catch (err) {
    console.error("Failed to seed admin users:", err);
  }
}

app.listen(port, async () => {
  console.log(`Server listening on port ${port}`);
  await ensureAdminUsers();
});
