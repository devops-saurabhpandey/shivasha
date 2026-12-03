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
