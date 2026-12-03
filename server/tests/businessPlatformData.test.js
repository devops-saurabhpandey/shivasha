import test from "node:test";
import assert from "node:assert/strict";
import { buildBusinessMetrics, sanitizeBusinessLead } from "../business/businessPlatformData.js";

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
