import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db, sqlite, ensureDbInitialized } from "@/db";
import { orders, products } from "@/db/schema";
import { calculateShipping, serializeOrder } from "@/lib/store-helpers";
import { isAdminAuthorized } from "@/lib/admin-auth";
import type { OrderItemSnapshot, PaymentMethod } from "@/types/store";

const VALID_PAYMENT_METHODS: PaymentMethod[] = ["UPI", "Card", "Cash on Delivery"];

export async function GET(req: NextRequest) {
  try {
    if (!isAdminAuthorized(req)) {
      return NextResponse.json(
        { error: "Unauthorized. Invalid admin passcode." },
        { status: 401 }
      );
    }

    ensureDbInitialized();
    const rows = db.select().from(orders).orderBy(desc(orders.id)).all();
    return NextResponse.json({
      orders: rows.map(serializeOrder),
    });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    ensureDbInitialized();
    const body = await req.json();

    const customerName = String(body.customerName ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const address = String(body.address ?? "").trim();
    const city = String(body.city ?? "").trim();
    const pincode = String(body.pincode ?? "").trim();
    const paymentMethod = String(body.paymentMethod ?? "").trim() as PaymentMethod;
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (customerName.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }

    const digitsOnlyPhone = phone.replace(/\D/g, "");
    if (digitsOnlyPhone.length < 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit phone number." },
        { status: 400 }
      );
    }

    if (address.length < 8) {
      return NextResponse.json(
        { error: "Please enter a complete shipping address." },
        { status: 400 }
      );
    }

    if (!VALID_PAYMENT_METHODS.includes(paymentMethod)) {
      return NextResponse.json(
        { error: "Please select a valid payment method (UPI, Card, or Cash on Delivery)." },
        { status: 400 }
      );
    }

    if (rawItems.length === 0) {
      return NextResponse.json(
        { error: "Your cart is empty." },
        { status: 400 }
      );
    }

    const createdOrder = sqlite.transaction(() => {
      const verifiedItems: OrderItemSnapshot[] = [];
      let subtotal = 0;

      for (const item of rawItems) {
        const productId = Number(item.productId);
        const quantity = Math.floor(Number(item.quantity));
        const selectedOption = String(item.selectedOption ?? "Standard").trim();

        if (!Number.isInteger(productId) || quantity <= 0) {
          throw new Error("INVALID_ITEM");
        }

        const dbProduct = db
          .select()
          .from(products)
          .where(eq(products.id, productId))
          .get();

        if (!dbProduct) {
          throw new Error(`PRODUCT_NOT_FOUND:${productId}`);
        }

        if (dbProduct.stock < quantity) {
          throw new Error(`INSUFFICIENT_STOCK:${dbProduct.name}:${dbProduct.stock}`);
        }

        db.update(products)
          .set({ stock: dbProduct.stock - quantity })
          .where(eq(products.id, productId))
          .run();

        subtotal += dbProduct.price * quantity;
        verifiedItems.push({
          productId: dbProduct.id,
          name: dbProduct.name,
          price: dbProduct.price,
          quantity,
          selectedOption,
          imageUrl: dbProduct.imageUrl,
        });
      }

      const shippingFee = calculateShipping(subtotal);
      const total = subtotal + shippingFee;
      const randomCode = Math.floor(1000 + Math.random() * 9000);
      const orderNumber = `BA-${new Date().getFullYear()}-${randomCode}`;
      const now = new Date().toISOString();

      return db
        .insert(orders)
        .values({
          orderNumber,
          customerName,
          phone,
          address,
          city,
          pincode,
          paymentMethod,
          itemsJson: JSON.stringify(verifiedItems),
          subtotal,
          shippingFee,
          total,
          status: "Confirmed",
          createdAt: now,
        })
        .returning()
        .get();
    })();

    return NextResponse.json(
      { order: serializeOrder(createdOrder) },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.startsWith("INSUFFICIENT_STOCK:")) {
      const [, name, available] = message.split(":");
      return NextResponse.json(
        { error: `Only ${available} unit(s) left in stock for ${name}.` },
        { status: 400 }
      );
    }
    if (message.startsWith("PRODUCT_NOT_FOUND:") || message === "INVALID_ITEM") {
      return NextResponse.json(
        { error: "One or more items in your cart are no longer available." },
        { status: 400 }
      );
    }
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { error: "Failed to place your order. Please try again." },
      { status: 500 }
    );
  }
}
