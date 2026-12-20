import path from "path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { count } from "drizzle-orm";
import * as schema from "./schema";
import { SEED_PRODUCTS } from "./seed-data";

const dbFilePath = process.env.DATABASE_PATH
  ? path.resolve(process.cwd(), process.env.DATABASE_PATH)
  : process.env.VERCEL
    ? "/tmp/bella-adorne.db"
    : path.join(process.cwd(), "bella-adorne.db");

declare global {
  // eslint-disable-next-line no-var
  var __bellaSqlite: Database.Database | undefined;
  // eslint-disable-next-line no-var
  var __bellaDbInitialized: boolean | undefined;
}

function getSqliteInstance() {
  if (!global.__bellaSqlite) {
    try {
      global.__bellaSqlite = new Database(dbFilePath);
      try {
        global.__bellaSqlite.pragma("journal_mode = WAL");
      } catch {
        // Fallback if WAL is unsupported on the host filesystem
      }
    } catch {
      global.__bellaSqlite = new Database(":memory:");
    }
  }
  return global.__bellaSqlite;
}

export const sqlite = getSqliteInstance();
export const db = drizzle(sqlite, { schema });

export function ensureDbInitialized() {
  if (global.__bellaDbInitialized) return;

  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price INTEGER NOT NULL,
      compare_at_price INTEGER,
      material_tag TEXT NOT NULL,
      description TEXT NOT NULL,
      care_instructions TEXT NOT NULL,
      options_label TEXT NOT NULL,
      options TEXT NOT NULL,
      image_url TEXT NOT NULL,
      stock INTEGER NOT NULL DEFAULT 15,
      featured INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL,
      city TEXT NOT NULL DEFAULT '',
      pincode TEXT NOT NULL DEFAULT '',
      payment_method TEXT NOT NULL,
      items_json TEXT NOT NULL,
      subtotal INTEGER NOT NULL,
      shipping_fee INTEGER NOT NULL,
      total INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'Confirmed',
      created_at TEXT NOT NULL
    );
  `);

  const [{ total }] = db.select({ total: count() }).from(schema.products).all();
  if (total === 0) {
    const now = new Date().toISOString();
    db.insert(schema.products)
      .values(
        SEED_PRODUCTS.map((item) => ({
          slug: item.slug,
          name: item.name,
          category: item.category,
          price: item.price,
          compareAtPrice: item.compareAtPrice,
          materialTag: item.materialTag,
          description: item.description,
          careInstructions: item.careInstructions,
          optionsLabel: item.optionsLabel,
          options: JSON.stringify(item.options),
          imageUrl: item.imageUrl,
          stock: item.stock,
          featured: item.featured,
          createdAt: now,
        }))
      )
      .run();
  }

  global.__bellaDbInitialized = true;
}
