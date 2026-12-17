import React from "react";
import { desc } from "drizzle-orm";
import { db, ensureDbInitialized } from "@/db";
import { products } from "@/db/schema";
import { serializeProduct } from "@/lib/store-helpers";
import { StorefrontHome } from "@/components/StorefrontHome";

export const dynamic = "force-dynamic";

export default function HomePage() {
  ensureDbInitialized();
  const rows = db
    .select()
    .from(products)
    .orderBy(desc(products.featured), desc(products.id))
    .all();

  const initialProducts = rows.map(serializeProduct);

  return <StorefrontHome initialProducts={initialProducts} />;
}
