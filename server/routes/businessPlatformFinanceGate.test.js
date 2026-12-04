import test from "node:test";
import assert from "node:assert/strict";
import businessPlatformRouter from "../routes/businessPlatform.js";

function findRoute(path, method) {
  const layer = businessPlatformRouter.stack.find(item =>
    item.route?.path === path && item.route.methods?.[method]
  );
  assert.ok(layer, `Expected ${method.toUpperCase()} ${path} route`);
  return layer.route;
}

function invokeFailClosedHandler(handler) {
  const response = {
    statusCode: 200,
    payload: null,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.payload = body; return this; }
  };
  handler({}, response);
  return response;
}

test("Business Platform router keeps authentication ahead of its routes", () => {
  const authLayer = businessPlatformRouter.stack.find(layer => !layer.route);
  assert.ok(authLayer, "router-level authentication middleware must exist");
  assert.equal(authLayer.handle.name, "requireAuth");
});

test("Finance ledger read is fail-closed until the Shivasha DB gateway is ready", () => {
  const route = findRoute("/finance/ledger", "get");
  const response = invokeFailClosedHandler(route.stack.at(-1).handle);
  assert.equal(response.statusCode, 503);
  assert.equal(response.payload.code, "SHIVASHA_DB_NOT_READY");
  assert.match(response.payload.message, /No finance data was saved/);
});

test("Finance journal write is fail-closed and never falls back to legacy persistence", () => {
  const route = findRoute("/finance/entries", "post");
  const response = invokeFailClosedHandler(route.stack.at(-1).handle);
  assert.equal(response.statusCode, 503);
  assert.equal(response.payload.code, "SHIVASHA_DB_NOT_READY");
  assert.match(response.payload.message, /No finance data was saved/);
});


test("CRM/MIS workflow writes are blocked until the authenticated Shivasha DB adapter is ready", () => {
  const route = findRoute("/workflows/trigger", "post");
  const response = invokeFailClosedHandler(route.stack.at(-1).handle);
  assert.equal(response.statusCode, 503);
  assert.equal(response.payload.code, "SHIVASHA_DB_NOT_READY");
  assert.match(response.payload.message, /Existing legacy records were not changed/);
});

test("CRM/MIS data writes are blocked and do not fall back to MongoDB", () => {
  const route = findRoute("/data", "put");
  const response = invokeFailClosedHandler(route.stack.at(-1).handle);
  assert.equal(response.statusCode, 503);
  assert.equal(response.payload.code, "SHIVASHA_DB_NOT_READY");
  assert.match(response.payload.message, /Existing legacy records were not changed/);
});


test("Business Platform exposes exactly one fail-closed handler for each gated write route", () => {
  for (const [path, method] of [["/finance/entries", "post"], ["/workflows/trigger", "post"], ["/data", "put"]]) {
    const matches = businessPlatformRouter.stack.filter(layer => layer.route?.path === path && layer.route.methods?.[method]);
    assert.equal(matches.length, 1, "Expected exactly one " + method.toUpperCase() + " " + path + " handler");
  }
});
