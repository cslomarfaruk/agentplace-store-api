import { Pool } from "pg";
import { orders, products, type Order, type Product } from "./data.js";

export interface Store {
  getProduct(productId: string): Promise<Product | null>;
  getOrder(orderId: string): Promise<Order | null>;
}

// Used by the tests and for a quick local run without Postgres.
export class SampleStore implements Store {
  constructor(
    private readonly sampleProducts: readonly Product[] = products,
    private readonly sampleOrders: readonly Order[] = orders,
  ) {}

  async getProduct(productId: string): Promise<Product | null> {
    return this.sampleProducts.find((item) => item.id === productId) ?? null;
  }

  async getOrder(orderId: string): Promise<Order | null> {
    return this.sampleOrders.find((item) => item.id === orderId) ?? null;
  }
}

interface ProductRow {
  id: string;
  sku: string;
  name: string;
  stockLevel: number;
}

interface OrderRow {
  id: string;
  status: Order["status"];
  items: Order["items"];
  total: string;
  currency: "USD";
  updatedAt: Date;
}

export class PostgresStore implements Store {
  private readonly pool: Pool;

  constructor(connectionString: string) {
    this.pool = new Pool({ connectionString, max: 5 });
  }

  async getProduct(productId: string): Promise<Product | null> {
    const result = await this.pool.query<ProductRow>(
      `SELECT id, sku, name, stock_level AS "stockLevel"
       FROM products
       WHERE id = $1`,
      [productId],
    );
    return result.rows[0] ?? null;
  }

  async getOrder(orderId: string): Promise<Order | null> {
    const result = await this.pool.query<OrderRow>(
      `SELECT
         o.id,
         o.status,
         COALESCE(
           json_agg(
             json_build_object('productId', i.product_id, 'quantity', i.quantity)
             ORDER BY i.product_id
           ) FILTER (WHERE i.product_id IS NOT NULL),
           '[]'::json
         ) AS items,
         o.total,
         o.currency,
         o.updated_at AS "updatedAt"
       FROM orders o
       LEFT JOIN order_items i ON i.order_id = o.id
       WHERE o.id = $1
       GROUP BY o.id`,
      [orderId],
    );

    const row = result.rows[0];
    if (!row) return null;

    return {
      id: row.id,
      status: row.status,
      items: row.items,
      total: Number(row.total),
      currency: row.currency,
      updatedAt: new Date(row.updatedAt).toISOString(),
    };
  }
}

// Production must use Postgres. Locally, sample data keeps the first run easy.
export function createStore(): Store | null {
  if (process.env.DATABASE_URL) {
    return new PostgresStore(process.env.DATABASE_URL);
  }
  return process.env.NODE_ENV === "production" ? null : new SampleStore();
}
