import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { projectsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { CreateProjectBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  try {
    const { category, featured } = req.query as { category?: string; featured?: string };
    let projects = await db.select().from(projectsTable).orderBy(projectsTable.id);
    if (category) projects = projects.filter(p => p.category === category);
    if (featured === "true") projects = projects.filter(p => p.featured);
    res.json(projects.map(p => ({
      ...p,
      imageUrl: p.imageUrl,
      vrUrl: p.vrUrl,
      completionYear: p.completionYear,
      createdAt: p.createdAt?.toISOString(),
    })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch projects" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, id));
    if (!project) return res.status(404).json({ error: "Not found" });
    res.json({ ...project, imageUrl: project.imageUrl, vrUrl: project.vrUrl, createdAt: project.createdAt?.toISOString() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch project" });
  }
});

router.post("/", async (req, res) => {
  try {
    const parsed = CreateProjectBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
    const [project] = await db.insert(projectsTable).values({
      ...parsed.data,
      featured: parsed.data.featured ?? false,
    }).returning();
    res.status(201).json({ ...project, createdAt: project.createdAt?.toISOString() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create project" });
  }
});

export default router;
