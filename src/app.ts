import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { timingSafeEqual } from "node:crypto";
import { createStore, type Store } from "./db.js";

export interface AppOptions {
  apiToken?: string;
  store?: Store;
}

const PRODUCT_ID_PATTERN = /^PRD-\d{3}$/;
const ORDER_ID_PATTERN = /^ORD-\d{3}$/;

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(payload),
    "cache-control": "no-store",
  });
  res.end(payload);
}

function sendError(
  res: ServerResponse,
  status: number,
  code: string,
  message: string,
): void {
  sendJson(res, status, { error: { code, message } });
}

function tokensMatch(provided: string, expected: string): boolean {
  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);
  return (
    providedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(providedBuffer, expectedBuffer)
  );
}

function isAuthorized(req: IncomingMessage, expectedToken: string): boolean {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return false;
  const providedToken = header.slice("Bearer ".length).trim();
  return providedToken.length > 0 && tokensMatch(providedToken, expectedToken);
}

const openApiDocument = {
  openapi: "3.0.3",
  info: {
    title: "Agentplace Store API",
    version: "1.0.0",
    description: "Read-only stock and order status API for an Agentplace store agent.",
  },
  paths: {
    "/products/{productId}/stock": {
      get: {
        operationId: "getProductStock",
        summary: "Get stock level for a product",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "productId",
            in: "path",
            required: true,
            schema: { type: "string", pattern: "^PRD-[0-9]{3}$", example: "PRD-001" },
          },
        ],
        responses: {
          "200": { description: "Product stock level" },
          "400": { description: "Invalid product ID" },
          "401": { description: "Missing or invalid bearer token" },
          "404": { description: "Product not found" },
        },
      },
    },
    "/orders/{orderId}/status": {
      get: {
        operationId: "getOrderStatus",
        summary: "Get status for an order",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "orderId",
            in: "path",
            required: true,
            schema: { type: "string", pattern: "^ORD-[0-9]{3}$", example: "ORD-001" },
          },
        ],
        responses: {
          "200": { description: "Order status" },
          "400": { description: "Invalid order ID" },
          "401": { description: "Missing or invalid bearer token" },
          "404": { description: "Order not found" },
        },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer" },
    },
  },
};

export function createRequestHandler(options: AppOptions = {}) {
  const apiToken = options.apiToken ?? process.env.API_TOKEN;
  const store = options.store ?? createStore();

  return async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
    let url: URL;
    try {
      url = new URL(req.url ?? "/", "http://localhost");
    } catch {
      sendError(res, 400, "invalid_url", "The request URL is invalid.");
      return;
    }

    // Accept both /products/... locally and /api/products/... on Vercel.
    const pathname =
      url.pathname.replace(/^\/api(?=\/|$)/, "").replace(/\/+$/, "") || "/";

    if (pathname === "/health") {
      if (req.method !== "GET") {
        res.setHeader("allow", "GET");
        sendError(res, 405, "method_not_allowed", "Only GET is supported.");
        return;
      }
      sendJson(res, 200, { status: "ok" });
      return;
    }

    if (pathname === "/openapi.json") {
      if (req.method !== "GET") {
        res.setHeader("allow", "GET");
        sendError(res, 405, "method_not_allowed", "Only GET is supported.");
        return;
      }
      sendJson(res, 200, openApiDocument);
      return;
    }

    const productMatch = pathname.match(/^\/products\/([^/]+)\/stock$/);
    const orderMatch = pathname.match(/^\/orders\/([^/]+)\/status$/);

    if (!productMatch && !orderMatch) {
      sendError(res, 404, "route_not_found", "Route not found.");
      return;
    }

    if (req.method !== "GET") {
      res.setHeader("allow", "GET");
      sendError(res, 405, "method_not_allowed", "Only GET is supported.");
      return;
    }

    if (!apiToken) {
      sendError(res, 500, "server_misconfigured", "API_TOKEN is not configured.");
      return;
    }

    if (!isAuthorized(req, apiToken)) {
      res.setHeader("www-authenticate", 'Bearer realm="agentplace-store-api"');
      sendError(res, 401, "unauthorized", "A valid bearer token is required.");
      return;
    }

    if (productMatch) {
      const productId = decodeURIComponent(productMatch[1]);
      if (!PRODUCT_ID_PATTERN.test(productId)) {
        sendError(
          res,
          400,
          "invalid_product_id",
          "Product ID must use the format PRD-001.",
        );
        return;
      }

      if (!store) {
        sendError(res, 500, "server_misconfigured", "DATABASE_URL is not configured.");
        return;
      }

      let product;
      try {
        product = await store.getProduct(productId);
      } catch (error) {
        console.error("Product lookup failed", error);
        sendError(res, 500, "database_error", "Could not check stock right now.");
        return;
      }
      if (!product) {
        sendError(res, 404, "product_not_found", `Product ${productId} was not found.`);
        return;
      }

      sendJson(res, 200, {
        productId: product.id,
        sku: product.sku,
        name: product.name,
        stockLevel: product.stockLevel,
        inStock: product.stockLevel > 0,
      });
      return;
    }

    const orderId = decodeURIComponent(orderMatch![1]);
    if (!ORDER_ID_PATTERN.test(orderId)) {
      sendError(res, 400, "invalid_order_id", "Order ID must use the format ORD-001.");
      return;
    }

    if (!store) {
      sendError(res, 500, "server_misconfigured", "DATABASE_URL is not configured.");
      return;
    }

    let order;
    try {
      order = await store.getOrder(orderId);
    } catch (error) {
      console.error("Order lookup failed", error);
      sendError(res, 500, "database_error", "Could not check the order right now.");
      return;
    }
    if (!order) {
      sendError(res, 404, "order_not_found", `Order ${orderId} was not found.`);
      return;
    }

    sendJson(res, 200, {
      orderId: order.id,
      status: order.status,
      items: order.items,
      total: order.total,
      currency: order.currency,
      updatedAt: order.updatedAt,
    });
  };
}

export function createApp(options: AppOptions = {}): Server {
  return createServer(createRequestHandler(options));
}
