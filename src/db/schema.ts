import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const products = sqliteTable("products", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  price: integer("price").notNull(),
  compareAtPrice: integer("compare_at_price"),
  materialTag: text("material_tag").notNull(),
  description: text("description").notNull(),
  careInstructions: text("care_instructions").notNull(),
  optionsLabel: text("options_label").notNull(),
  options: text("options").notNull(),
  imageUrl: text("image_url").notNull(),
  stock: integer("stock").notNull().default(15),
  featured: integer("featured", { mode: "boolean" }).notNull().default(false),
  createdAt: text("created_at").notNull(),
});

export const orders = sqliteTable("orders", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderNumber: text("order_number").notNull().unique(),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  address: text("address").notNull(),
  city: text("city").notNull().default(""),
  pincode: text("pincode").notNull().default(""),
  paymentMethod: text("payment_method").notNull(),
  itemsJson: text("items_json").notNull(),
  subtotal: integer("subtotal").notNull(),
  shippingFee: integer("shipping_fee").notNull(),
  total: integer("total").notNull(),
  status: text("status").notNull().default("Confirmed"),
  createdAt: text("created_at").notNull(),
});
