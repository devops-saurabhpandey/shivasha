import express from "express";
import mongoose from "mongoose";
import { requireAuth } from "../middleware/auth.js";
import { sanitizeFinanceEntry, summarizeFinanceLedger } from "../business/financeLedger.js";
import { buildBusinessMetrics, sanitizeBrokerage, sanitizeBusinessLead, sanitizeCollection, sanitizeCustomer, sanitizeDealer, sanitizeExpense, sanitizeInventoryMovement, sanitizePurchase, sanitizeSupplierOffer, sanitizeVehicleDemand, validateInventoryMovements } from "../business/businessPlatformData.js";

const router = express.Router();
router.use(requireAuth);

const schema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
  data: { type: mongoose.Schema.Types.Mixed, default: () => ({ leads: [], campaigns: [], sales: [], workflows: [], workflowRuns: [], tasks: [], notifications: [], activities: [], messageDrafts: [], vehicleDemands: [], supplierOffers: [], vehicleDeals: [], brokerages: [], dealers: [], customers: [], purchases: [], inventoryMovements: [] }) }
}, { timestamps: true, minimize: false });
const Record = mongoose.models.ShivashaBusinessPlatformData || mongoose.model("ShivashaBusinessPlatformData", schema);

const financeEntrySchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  idempotencyKey: { type: String, required: true },
  transactionId: { type: String, required: true },
  date: { type: Date, required: true },
  type: { type: String, required: true },
  amount: { type: Number, required: true, min: 0.01 },
  mode: { type: String, required: true },
  counterparty: { type: String, default: "" },
  reference: { type: String, default: "" },
  memo: { type: String, default: "" },
  entries: { type: [new mongoose.Schema({ account: String, debit: Number, credit: Number }, { _id: false })], required: true }
}, { timestamps: true, minimize: false });
financeEntrySchema.index({ owner: 1, idempotencyKey: 1 }, { unique: true });
const FinanceEntry = mongoose.models.ShivashaFinanceEntry || mongoose.model("ShivashaFinanceEntry", financeEntrySchema);

const isRecord = value => value !== null && typeof value === "object" && !Array.isArray(value);
const cleanText = (value, max = 200) => typeof value === "string" ? value.trim().slice(0, max) : "";
const cleanNumber = value => {
  if (value === "" || value === null || value === undefined) return 0;
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};
const cleanId = value => typeof value === "string" || (typeof value === "number" && Number.isFinite(value)) ? value : "";

router.get("/finance/ledger", async (req, res, next) => {
  try {
    const allEntries = await FinanceEntry.find({ owner: req.user.id }).sort({ date: -1, createdAt: -1 }).lean();
    const summary = summarizeFinanceLedger(allEntries);
    res.json({ entries: allEntries.slice(0, 500), summary, totalEntries: allEntries.length, immutable: true, note: "Journal entries are append-only through this API; corrections require reversal and replacement entries." });
  } catch (error) { next(error); }
});

router.post("/finance/entries", async (req, res, next) => {
  try {
    const entry = sanitizeFinanceEntry(req.body || {}, req.user.id);
    if (!entry) return res.status(400).json({ message: "Invalid finance entry. Provide a valid transaction type, positive amount, payment mode, date and unique idempotency key." });
    try {
      const created = await FinanceEntry.create(entry);
      return res.status(201).json({ entry: created, saved: true });
    } catch (error) {
      if (error?.code === 11000) return res.status(409).json({ message: "This transaction has already been recorded. Duplicate idempotency key rejected." });
      throw error;
    }
  } catch (error) { next(error); }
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

router.post("/workflows/trigger", async (req, res, next) => {
  try {
    const event = cleanText(req.body?.event, 80);
    const leadId = cleanId(req.body?.leadId);
    if (event !== "New lead created" || leadId === "") return res.status(400).json({ message: "Unsupported event or missing lead ID." });
    const record = await Record.findOne({ owner: req.user.id });
    if (!record) return res.json({ triggered: 0, runs: [] });
    const data = { leads: [], campaigns: [], sales: [], workflows: [], workflowRuns: [], tasks: [], notifications: [], activities: [], messageDrafts: [], vehicleDemands: [], supplierOffers: [], vehicleDeals: [], brokerages: [], dealers: [], customers: [], purchases: [], inventoryMovements: [], ...(record.data || {}) };
    const lead = data.leads.find(item => String(item.id) === String(leadId));
    if (!lead) return res.status(404).json({ message: "Lead not found in this account." });
    const matching = data.workflows.filter(item => item && item.enabled !== false && item.trigger === event);
    const now = new Date().toISOString();
    const runs = matching.map(workflow => {
      const runId = String(Date.now()) + "-" + Math.random().toString(36).slice(2, 8);
      const base = { id: runId, workflowId: cleanId(workflow.id), workflowName: cleanText(workflow.name, 120), trigger: event, action: cleanText(workflow.action, 80), status: "completed", detail: "", leadId: cleanId(lead.id), createdAt: now };
      if (workflow.action === "Create follow-up task") { data.tasks.unshift({ id: runId, leadId: cleanId(lead.id), leadName: cleanText(lead.name, 120), title: "Follow up with " + cleanText(lead.name, 120), status: "Open", createdAt: now, source: "workflow" }); base.detail = "Follow-up task created."; }
      else if (workflow.action === "Notify lead owner") { data.notifications.unshift({ id: runId, leadId: cleanId(lead.id), message: "New lead: " + cleanText(lead.name, 120), read: false, createdAt: now, source: "workflow" }); base.detail = "In-app notification record created; external delivery is not configured."; }
      else if (workflow.action === "Add activity note") { data.activities.unshift({ id: runId, leadId: cleanId(lead.id), note: "Workflow " + cleanText(workflow.name, 120) + " triggered for this lead.", createdAt: now }); base.detail = "CRM activity note added."; }
      else if (workflow.action === "Prepare message draft") { data.messageDrafts.unshift({ id: runId, leadId: cleanId(lead.id), leadName: cleanText(lead.name, 120), message: "Hello " + cleanText(lead.name, 120) + ", thank you for your interest. May we learn more about your requirements?", status: "Needs review", createdAt: now }); base.detail = "Draft prepared; human review required."; }
      else { base.status = "skipped"; base.detail = "Unsupported action."; }
      return base;
    });
    data.workflowRuns = [...runs, ...(data.workflowRuns || [])].slice(0, 500);
    record.data = data;
    await record.save();
    return res.json({ triggered: runs.length, runs, tasksCreated: runs.filter(run => run.action === "Create follow-up task" && run.status === "completed").length });
  } catch (error) { next(error); }
});
router.put("/data", async (req, res, next) => {
  try {
    const data = req.body?.data;
    if (!isRecord(data) ||
      !Array.isArray(data.leads) || !Array.isArray(data.campaigns) || !Array.isArray(data.sales) || (data.collections !== undefined && (!Array.isArray(data.collections) || data.collections.length > 5000 || data.collections.some(item => !isRecord(item)))) ||
      (data.expenses !== undefined && (!Array.isArray(data.expenses) || data.expenses.length > 5000 || data.expenses.some(item => !isRecord(item))) ) ||
      data.leads.length > 500 || data.campaigns.length > 300 || data.sales.length > 1000 ||
      [...data.leads, ...data.campaigns, ...data.sales].some(item => !isRecord(item)) ||
      ["vehicleDemands", "supplierOffers", "vehicleDeals", "brokerages", "dealers", "customers", "purchases", "inventoryMovements"].some(key =>
        data[key] !== undefined && (!Array.isArray(data[key]) || data[key].length > 2000 || data[key].some(item => !isRecord(item)))
      )) {
      return res.status(400).json({ message: "Invalid data or record limit exceeded." });
    }

    const safeData = {
      leads: data.leads.map(sanitizeBusinessLead),
      collections: (data.collections || []).filter(isRecord).slice(0, 5000).map(sanitizeCollection).filter(Boolean),
      expenses: (data.expenses || []).filter(isRecord).slice(0, 5000).map(sanitizeExpense).filter(Boolean),
      campaigns: data.campaigns.map(item => ({
        id: cleanId(item.id), name: cleanText(item.name, 160), channel: cleanText(item.channel, 80),
        business: cleanText(item.business, 120), budget: cleanNumber(item.budget),
        leads: cleanNumber(item.leads), createdAt: cleanText(item.createdAt, 40)
      })),
      sales: data.sales.map(item => ({
        id: cleanId(item.id), customer: cleanText(item.customer, 120), business: cleanText(item.business, 120),
        amount: Math.max(0, cleanNumber(item.amount)), status: cleanText(item.status, 40),
        employee: cleanText(item.employee, 120), reference: cleanText(item.reference, 100),
        createdAt: cleanText(item.createdAt, 40)
      })),
      workflows: (data.workflows || []).filter(isRecord).slice(0, 200).map(item => ({
        id: cleanId(item.id), name: cleanText(item.name, 120), trigger: cleanText(item.trigger, 80),
        action: cleanText(item.action, 80), enabled: item.enabled !== false, createdAt: cleanText(item.createdAt, 40)
      })),
      workflowRuns: (data.workflowRuns || []).filter(isRecord).slice(0, 500).map(item => ({
        id: cleanId(item.id), workflowId: cleanId(item.workflowId), workflowName: cleanText(item.workflowName, 120),
        trigger: cleanText(item.trigger, 80), action: cleanText(item.action, 80), status: cleanText(item.status, 40),
        detail: cleanText(item.detail, 240), leadId: cleanId(item.leadId), createdAt: cleanText(item.createdAt, 40)
      })),
      tasks: (data.tasks || []).filter(isRecord).slice(0, 500).map(item => ({
        id: cleanId(item.id), leadId: cleanId(item.leadId), leadName: cleanText(item.leadName, 120),
        title: cleanText(item.title, 160), status: cleanText(item.status, 40), createdAt: cleanText(item.createdAt, 40), source: cleanText(item.source, 40)
      })),
      notifications: (data.notifications || []).filter(isRecord).slice(0, 500).map(item => ({
        id: cleanId(item.id), leadId: cleanId(item.leadId), message: cleanText(item.message, 240),
        read: item.read === true, createdAt: cleanText(item.createdAt, 40), source: cleanText(item.source, 40)
      })),
      activities: (data.activities || []).filter(isRecord).slice(0, 500).map(item => ({
        id: cleanId(item.id), leadId: cleanId(item.leadId), note: cleanText(item.note, 240), createdAt: cleanText(item.createdAt, 40)
      })),
      messageDrafts: (data.messageDrafts || []).filter(isRecord).slice(0, 500).map(item => ({
        id: cleanId(item.id), leadId: cleanId(item.leadId), leadName: cleanText(item.leadName, 120),
        message: cleanText(item.message, 1000), status: cleanText(item.status, 40), createdAt: cleanText(item.createdAt, 40)
      }))
,
      vehicleDemands: (data.vehicleDemands || []).filter(isRecord).slice(0, 2000).map(sanitizeVehicleDemand).filter(Boolean),
      supplierOffers: (data.supplierOffers || []).filter(isRecord).slice(0, 2000).map(sanitizeSupplierOffer).filter(Boolean),
      vehicleDeals: (data.vehicleDeals || []).filter(isRecord).slice(0, 2000).map(item => ({
        id: cleanId(item.id), demandId: cleanId(item.demandId), offerId: cleanId(item.offerId),
        customer: cleanText(item.customer, 120), supplier: cleanText(item.supplier, 120),
        vehicle: cleanText(item.vehicle, 120), salePrice: Math.max(0, cleanNumber(item.salePrice)),
        status: cleanText(item.status, 40), createdAt: cleanText(item.createdAt, 40)
      })),
      brokerages: (data.brokerages || []).filter(isRecord).slice(0, 2000).map(sanitizeBrokerage).filter(Boolean),
      dealers: (data.dealers || []).filter(isRecord).slice(0, 2000).map(sanitizeDealer).filter(Boolean),
      customers: (data.customers || []).filter(isRecord).slice(0, 5000).map(sanitizeCustomer).filter(Boolean),
      purchases: (data.purchases || []).filter(isRecord).slice(0, 5000).map(sanitizePurchase).filter(Boolean),
      inventoryMovements: (data.inventoryMovements || []).filter(isRecord).slice(0, 10000).map(sanitizeInventoryMovement).filter(Boolean)
    };

    if (!validateInventoryMovements(safeData.inventoryMovements)) {
      return res.status(400).json({ message: "Inventory movements would create negative stock or over-reserved quantity." });
    }

    safeData.vehicleDeals = safeData.vehicleDeals.filter(item =>
      safeData.vehicleDemands.some(demand => String(demand.id) === String(item.demandId)) &&
      safeData.supplierOffers.some(offer => String(offer.id) === String(item.offerId))
    );
    const validDealIds = new Set(safeData.vehicleDeals.map(item => String(item.id)));
    safeData.brokerages = safeData.brokerages.filter(item => validDealIds.has(String(item.dealId)));

    const record = await Record.findOneAndUpdate(
      { owner: req.user.id },
      { $set: { data: safeData } },
      { new: true, upsert: true, runValidators: true }
    ).lean();
    res.json({ data: record.data, saved: true, updatedAt: record.updatedAt });
  } catch (error) { next(error); }
});

export default router;
