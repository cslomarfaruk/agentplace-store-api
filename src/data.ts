export interface Product {
  id: string;
  sku: string;
  name: string;
  stockLevel: number;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface Order {
  id: string;
  status: OrderStatus;
  customerName: string;
  items: Array<{ productId: string; quantity: number }>;
  total: number;
  currency: "USD";
  updatedAt: string;
}

export const products: readonly Product[] = [
  { id: "PRD-001", sku: "KB-100", name: "Mechanical Keyboard", stockLevel: 24 },
  { id: "PRD-002", sku: "MS-200", name: "Wireless Mouse", stockLevel: 0 },
  { id: "PRD-003", sku: "MN-300", name: "27 Inch Monitor", stockLevel: 8 },
  { id: "PRD-004", sku: "HD-400", name: "Noise Cancelling Headphones", stockLevel: 15 },
  { id: "PRD-005", sku: "CB-500", name: "USB-C Cable", stockLevel: 120 },
  { id: "PRD-006", sku: "LT-600", name: "Laptop Stand", stockLevel: 31 },
  { id: "PRD-007", sku: "WC-700", name: "Webcam", stockLevel: 6 },
  { id: "PRD-008", sku: "SP-800", name: "Desk Speaker", stockLevel: 12 },
  { id: "PRD-009", sku: "CH-900", name: "USB-C Charger", stockLevel: 47 },
  { id: "PRD-010", sku: "BG-1000", name: "Laptop Bag", stockLevel: 3 },
];

export const orders: readonly Order[] = [
  { id: "ORD-001", status: "delivered", customerName: "Sample Customer 1", items: [{ productId: "PRD-001", quantity: 1 }], total: 89, currency: "USD", updatedAt: "2026-12-10T10:00:00.000Z" },
  { id: "ORD-002", status: "shipped", customerName: "Sample Customer 2", items: [{ productId: "PRD-003", quantity: 1 }, { productId: "PRD-005", quantity: 2 }], total: 329, currency: "USD", updatedAt: "2026-12-15T10:00:00.000Z" },
  { id: "ORD-003", status: "packed", customerName: "Sample Customer 3", items: [{ productId: "PRD-004", quantity: 1 }], total: 149, currency: "USD", updatedAt: "2026-12-16T10:00:00.000Z" },
  { id: "ORD-004", status: "confirmed", customerName: "Sample Customer 4", items: [{ productId: "PRD-006", quantity: 1 }], total: 49, currency: "USD", updatedAt: "2026-12-16T11:00:00.000Z" },
  { id: "ORD-005", status: "pending", customerName: "Sample Customer 5", items: [{ productId: "PRD-009", quantity: 2 }], total: 58, currency: "USD", updatedAt: "2026-12-17T09:00:00.000Z" },
  { id: "ORD-006", status: "cancelled", customerName: "Sample Customer 6", items: [{ productId: "PRD-002", quantity: 1 }], total: 39, currency: "USD", updatedAt: "2026-12-12T10:00:00.000Z" },
  { id: "ORD-007", status: "shipped", customerName: "Sample Customer 7", items: [{ productId: "PRD-007", quantity: 1 }], total: 79, currency: "USD", updatedAt: "2026-12-15T12:00:00.000Z" },
  { id: "ORD-008", status: "delivered", customerName: "Sample Customer 8", items: [{ productId: "PRD-008", quantity: 1 }], total: 69, currency: "USD", updatedAt: "2026-12-09T10:00:00.000Z" },
  { id: "ORD-009", status: "confirmed", customerName: "Sample Customer 9", items: [{ productId: "PRD-010", quantity: 1 }], total: 59, currency: "USD", updatedAt: "2026-12-17T08:00:00.000Z" },
  { id: "ORD-010", status: "pending", customerName: "Sample Customer 10", items: [{ productId: "PRD-005", quantity: 3 }], total: 27, currency: "USD", updatedAt: "2026-12-17T09:30:00.000Z" },
];
