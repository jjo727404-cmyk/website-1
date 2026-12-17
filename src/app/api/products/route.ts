import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db, ensureDbInitialized } from "@/db";
import { products } from "@/db/schema";
import { serializeProduct, slugify } from "@/lib/store-helpers";
import { isAdminAuthorized } from "@/lib/admin-auth";

const VALID_CATEGORIES = ["Chains", "Rings", "Combo Sets", "Gift Boxes"] as const;

export async function GET(req: NextRequest) {
  try {
    ensureDbInitialized();
    const category = req.nextUrl.searchParams.get("category");

    const rows =
      category && category !== "All"
        ? db
            .select()
            .from(products)
            .where(eq(products.category, category))
            .orderBy(desc(products.featured), desc(products.id))
            .all()
        : db
            .select()
            .from(products)
            .orderBy(desc(products.featured), desc(products.id))
            .all();

    return NextResponse.json({
      products: rows.map(serializeProduct),
    });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(
      { error: "Failed to load products." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!isAdminAuthorized(req)) {
      return NextResponse.json(
        { error: "Unauthorized. Invalid admin passcode." },
        { status: 401 }
      );
    }

    ensureDbInitialized();
    const body = await req.json();

    const name = String(body.name ?? "").trim();
    const category = String(body.category ?? "").trim();
    const price = Number(body.price);
    const compareAtPrice =
      body.compareAtPrice !== undefined &&
      body.compareAtPrice !== null &&
      body.compareAtPrice !== ""
        ? Number(body.compareAtPrice)
        : null;
    const materialTag =
      String(body.materialTag ?? "").trim() || "18K Gold-Plated / Anti-Tarnish";
    const description = String(body.description ?? "").trim();
    const careInstructions =
      String(body.careInstructions ?? "").trim() ||
      "Waterproof, sweatproof 18K PVD gold plating over 316L stainless steel. Wipe gently with a soft microfiber cloth after wear.";
    const optionsLabel = String(body.optionsLabel ?? "").trim() || "Size / Length";
    const rawOptions = Array.isArray(body.options)
      ? body.options.map((o: unknown) => String(o).trim()).filter(Boolean)
      : String(body.options ?? "Standard")
          .split(",")
          .map((o) => o.trim())
          .filter(Boolean);
    const imageUrl =
      String(body.imageUrl ?? "").trim() || "/images/aurelia-herringbone-chain.png";
    const stock = Number.isFinite(Number(body.stock))
      ? Math.max(0, Math.floor(Number(body.stock)))
      : 10;
    const featured = Boolean(body.featured);

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Product name is required (at least 2 characters)." },
        { status: 400 }
      );
    }
    if (!VALID_CATEGORIES.includes(category as (typeof VALID_CATEGORIES)[number])) {
      return NextResponse.json(
        { error: "Invalid category. Choose Chains, Rings, Combo Sets, or Gift Boxes." },
        { status: 400 }
      );
    }
    if (!Number.isFinite(price) || price <= 0) {
      return NextResponse.json(
        { error: "Price must be a positive number in INR." },
        { status: 400 }
      );
    }
    if (!description || description.length < 10) {
      return NextResponse.json(
        { error: "Please provide a product description (at least 10 characters)." },
        { status: 400 }
      );
    }

    const baseSlug = slugify(name) || "bella-piece";
    const uniqueSlug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
    const now = new Date().toISOString();

    const inserted = db
      .insert(products)
      .values({
        slug: uniqueSlug,
        name,
        category,
        price: Math.round(price),
        compareAtPrice:
          compareAtPrice && Number.isFinite(compareAtPrice) && compareAtPrice > price
            ? Math.round(compareAtPrice)
            : null,
        materialTag,
        description,
        careInstructions,
        optionsLabel,
        options: JSON.stringify(rawOptions.length > 0 ? rawOptions : ["Standard"]),
        imageUrl,
        stock,
        featured,
        createdAt: now,
      })
      .returning()
      .get();

    return NextResponse.json(
      { product: serializeProduct(inserted) },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/products error:", error);
    return NextResponse.json(
      { error: "Failed to create product." },
      { status: 500 }
    );
  }
}
