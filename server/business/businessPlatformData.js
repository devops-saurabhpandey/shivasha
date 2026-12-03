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


export function sanitizeDealer(item) {
  if (!isRecord(item) || !cleanText(item.name, 120)) return null;
  return {
    id: cleanId(item.id), name: cleanText(item.name, 120), contact: cleanText(item.contact, 120),
    phone: cleanText(item.phone, 40), email: cleanText(item.email, 254),
    location: cleanText(item.location, 160), outlet: cleanText(item.outlet, 120),
    gstin: cleanText(item.gstin, 20).toUpperCase(), status: item.status === "Inactive" ? "Inactive" : "Active",
    notes: cleanText(item.notes, 240), createdAt: cleanIsoDate(item.createdAt)
  };
}

export function sanitizeCustomer(item) {
  if (!isRecord(item) || !cleanText(item.name, 120)) return null;
  const consentStatus = ["unknown", "granted", "denied", "withdrawn"].includes(item.consentStatus) ? item.consentStatus : "unknown";
  return {
    id: cleanId(item.id), name: cleanText(item.name, 120), phone: cleanText(item.phone, 40),
    email: cleanText(item.email, 254), address: cleanText(item.address, 240),
    city: cleanText(item.city, 100), source: cleanText(item.source, 80),
    consentStatus, optedOut: item.optedOut === true || ["denied", "withdrawn"].includes(consentStatus),
    createdAt: cleanIsoDate(item.createdAt)
  };
}

export function sanitizePurchase(item) {
  if (!isRecord(item) || !cleanText(item.supplier, 120) || !cleanText(item.vehicle, 120) || cleanNumber(item.quantity) <= 0 || cleanNumber(item.unitCost) <= 0) return null;
  const quantity = Math.max(1, Math.floor(cleanNumber(item.quantity)));
  const unitCost = Math.max(0, cleanNumber(item.unitCost));
  const taxAmount = Math.max(0, cleanNumber(item.taxAmount));
  const freight = Math.max(0, cleanNumber(item.freight));
  return {
    id: cleanId(item.id), supplier: cleanText(item.supplier, 120), dealerId: cleanId(item.dealerId),
    invoiceNumber: cleanText(item.invoiceNumber, 100), invoiceDate: cleanIsoDate(item.invoiceDate),
    vehicle: cleanText(item.vehicle, 120), variant: cleanText(item.variant, 120), fuel: cleanText(item.fuel, 40),
    quantity, unitCost, taxAmount, freight, totalCost: quantity * unitCost + taxAmount + freight,
    paidAmount: Math.min(quantity * unitCost + taxAmount + freight, Math.max(0, cleanNumber(item.paidAmount))),
    status: cleanNumber(item.paidAmount) >= quantity * unitCost + taxAmount + freight ? "Paid" : cleanNumber(item.paidAmount) > 0 ? "Part Paid" : "Unpaid",
    createdAt: cleanIsoDate(item.createdAt)
  };
}

export function sanitizeInventoryMovement(item) {
  if (!isRecord(item) || !cleanText(item.vehicle, 120)) return null;
  const type = ["Purchase", "Reservation", "Reservation Release", "Delivery", "Return", "Adjustment"].includes(item.type) ? item.type : "";
  const quantity = Math.floor(cleanNumber(item.quantity));
  if (!type || quantity === 0 || Math.abs(quantity) > 10000 || (type !== "Adjustment" && quantity < 1)) return null;
  return {
    id: cleanId(item.id), purchaseId: cleanId(item.purchaseId), dealId: cleanId(item.dealId),
    vehicle: cleanText(item.vehicle, 120), variant: cleanText(item.variant, 120), fuel: cleanText(item.fuel, 40),
    type, quantity, reference: cleanText(item.reference, 100), notes: cleanText(item.notes, 240),
    movedAt: cleanIsoDate(item.movedAt), createdAt: cleanIsoDate(item.createdAt)
  };
}

export function validateInventoryMovements(movements = []) {
  const balances = new Map();
  const ordered = (Array.isArray(movements) ? movements : []).slice().sort((a, b) =>
    ((Date.parse(a?.movedAt || a?.createdAt || "") || 0) - (Date.parse(b?.movedAt || b?.createdAt || "") || 0)) || ((Date.parse(a?.createdAt || "") || 0) - (Date.parse(b?.createdAt || "") || 0))
  );
  for (const movement of ordered) {
    if (!isRecord(movement)) return false;
    const key = [cleanText(movement.vehicle, 120), cleanText(movement.variant, 120), cleanText(movement.fuel, 40)].join("|").toLowerCase();
    const row = balances.get(key) || { onHand: 0, reserved: 0 };
    const quantity = Math.floor(cleanNumber(movement.quantity));
    if (movement.type === "Purchase" || movement.type === "Return") row.onHand += quantity;
    else if (movement.type === "Reservation") {
      if (quantity > row.onHand - row.reserved) return false;
      row.reserved += quantity;
    } else if (movement.type === "Reservation Release") {
      if (quantity > row.reserved) return false;
      row.reserved -= quantity;
    } else if (movement.type === "Delivery") {
      if (quantity > row.reserved || quantity > row.onHand) return false;
      row.reserved -= quantity;
      row.onHand -= quantity;
    } else if (movement.type === "Adjustment") {
      if (row.onHand + quantity < row.reserved || row.onHand + quantity < 0) return false;
      row.onHand += quantity;
    } else return false;
    balances.set(key, row);
  }
  return true;
}

export function buildInventoryBalances(movements = []) {
  const balances = new Map();
  for (const movement of (Array.isArray(movements) ? movements : []).slice().sort((a, b) => ((Date.parse(a?.movedAt || a?.createdAt || "") || 0) - (Date.parse(b?.movedAt || b?.createdAt || "") || 0)) || ((Date.parse(a?.createdAt || "") || 0) - (Date.parse(b?.createdAt || "") || 0)))) {
    if (!isRecord(movement)) continue;
    const key = [cleanText(movement.vehicle, 120), cleanText(movement.variant, 120), cleanText(movement.fuel, 40)].join("|").toLowerCase();
    const row = balances.get(key) || { vehicle: cleanText(movement.vehicle, 120), variant: cleanText(movement.variant, 120), fuel: cleanText(movement.fuel, 40), onHand: 0, reserved: 0 };
    const qty = Math.abs(Math.floor(cleanNumber(movement.quantity)));
    if (movement.type === "Purchase" || movement.type === "Return") row.onHand += qty;
    if (movement.type === "Reservation") row.reserved += qty;
    if (movement.type === "Reservation Release") row.reserved = Math.max(0, row.reserved - qty);
    if (movement.type === "Delivery") { row.onHand = Math.max(0, row.onHand - qty); row.reserved = Math.max(0, row.reserved - qty); }
    if (movement.type === "Adjustment") row.onHand = Math.max(0, row.onHand + cleanNumber(movement.quantity));
    balances.set(key, row);
  }
  return [...balances.values()].map(row => ({ ...row, available: Math.max(0, row.onHand - row.reserved) }));
}
