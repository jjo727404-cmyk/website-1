import { db, ensureDbInitialized } from "./index";
import { products } from "./schema";
import { SEED_PRODUCTS } from "./seed-data";

async function seed() {
  ensureDbInitialized();
  const existing = db.select().from(products).all();
  if (existing.length > 0) {
    console.log(`Database already has ${existing.length} products.`);
    return;
  }

  const now = new Date().toISOString();
  db.insert(products)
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

  console.log(`Seeded ${SEED_PRODUCTS.length} Bella-Adorne products.`);
}

seed().catch((err) => {
  console.error("Failed to seed database:", err);
  process.exit(1);
});
