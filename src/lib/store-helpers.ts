import type { Product, Order, OrderItemSnapshot, PaymentMethod } from "@/types/store";
import type { products, orders } from "@/db/schema";

export const FREE_SHIPPING_THRESHOLD = 1999;
export const STANDARD_SHIPPING_FEE = 99;

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function calculateShipping(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function serializeProduct(
  row: typeof products.$inferSelect
): Product {
  let parsedOptions: string[] = ["Standard"];
  try {
    const raw = JSON.parse(row.options);
    if (Array.isArray(raw) && raw.length > 0) {
      parsedOptions = raw.map(String);
    }
  } catch {
    parsedOptions = ["Standard"];
  }

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category as Product["category"],
    price: row.price,
    compareAtPrice: row.compareAtPrice ?? null,
    materialTag: row.materialTag,
    description: row.description,
    careInstructions: row.careInstructions,
    optionsLabel: row.optionsLabel,
    options: parsedOptions,
    imageUrl: row.imageUrl,
    stock: row.stock,
    featured: Boolean(row.featured),
    createdAt: row.createdAt,
  };
}

export function serializeOrder(row: typeof orders.$inferSelect): Order {
  let parsedItems: OrderItemSnapshot[] = [];
  try {
    const raw = JSON.parse(row.itemsJson);
    if (Array.isArray(raw)) {
      parsedItems = raw;
    }
  } catch {
    parsedItems = [];
  }

  return {
    id: row.id,
    orderNumber: row.orderNumber,
    customerName: row.customerName,
    phone: row.phone,
    address: row.address,
    city: row.city,
    pincode: row.pincode,
    paymentMethod: row.paymentMethod as PaymentMethod,
    items: parsedItems,
    subtotal: row.subtotal,
    shippingFee: row.shippingFee,
    total: row.total,
    status: row.status,
    createdAt: row.createdAt,
  };
}
