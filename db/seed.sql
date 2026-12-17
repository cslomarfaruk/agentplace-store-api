BEGIN;

INSERT INTO products (id, sku, name, stock_level) VALUES
  ('PRD-001', 'KB-100', 'Mechanical Keyboard', 24),
  ('PRD-002', 'MS-200', 'Wireless Mouse', 0),
  ('PRD-003', 'MN-300', '27 Inch Monitor', 8),
  ('PRD-004', 'HD-400', 'Noise Cancelling Headphones', 15),
  ('PRD-005', 'CB-500', 'USB-C Cable', 120),
  ('PRD-006', 'LT-600', 'Laptop Stand', 31),
  ('PRD-007', 'WC-700', 'Webcam', 6),
  ('PRD-008', 'SP-800', 'Desk Speaker', 12),
  ('PRD-009', 'CH-900', 'USB-C Charger', 47),
  ('PRD-010', 'BG-1000', 'Laptop Bag', 3)
ON CONFLICT (id) DO UPDATE SET
  sku = EXCLUDED.sku,
  name = EXCLUDED.name,
  stock_level = EXCLUDED.stock_level;

INSERT INTO orders (id, status, total, currency, updated_at) VALUES
  ('ORD-001', 'delivered', 89, 'USD', '2026-12-10T10:00:00.000Z'),
  ('ORD-002', 'shipped', 329, 'USD', '2026-12-15T10:00:00.000Z'),
  ('ORD-003', 'packed', 149, 'USD', '2026-12-16T10:00:00.000Z'),
  ('ORD-004', 'confirmed', 49, 'USD', '2026-12-16T11:00:00.000Z'),
  ('ORD-005', 'pending', 58, 'USD', '2026-12-17T09:00:00.000Z'),
  ('ORD-006', 'cancelled', 39, 'USD', '2026-12-12T10:00:00.000Z'),
  ('ORD-007', 'shipped', 79, 'USD', '2026-12-15T12:00:00.000Z'),
  ('ORD-008', 'delivered', 69, 'USD', '2026-12-09T10:00:00.000Z'),
  ('ORD-009', 'confirmed', 59, 'USD', '2026-12-17T08:00:00.000Z'),
  ('ORD-010', 'pending', 27, 'USD', '2026-12-17T09:30:00.000Z')
ON CONFLICT (id) DO UPDATE SET
  status = EXCLUDED.status,
  total = EXCLUDED.total,
  currency = EXCLUDED.currency,
  updated_at = EXCLUDED.updated_at;

INSERT INTO order_items (order_id, product_id, quantity) VALUES
  ('ORD-001', 'PRD-001', 1),
  ('ORD-002', 'PRD-003', 1),
  ('ORD-002', 'PRD-005', 2),
  ('ORD-003', 'PRD-004', 1),
  ('ORD-004', 'PRD-006', 1),
  ('ORD-005', 'PRD-009', 2),
  ('ORD-006', 'PRD-002', 1),
  ('ORD-007', 'PRD-007', 1),
  ('ORD-008', 'PRD-008', 1),
  ('ORD-009', 'PRD-010', 1),
  ('ORD-010', 'PRD-005', 3)
ON CONFLICT (order_id, product_id) DO UPDATE SET
  quantity = EXCLUDED.quantity;

COMMIT;
