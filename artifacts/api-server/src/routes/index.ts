import { Router, type IRouter } from "express";
import healthRouter from "./health";
import projectsRouter from "./projects";
import appointmentsRouter from "./appointments";
import contactsRouter from "./contacts";
import careersRouter from "./careers";
import clientsRouter from "./clients";
import usersRouter from "./users";
import paymentsRouter from "./payments";
import aiRouter from "./ai";
import adminRouter from "./admin";
import settingsRouter from "./settings";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/projects", projectsRouter);
router.use("/appointments", appointmentsRouter);
router.use("/contacts", contactsRouter);
router.use("/careers", careersRouter);
router.use("/clients", clientsRouter);
router.use("/users", usersRouter);
router.use("/payments", paymentsRouter);
router.use("/ai", aiRouter);
router.use("/admin", adminRouter);
router.use("/settings", settingsRouter);

export default router;
