import { db } from "@workspace/db";
import { adminUsersTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import crypto from "crypto";

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "florence_salt").digest("hex");
}

async function seedAdmin() {
  console.log("Seeding admin users...");

  const existing = await db.select().from(adminUsersTable);
  if (existing.length > 0) {
    console.log("Admin users already seeded. Showing credentials:");
    console.log("\n=== EXISTING SUPER ADMIN ===");
    const sa = existing.find(u => u.role === "super_admin");
    if (sa) console.log(`Email: ${sa.email} | (password was shown at first seed only)`);
    return;
  }

  const superAdminPassword = "Florence@Admin2024!";
  const [superAdmin] = await db.insert(adminUsersTable).values({
    name: "System Administrator",
    email: "superadmin@florencearchitecture.com",
    passwordHash: hashPassword(superAdminPassword),
    role: "super_admin",
    department: "Administration",
    isActive: true,
  }).returning();

  const adminPassword = "Florence@Mgr2024!";
  const [adminUser] = await db.insert(adminUsersTable).values({
    name: "Operations Manager",
    email: "admin@florencearchitecture.com",
    passwordHash: hashPassword(adminPassword),
    role: "admin",
    department: "Operations",
    isActive: true,
    createdBy: superAdmin.id,
  }).returning();

  const supportPassword = "Florence@Support24!";
  const [supportUser] = await db.insert(adminUsersTable).values({
    name: "Support Officer",
    email: "support@florencearchitecture.com",
    passwordHash: hashPassword(supportPassword),
    role: "support",
    department: "Client Services",
    isActive: true,
    createdBy: superAdmin.id,
  }).returning();

  console.log("\n╔══════════════════════════════════════════════════════════╗");
  console.log("║          FLORENCE ADMIN PANEL - SYSTEM LOGINS           ║");
  console.log("╠══════════════════════════════════════════════════════════╣");
  console.log("║  SUPER ADMIN (Full System Control)                       ║");
  console.log(`║  Email:    superadmin@florencearchitecture.com           ║`);
  console.log(`║  Password: Florence@Admin2024!                          ║`);
  console.log("║  URL:      /admin/login                                  ║");
  console.log("╠══════════════════════════════════════════════════════════╣");
  console.log("║  ADMIN (Operations Management)                           ║");
  console.log(`║  Email:    admin@florencearchitecture.com                ║`);
  console.log(`║  Password: Florence@Mgr2024!                            ║`);
  console.log("╠══════════════════════════════════════════════════════════╣");
  console.log("║  SUPPORT (Client Services - Restricted Access)           ║");
  console.log(`║  Email:    support@florencearchitecture.com              ║`);
  console.log(`║  Password: Florence@Support24!                          ║`);
  console.log("╚══════════════════════════════════════════════════════════╝");
  console.log("\n⚠️  Please change all passwords after first login!");
  console.log("✅ Admin seeding complete!");
}

seedAdmin().catch(console.error).finally(() => process.exit(0));
