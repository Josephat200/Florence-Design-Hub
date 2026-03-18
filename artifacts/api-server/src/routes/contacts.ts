import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { contactsTable } from "@workspace/db/schema";
import { SubmitContactBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/", async (req, res) => {
  try {
    const parsed = SubmitContactBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
    const [contact] = await db.insert(contactsTable).values(parsed.data).returning();
    res.status(201).json({ ...contact, createdAt: contact.createdAt?.toISOString() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to submit contact" });
  }
});

router.get("/", async (_req, res) => {
  try {
    const contacts = await db.select().from(contactsTable).orderBy(contactsTable.createdAt);
    res.json(contacts.map(c => ({ ...c, createdAt: c.createdAt?.toISOString() })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch contacts" });
  }
});

export default router;
