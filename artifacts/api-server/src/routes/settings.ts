import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { systemSettingsTable } from "@workspace/db/schema";

const router: IRouter = Router();

const DEFAULTS = {
  companyName: "FLORENCE Architecture",
  companyEmail: "info@florencearchitecture.com",
  companyPhone: "+254 700 000 000",
  companyAddress: "Westlands, Nairobi, Kenya",
  mpesaPaybill: "522522",
  bankName: "Equity Bank",
  bankAccount: "1234567890",
  bankSortCode: "068",
};

router.get("/", async (_req, res) => {
  try {
    const rows = await db.select().from(systemSettingsTable);
    const map: Record<string, string> = {};
    rows.forEach(r => { if (r.key && r.value !== null) map[r.key] = r.value; });
    res.json({
      companyName: map.companyName ?? DEFAULTS.companyName,
      companyEmail: map.companyEmail ?? DEFAULTS.companyEmail,
      companyPhone: map.companyPhone ?? DEFAULTS.companyPhone,
      companyAddress: map.companyAddress ?? DEFAULTS.companyAddress,
      mpesaPaybill: map.mpesaPaybill ?? DEFAULTS.mpesaPaybill,
      bankName: map.bankName ?? DEFAULTS.bankName,
      bankAccount: map.bankAccount ?? DEFAULTS.bankAccount,
      bankSortCode: map.bankSortCode ?? DEFAULTS.bankSortCode,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch settings" });
  }
});

export default router;
