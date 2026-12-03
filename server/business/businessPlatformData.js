const isRecord = value => value !== null && typeof value === "object" && !Array.isArray(value);

const cleanText = (value, max = 200) => typeof value === "string" ? value.trim().slice(0, max) : "";

const cleanNumber = value => {
  if (value === "" || value === null || value === undefined) return 0;
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

const cleanId = value => typeof value === "string" || (typeof value === "number" && Number.isFinite(value)) ? value : "";

const cleanIsoDate = value => {
  if (typeof value !== "string" || !value.trim()) return "";
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : "";
};

export function sanitizeBusinessLead(item) {
  if (!isRecord(item)) return null;
  const allowedConsent = new Set(["unknown", "granted", "denied", "withdrawn"]);
  const consentStatus = allowedConsent.has(item.consentStatus) ? item.consentStatus : "unknown";
  return {
    id: cleanId(item.id),
    name: cleanText(item.name, 120),
    email: cleanText(item.email, 254),
    phone: cleanText(item.phone, 40),
    business: cleanText(item.business, 120),
    source: cleanText(item.source, 80),
    status: cleanText(item.status, 40),
    value: Math.max(0, cleanNumber(item.value)),
    createdAt: cleanIsoDate(item.createdAt),
    followUpAt: cleanIsoDate(item.followUpAt),
    consentStatus,
    optedOut: item.optedOut === true || consentStatus === "denied" || consentStatus === "withdrawn",
    lastContactAt: cleanIsoDate(item.lastContactAt)
  };
}

export function buildBusinessMetrics(data = {}, now = new Date()) {
  const leads = Array.isArray(data.leads) ? data.leads.filter(isRecord) : [];
  const campaigns = Array.isArray(data.campaigns) ? data.campaigns.filter(isRecord) : [];
  const sales = Array.isArray(data.sales) ? data.sales.filter(isRecord) : [];
  const paidRevenue = sales.filter(item => item.status === "Paid").reduce((sum, item) => sum + Math.max(0, cleanNumber(item.amount)), 0);
  const pendingRevenue = sales.filter(item => item.status === "Pending").reduce((sum, item) => sum + Math.max(0, cleanNumber(item.amount)), 0);
  const refundedAmount = sales.filter(item => item.status === "Refunded").reduce((sum, item) => sum + Math.max(0, cleanNumber(item.amount)), 0);
  const campaignSpend = campaigns.reduce((sum, item) => sum + Math.max(0, cleanNumber(item.budget)), 0);
  const wonLeads = leads.filter(item => item.status === "Won").length;
  const followUpDue = leads.filter(item => {
    const timestamp = Date.parse(item.followUpAt || "");
    return Number.isFinite(timestamp) && timestamp <= now.getTime() && !["Won", "Lost"].includes(item.status);
  }).length;

  return {
    leadCount: leads.length,
    wonLeads,
    conversionRate: leads.length ? Math.round((wonLeads / leads.length) * 10000) / 100 : 0,
    paidRevenue,
    pendingRevenue,
    refundedAmount,
    campaignSpend,
    followUpDue,
    definitions: {
      conversionRate: "Won leads divided by all leads, multiplied by 100.",
      paidRevenue: "Sum of sales whose payment status is exactly Paid; not profit.",
      pendingRevenue: "Sum of sales whose payment status is exactly Pending.",
      refundedAmount: "Sum of sales whose payment status is exactly Refunded.",
      campaignSpend: "Sum of entered campaign budgets; not necessarily actual cash spent."
    }
  };
}

export function sanitizeVehicleDemand(item) {
  if (!isRecord(item) || !cleanText(item.customer, 120) || !cleanText(item.vehicle, 120)) return null;
  return {
    id: cleanId(item.id), customer: cleanText(item.customer, 120), phone: cleanText(item.phone, 40),
    vehicle: cleanText(item.vehicle, 120), variant: cleanText(item.variant, 120), fuel: cleanText(item.fuel, 40),
    quantity: Math.max(1, Math.floor(cleanNumber(item.quantity) || 1)), budget: Math.max(0, cleanNumber(item.budget)),
    location: cleanText(item.location, 160), requiredBy: cleanIsoDate(item.requiredBy),
    status: cleanText(item.status, 40) || "Open", createdAt: cleanIsoDate(item.createdAt)
  };
}

export function sanitizeSupplierOffer(item) {
  if (!isRecord(item) || !cleanText(item.supplier, 120) || !cleanText(item.vehicle, 120) || cleanNumber(item.price) <= 0) return null;
  return {
    id: cleanId(item.id), supplier: cleanText(item.supplier, 120), phone: cleanText(item.phone, 40),
    vehicle: cleanText(item.vehicle, 120), variant: cleanText(item.variant, 120), fuel: cleanText(item.fuel, 40),
    quantity: Math.max(1, Math.floor(cleanNumber(item.quantity) || 1)), price: cleanNumber(item.price),
    location: cleanText(item.location, 160), validUntil: cleanIsoDate(item.validUntil),
    status: cleanText(item.status, 40) || "Available", createdAt: cleanIsoDate(item.createdAt)
  };
}

export function sanitizeBrokerage(item) {
  if (!isRecord(item)) return null;
  const type = item.type === "percentage" ? "percentage" : "fixed";
  const rate = Math.max(0, cleanNumber(item.rate));
  const basisAmount = Math.max(0, cleanNumber(item.basisAmount));
  const amount = type === "percentage" ? Math.round(basisAmount * rate) / 100 : rate;
  const status = ["Due", "Earned", "Paid", "Cancelled"].includes(item.status) ? item.status : "Due";
  return {
    id: cleanId(item.id), dealId: cleanId(item.dealId), broker: cleanText(item.broker, 120),
    payer: ["Customer", "Supplier", "Both", "Company"].includes(item.payer) ? item.payer : "Company",
    type, rate, basisAmount, amount, status,
    createdAt: cleanIsoDate(item.createdAt), paidAt: cleanIsoDate(item.paidAt)
  };
}

export function sanitizeCollection(item) {
  if (!isRecord(item) || !cleanText(item.customer, 120) || cleanNumber(item.amount) <= 0) return null;
  return {
    id: cleanId(item.id), customer: cleanText(item.customer, 120), employee: cleanText(item.employee, 120),
    amount: cleanNumber(item.amount),
    mode: ["Cash", "UPI", "Bank Transfer", "Card", "Cheque", "Other"].includes(item.mode) ? item.mode : "Other",
    reference: cleanText(item.reference, 100), notes: cleanText(item.notes, 240),
    collectedAt: cleanIsoDate(item.collectedAt), createdAt: cleanIsoDate(item.createdAt)
  };
}

export function sanitizeExpense(item) {
  if (!isRecord(item) || !cleanText(item.category, 80) || cleanNumber(item.amount) <= 0) return null;
  return {
    id: cleanId(item.id), category: cleanText(item.category, 80), vendor: cleanText(item.vendor, 120),
    amount: cleanNumber(item.amount),
    mode: ["Cash", "UPI", "Bank Transfer", "Card", "Cheque", "Other"].includes(item.mode) ? item.mode : "Other",
    reference: cleanText(item.reference, 100), notes: cleanText(item.notes, 240),
    spentAt: cleanIsoDate(item.spentAt), createdAt: cleanIsoDate(item.createdAt)
  };
}
