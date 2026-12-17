import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db, ensureDbInitialized } from "@/db";
import { orders } from "@/db/schema";
import { serializeOrder } from "@/lib/store-helpers";
import { isAdminAuthorized } from "@/lib/admin-auth";

const VALID_STATUSES = ["Confirmed", "Processing", "Shipped", "Delivered"] as const;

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
    const orderId = Number(id);
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return NextResponse.json({ error: "Invalid order ID." }, { status: 400 });
    }

    const body = await req.json();
    const status = String(body.status ?? "").trim();
    if (!VALID_STATUSES.includes(status as (typeof VALID_STATUSES)[number])) {
      return NextResponse.json({ error: "Invalid order status." }, { status: 400 });
    }

    const updated = db
      .update(orders)
      .set({ status })
      .where(eq(orders.id, orderId))
      .returning()
      .get();

    if (!updated) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({ order: serializeOrder(updated) });
  } catch (error) {
    console.error("PATCH /api/orders/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update order status." },
      { status: 500 }
    );
  }
}
