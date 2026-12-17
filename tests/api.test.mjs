import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createApp } from "../dist/src/app.js";
import { SampleStore } from "../dist/src/db.js";

const TOKEN = "test-token-not-a-real-secret";
let server;
let baseUrl;

before(async () => {
  server = createApp({ apiToken: TOKEN, store: new SampleStore() });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await new Promise((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
});

function get(path, token = TOKEN) {
  const headers = token ? { authorization: `Bearer ${token}` } : {};
  return fetch(`${baseUrl}${path}`, { headers });
}

test("health check does not require authorization", async () => {
  const response = await get("/health", null);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: "ok" });
});

test("existing product returns stock level", async () => {
  const response = await get("/products/PRD-001/stock");
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.productId, "PRD-001");
  assert.equal(body.stockLevel, 24);
  assert.equal(body.inStock, true);
});

test("out of stock product is still a successful response", async () => {
  const response = await get("/api/products/PRD-002/stock");
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.stockLevel, 0);
  assert.equal(body.inStock, false);
});

test("existing order returns status", async () => {
  const response = await get("/orders/ORD-002/status");
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.orderId, "ORD-002");
  assert.equal(body.status, "shipped");
});

test("unknown product returns 404", async () => {
  const response = await get("/products/PRD-999/stock");
  assert.equal(response.status, 404);
  assert.equal((await response.json()).error.code, "product_not_found");
});

test("unknown order returns 404", async () => {
  const response = await get("/orders/ORD-999/status");
  assert.equal(response.status, 404);
  assert.equal((await response.json()).error.code, "order_not_found");
});

test("invalid product ID returns 400", async () => {
  const response = await get("/products/keyboard/stock");
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error.code, "invalid_product_id");
});

test("invalid order ID returns 400", async () => {
  const response = await get("/orders/123/status");
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error.code, "invalid_order_id");
});

test("missing token is refused with 401", async () => {
  const response = await get("/products/PRD-001/stock", null);
  assert.equal(response.status, 401);
  assert.equal((await response.json()).error.code, "unauthorized");
});

test("wrong token is refused with 401", async () => {
  const response = await get("/orders/ORD-001/status", "wrong-token");
  assert.equal(response.status, 401);
  assert.equal((await response.json()).error.code, "unauthorized");
});

test("unsupported method returns 405", async () => {
  const response = await fetch(`${baseUrl}/products/PRD-001/stock`, {
    method: "POST",
    headers: { authorization: `Bearer ${TOKEN}` },
  });
  assert.equal(response.status, 405);
});

test("sample data contains 10 products and 10 orders", async () => {
  for (let i = 1; i <= 10; i += 1) {
    const suffix = String(i).padStart(3, "0");
    assert.equal((await get(`/products/PRD-${suffix}/stock`)).status, 200);
    assert.equal((await get(`/orders/ORD-${suffix}/status`)).status, 200);
  }
});
