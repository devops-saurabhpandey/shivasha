import express from "express";
import mongoose from "mongoose";
import { requireAuth } from "../middleware/auth.js";
import { buildBusinessMetrics } from "../business/businessPlatformData.js";

const router = express.Router();
router.use(requireAuth);

const schema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
  data: { type: mongoose.Schema.Types.Mixed, default: () => ({ leads: [], campaigns: [], sales: [], workflows: [], workflowRuns: [], tasks: [], notifications: [], activities: [], messageDrafts: [], vehicleDemands: [], supplierOffers: [], vehicleDeals: [], brokerages: [], dealers: [], customers: [], purchases: [], inventoryMovements: [] }) }
}, { timestamps: true, minimize: false });
const Record = mongoose.models.ShivashaBusinessPlatformData || mongoose.model("ShivashaBusinessPlatformData", schema);

const isRecord = value => value !== null && typeof value === "object" && !Array.isArray(value);
const cleanText = (value, max = 200) => typeof value === "string" ? value.trim().slice(0, max) : "";
const cleanNumber = value => {
  if (value === "" || value === null || value === undefined) return 0;
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};
const cleanId = value => typeof value === "string" || (typeof value === "number" && Number.isFinite(value)) ? value : "";

// Finance persistence is deliberately fail-closed until the authenticated Shivasha DB
// gateway and Business app membership path are available. Never write finance records
// into MongoDB/Mongoose or silently fall back to another store.
const financeDbUnavailable = (_req, res) => res.status(503).json({
  code: "SHIVASHA_DB_NOT_READY",
  message: "Finance is temporarily read-only/unavailable while Shivasha DB integration is completed. No finance data was saved."
});
router.get("/finance/ledger", financeDbUnavailable);
router.post("/finance/entries", financeDbUnavailable);

// CRM/MIS writes also remain blocked until a verified Keycloak/CIAM identity
// and the Shivasha DB adapter are available. Keep legacy records untouched for
// the later additive migration; never create new records in MongoDB meanwhile.
const businessDbUnavailable = (_req, res) => res.status(503).json({
  code: "SHIVASHA_DB_NOT_READY",
  message: "Business CRM/MIS writes are temporarily unavailable while Shivasha DB integration is completed. Existing legacy records were not changed."
});

router.get("/metrics", async (req, res, next) => {
  try {
    const record = await Record.findOne({ owner: req.user.id }).select("data").lean();
    res.json({ metrics: buildBusinessMetrics(record?.data || {}) });
  } catch (error) { next(error); }
});

router.get("/data", async (req, res, next) => {
  try {
    const record = await Record.findOne({ owner: req.user.id }).lean();
    res.json({ data: { leads: [], campaigns: [], sales: [], workflows: [], workflowRuns: [], tasks: [], notifications: [], activities: [], messageDrafts: [], vehicleDemands: [], supplierOffers: [], vehicleDeals: [], brokerages: [], dealers: [], customers: [], purchases: [], inventoryMovements: [], ...(record?.data || {}) } });
  } catch (error) { next(error); }
});

router.post("/workflows/trigger", businessDbUnavailable);

router.put("/data", businessDbUnavailable);

export default router;
