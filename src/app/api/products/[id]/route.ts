import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db, ensureDbInitialized } from "@/db";
import { products } from "@/db/schema";
import { serializeProduct } from "@/lib/store-helpers";
import { isAdminAuthorized } from "@/lib/admin-auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!isAdminAuthorized(req)) {
      return NextResponse.json(
        { error: "Unauthorized. Invalid admin passcode." },
        { status: 401 }
      );
    }

    ensureDbInitialized();
    const { id } = await context.params;
    const productId = Number(id);
    if (!Number.isInteger(productId) || productId <= 0) {
      return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
    }

    const existing = db
      .select()
      .from(products)
      .where(eq(products.id, productId))
      .get();

    if (!existing) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const body = await req.json();
    const updates: Partial<typeof products.$inferInsert> = {};

    if (body.name !== undefined) {
      const name = String(body.name).trim();
      if (name.length < 2) {
        return NextResponse.json({ error: "Name too short." }, { status: 400 });
      }
      updates.name = name;
    }

    if (body.price !== undefined) {
      const price = Number(body.price);
      if (!Number.isFinite(price) || price <= 0) {
        return NextResponse.json({ error: "Price must be > 0." }, { status: 400 });
      }
      updates.price = Math.round(price);
    }

    if (body.stock !== undefined) {
      const stock = Number(body.stock);
      if (!Number.isFinite(stock) || stock < 0) {
        return NextResponse.json({ error: "Stock must be >= 0." }, { status: 400 });
      }
      updates.stock = Math.floor(stock);
    }

    if (body.description !== undefined) {
      updates.description = String(body.description).trim();
    }

    if (body.materialTag !== undefined) {
      updates.materialTag = String(body.materialTag).trim();
    }

    if (body.imageUrl !== undefined) {
      updates.imageUrl = String(body.imageUrl).trim();
    }

    if (body.featured !== undefined) {
      updates.featured = Boolean(body.featured);
    }

    const updated = db
      .update(products)
      .set(updates)
      .where(eq(products.id, productId))
      .returning()
      .get();

    return NextResponse.json({ product: serializeProduct(updated) });
  } catch (error) {
    console.error("PATCH /api/products/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update product." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!isAdminAuthorized(req)) {
      return NextResponse.json(
        { error: "Unauthorized. Invalid admin passcode." },
        { status: 401 }
      );
    }

    ensureDbInitialized();
    const { id } = await context.params;
    const productId = Number(id);
    if (!Number.isInteger(productId) || productId <= 0) {
      return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
    }

    const deleted = db
      .delete(products)
      .where(eq(products.id, productId))
      .returning()
      .get();

    if (!deleted) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, id: productId });
  } catch (error) {
    console.error("DELETE /api/products/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete product." },
      { status: 500 }
    );
  }
}
