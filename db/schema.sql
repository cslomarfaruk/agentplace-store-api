CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY CHECK (id ~ '^PRD-[0-9]{3}$'),
  sku TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  stock_level INTEGER NOT NULL CHECK (stock_level >= 0)
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY CHECK (id ~ '^ORD-[0-9]{3}$'),
  status TEXT NOT NULL CHECK (
    status IN ('pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled')
  ),
  total NUMERIC(10, 2) NOT NULL CHECK (total >= 0),
  currency CHAR(3) NOT NULL DEFAULT 'USD',
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS order_items (
  order_id TEXT NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES products (id),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  PRIMARY KEY (order_id, product_id)
);
