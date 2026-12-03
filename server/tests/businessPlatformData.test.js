import test from "node:test";
import assert from "node:assert/strict";
import { buildBusinessMetrics, sanitizeBrokerage, sanitizeBusinessLead, sanitizeCollection, sanitizeExpense, sanitizeSupplierOffer, sanitizeVehicleDemand } from "../business/businessPlatformData.js";

test("sanitizeBusinessLead keeps legacy CRM fields and adds safe follow-up and consent fields", () => {
  const lead = sanitizeBusinessLead({
    id: 42,
    name: "  Customer  ",
    email: "customer@example.com",
    value: "12500",
    createdAt: "2026-12-01T10:00:00+05:30",
    followUpAt: "2026-12-03T10:00:00+05:30",
    consentStatus: "granted",
    optedOut: false,
    unexpected: "must not persist"
  });

  assert.equal(lead.id, 42);
  assert.equal(lead.name, "Customer");
  assert.equal(lead.value, 12500);
  assert.equal(lead.followUpAt, "2026-12-03T04:30:00.000Z");
  assert.equal(lead.consentStatus, "granted");
  assert.equal(lead.optedOut, false);
  assert.equal("unexpected" in lead, false);
});

test("sanitizeBusinessLead safely defaults invalid values and honors opt-out", () => {
  const lead = sanitizeBusinessLead({
    name: "Lead",
    value: "-99",
    followUpAt: "not-a-date",
    consentStatus: "withdrawn"
  });

  assert.equal(lead.value, 0);
  assert.equal(lead.followUpAt, "");
  assert.equal(lead.consentStatus, "withdrawn");
  assert.equal(lead.optedOut, true);
  assert.equal(sanitizeBusinessLead(null), null);
});

test("buildBusinessMetrics reconciles totals and excludes refunds from paid revenue", () => {
  const metrics = buildBusinessMetrics({
    leads: [
      { status: "Won" },
      { status: "New", followUpAt: "2026-12-03T09:00:00.000Z" },
      { status: "Lost" }
    ],
    sales: [
      { status: "Paid", amount: 1000 },
      { status: "Pending", amount: 250 },
      { status: "Refunded", amount: 100 },
      { status: "Paid", amount: -500 }
    ],
    campaigns: [{ budget: 300 }, { budget: "200" }]
  }, new Date("2026-12-03T10:00:00.000Z"));

  assert.equal(metrics.leadCount, 3);
  assert.equal(metrics.wonLeads, 1);
  assert.equal(metrics.conversionRate, 33.33);
  assert.equal(metrics.paidRevenue, 1000);
  assert.equal(metrics.pendingRevenue, 250);
  assert.equal(metrics.refundedAmount, 100);
  assert.equal(metrics.campaignSpend, 500);
  assert.equal(metrics.followUpDue, 1);
});

test("buildBusinessMetrics handles missing collections", () => {
  const metrics = buildBusinessMetrics({}, new Date("2026-12-03T00:00:00.000Z"));
  assert.equal(metrics.leadCount, 0);
  assert.equal(metrics.conversionRate, 0);
  assert.equal(metrics.paidRevenue, 0);
  assert.equal(metrics.followUpDue, 0);
});

test("sanitizeVehicleDemand validates required customer and vehicle fields", () => {
  const demand = sanitizeVehicleDemand({
    id: "d-1", customer: "Buyer", vehicle: "Hatchback", quantity: "2",
    budget: "700000", requiredBy: "2026-12-10", status: "Open"
  });
  assert.equal(demand.quantity, 2);
  assert.equal(demand.budget, 700000);
  assert.equal(sanitizeVehicleDemand({ customer: "", vehicle: "Car" }), null);
});

test("sanitizeSupplierOffer rejects missing supplier, vehicle, or positive price", () => {
  const offer = sanitizeSupplierOffer({
    id: "o-1", supplier: "Dealer", vehicle: "Sedan", quantity: 3, price: 950000
  });
  assert.equal(offer.price, 950000);
  assert.equal(offer.quantity, 3);
  assert.equal(sanitizeSupplierOffer({ supplier: "Dealer", vehicle: "Sedan", price: 0 }), null);
});

test("sanitizeBrokerage calculates percentage commission on the server-side basis", () => {
  const brokerage = sanitizeBrokerage({
    id: "b-1", dealId: "deal-1", broker: "Agent", payer: "Supplier",
    type: "percentage", rate: 1.5, basisAmount: 800000, amount: 1, status: "Due"
  });
  assert.equal(brokerage.amount, 12000);
  assert.equal(brokerage.payer, "Supplier");
  assert.equal(sanitizeBrokerage({ type: "fixed", rate: 2500, basisAmount: 800000 }).amount, 2500);
});

test("sanitizeCollection requires a positive receipt and normalizes receipt metadata", () => {
  const receipt = sanitizeCollection({
    id: 12, customer: "Buyer", employee: "Sales Rep", amount: "12500",
    mode: "UPI", reference: "UTR-123", collectedAt: "2026-12-03"
  });
  assert.equal(receipt.amount, 12500);
  assert.equal(receipt.employee, "Sales Rep");
  assert.equal(receipt.mode, "UPI");
  assert.equal(receipt.collectedAt, "2026-12-03T00:00:00.000Z");
  assert.equal(sanitizeCollection({ customer: "Buyer", amount: 0 }), null);
});

test("sanitizeExpense requires a positive amount and preserves category/payment metadata", () => {
  const expense = sanitizeExpense({
    id: 5, category: "Fuel", vendor: "Petrol Pump", amount: "2400",
    mode: "UPI", reference: "TXN-55", spentAt: "2026-12-03"
  });
  assert.equal(expense.amount, 2400);
  assert.equal(expense.category, "Fuel");
  assert.equal(expense.mode, "UPI");
  assert.equal(expense.spentAt, "2026-12-03T00:00:00.000Z");
  assert.equal(sanitizeExpense({ category: "Fuel", amount: 0 }), null);
});
