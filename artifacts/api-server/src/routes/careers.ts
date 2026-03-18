import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { careersTable, careerApplicationsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { CreateCareerBody, ApplyCareerBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/", async (_req, res) => {
  try {
    const careers = await db.select().from(careersTable).where(eq(careersTable.isOpen, true));
    res.json(careers.map(c => ({ ...c, createdAt: c.createdAt?.toISOString() })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch careers" });
  }
});

router.post("/", async (req, res) => {
  try {
    const parsed = CreateCareerBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
    const [career] = await db.insert(careersTable).values({
      ...parsed.data,
      isOpen: parsed.data.isOpen ?? true,
    }).returning();
    res.status(201).json({ ...career, createdAt: career.createdAt?.toISOString() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create career" });
  }
});

router.post("/:id/apply", async (req, res) => {
  try {
    const careerId = parseInt(req.params.id);
    const parsed = ApplyCareerBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
    const [application] = await db.insert(careerApplicationsTable).values({
      careerId,
      ...parsed.data,
      status: "received",
    }).returning();
    res.status(201).json({ ...application, createdAt: application.createdAt?.toISOString() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to submit application" });
  }
});

export default router;
