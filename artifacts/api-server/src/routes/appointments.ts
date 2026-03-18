import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { appointmentsTable, userHistoryTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { BookAppointmentBody, UpdateAppointmentBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  try {
    const { userId, status } = req.query as { userId?: string; status?: string };
    let appts = await db.select().from(appointmentsTable).orderBy(appointmentsTable.createdAt);
    if (userId) appts = appts.filter(a => a.userId === parseInt(userId));
    if (status) appts = appts.filter(a => a.status === status);
    res.json(appts.map(a => ({ ...a, createdAt: a.createdAt?.toISOString() })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch appointments" });
  }
});

router.post("/", async (req, res) => {
  try {
    const parsed = BookAppointmentBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
    const [appt] = await db.insert(appointmentsTable).values({
      ...parsed.data,
      status: "pending",
    }).returning();

    if (parsed.data.userId) {
      await db.insert(userHistoryTable).values({
        userId: parsed.data.userId,
        action: "appointment_booked",
        description: `Booked appointment for ${parsed.data.date} at ${parsed.data.time}`,
      });
    }

    res.status(201).json({ ...appt, createdAt: appt.createdAt?.toISOString() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to book appointment" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const parsed = UpdateAppointmentBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
    const updates: Record<string, unknown> = {};
    if (parsed.data.status) updates.status = parsed.data.status;
    if (parsed.data.date) updates.date = parsed.data.date;
    if (parsed.data.time) updates.time = parsed.data.time;
    const [appt] = await db.update(appointmentsTable).set(updates).where(eq(appointmentsTable.id, id)).returning();
    if (!appt) return res.status(404).json({ error: "Not found" });
    res.json({ ...appt, createdAt: appt.createdAt?.toISOString() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update appointment" });
  }
});

export default router;
