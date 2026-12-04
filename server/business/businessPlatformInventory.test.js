import test from "node:test";
import assert from "node:assert/strict";
import {
  sanitizeInventoryProduct,
  sanitizeProductVariant,
  sanitizeWholesaleTransaction,
  buildStockWholesaleVariantReports
} from "./businessPlatformData.js";

test("sanitizes product and variant masters without accepting malformed records", () => {
  assert.equal(sanitizeInventoryProduct({ name: "  Shirt ", sku: "sh-01", reorderLevel: "5" }).sku, "SH-01");
  assert.equal(sanitizeInventoryProduct({ name: " " }), null);
  const variant = sanitizeProductVariant({ productId: "p1", sku: "sh-01-red-m", size: "M", color: "Red", attributes: { fabric: "Cotton", unsafe: 42 } });
  assert.equal(variant.productId, "p1");
  assert.equal(variant.sku, "SH-01-RED-M");
  assert.deepEqual(variant.attributes, { fabric: "Cotton" });
  assert.equal(sanitizeProductVariant({ productId: "p1", sku: "" }), null);
});

test("sanitizes wholesale totals and rejects invalid quantities/prices", () => {
  const sale = sanitizeWholesaleTransaction({ type: "Sale", quantity: 10, unitPrice: 100, discountAmount: 50, taxAmount: 95, paymentStatus: "Part Paid" });
  assert.equal(sale.totalAmount, 1045);
  assert.equal(sale.channel, "Wholesale");
  assert.equal(sanitizeWholesaleTransaction({ type: "Sale", quantity: 2, unitPrice: 100, paidAmount: 75 }).dueAmount, 125);
  assert.equal(sanitizeWholesaleTransaction({ type: "Sale", quantity: 0, unitPrice: 100 }), null);
  assert.equal(sanitizeWholesaleTransaction({ type: "Retail Sale", quantity: 1, unitPrice: 100 }), null);
});

test("builds reconciled stock, wholesale, outstanding and variant reports", () => {
  const reports = buildStockWholesaleVariantReports({
    products: [{ id: "p1", name: "Shirt", reorderLevel: 3 }],
    variants: [{ id: "v1", productId: "p1", sku: "SH-M" }],
    movements: [
      { variantId: "v1", type: "Purchase", quantity: 12 },
      { variantId: "v1", type: "Reservation", quantity: 3 },
      { variantId: "v1", type: "Delivery", quantity: 2 }
    ],
    wholesaleTransactions: [
      { id: "s1", type: "Sale", variantId: "v1", sku: "SH-M", quantity: 4, totalAmount: 400, costAmount: 240, paymentStatus: "Part Paid" },
      { id: "r1", type: "Sales Return", variantId: "v1", sku: "SH-M", quantity: 1, totalAmount: 100, costAmount: 60, paymentStatus: "Refunded" },
      { id: "p1", type: "Purchase", quantity: 5, totalAmount: 250, paymentStatus: "Unpaid" }
    ]
  });
  assert.equal(reports.stock.totalOnHand, 10);
  assert.equal(reports.stock.totalReserved, 1);
  assert.equal(reports.stock.totalAvailable, 9);
  assert.equal(reports.wholesale.sales, 300);
  assert.equal(reports.wholesale.purchases, 250);
  assert.equal(reports.wholesale.receivable, 400);
  assert.equal(reports.wholesale.payable, 250);
  assert.equal(reports.variants[0].grossProfit, 180);
});

test("does not invent variant gross profit when cost data is incomplete", () => {
  const reports = buildStockWholesaleVariantReports({
    wholesaleTransactions: [{ type: "Sale", sku: "SKU-1", quantity: 2, totalAmount: 500, paymentStatus: "Paid" }]
  });
  assert.equal(reports.variants[0].grossProfit, null);
});
