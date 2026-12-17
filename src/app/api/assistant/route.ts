import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { db, ensureDbInitialized } from "@/db";
import { products } from "@/db/schema";
import { formatINR, serializeProduct } from "@/lib/store-helpers";
import type { Product } from "@/types/store";

interface HistoryTurn {
  role: "user" | "assistant";
  content: string;
}

function buildSmartMockReply(message: string, catalog: Product[]): {
  reply: string;
  recommendedProductIds: number[];
} {
  const q = message.toLowerCase();
  const inStock = catalog.filter((p) => p.stock > 0);

  // Check for budget like "under 1500", "below ₹2,000", "2500"
  const budgetMatch = q.match(/(?:under|below|within|upto|up to|max|₹|rs\.?)\s*([\d,]+)/i);
  const parsedBudget = budgetMatch
    ? Number(budgetMatch[1].replace(/,/g, ""))
    : null;

  // FAQ: Anti-tarnish / waterproof / care / warranty
  if (
    q.includes("tarnish") ||
    q.includes("waterproof") ||
    q.includes("sweat") ||
    q.includes("shower") ||
    q.includes("care") ||
    q.includes("material") ||
    q.includes("warranty")
  ) {
    const picks = inStock.filter((p) => p.featured).slice(0, 2);
    return {
      reply:
        "Every Bella-Adorne piece is crafted on hypoallergenic 316L surgical-grade stainless steel with thick 18K PVD gold plating — making it 100% waterproof, sweatproof, and anti-tarnish for daily wear.\n\nWe also include a 6-month color warranty and a complimentary microfiber polishing cloth. Wipe gently after wear and store in your linen pouch when not in use. Here are two daily-wear favorites:",
      recommendedProductIds: picks.map((p) => p.id),
    };
  }

  // FAQ: Shipping / delivery / returns
  if (
    q.includes("ship") ||
    q.includes("deliver") ||
    q.includes("return") ||
    q.includes("exchange") ||
    q.includes("cod") ||
    q.includes("payment")
  ) {
    return {
      reply:
        "Orders dispatch within 24–48 hours across India (typical delivery in 3–5 business days). Shipping is complimentary on orders above ₹1,999 (₹99 flat fee below that).\n\nWe accept UPI, Cards, and Cash on Delivery, and offer hassle-free 7-day returns on unworn pieces.",
      recommendedProductIds: [],
    };
  }

  // Category & occasion matching
  let candidates = [...inStock];

  if (parsedBudget && Number.isFinite(parsedBudget) && parsedBudget > 0) {
    const withinBudget = candidates.filter((p) => p.price <= parsedBudget);
    if (withinBudget.length > 0) {
      candidates = withinBudget;
    }
  }

  const wantsGift =
    q.includes("gift") ||
    q.includes("bridesmaid") ||
    q.includes("hamper") ||
    q.includes("birthday") ||
    q.includes("anniversary") ||
    q.includes("box");
  const wantsCombo =
    q.includes("combo") || q.includes("set") || q.includes("layer");
  const wantsChain =
    q.includes("chain") || q.includes("necklace") || q.includes("pendant");
  const wantsRing = q.includes("ring") || q.includes("band") || q.includes("signet");

  let filtered = candidates;
  if (wantsGift) {
    const gifts = candidates.filter((p) => p.category === "Gift Boxes");
    if (gifts.length > 0) filtered = gifts;
  } else if (wantsCombo) {
    const combos = candidates.filter((p) => p.category === "Combo Sets");
    if (combos.length > 0) filtered = combos;
  } else if (wantsChain && !wantsRing) {
    const chains = candidates.filter((p) => p.category === "Chains");
    if (chains.length > 0) filtered = chains;
  } else if (wantsRing && !wantsChain) {
    const rings = candidates.filter((p) => p.category === "Rings");
    if (rings.length > 0) filtered = rings;
  } else if (wantsRing && wantsChain) {
    const combos = candidates.filter((p) => p.category === "Combo Sets");
    if (combos.length > 0) filtered = combos;
  }

  const picks = filtered.slice(0, 3);

  if (picks.length === 0) {
    const fallback = inStock.slice(0, 2);
    return {
      reply:
        "I’d love to style you! Here are two of our signature anti-tarnish bestsellers from the Bella-Adorne atelier. Let me know if you prefer chains, rings, or gift boxes under a specific budget.",
      recommendedProductIds: fallback.map((p) => p.id),
    };
  }

  const budgetNote = parsedBudget ? ` within your ₹${parsedBudget.toLocaleString("en-IN")} budget` : "";
  const summaryLines = picks
    .map((p) => `• ${p.name} (${formatINR(p.price)}) — ${p.materialTag}`)
    .join("\n");

  return {
    reply: `Here are my top Bella-Adorne picks for you${budgetNote}:\n\n${summaryLines}\n\nClick View or Add below any piece to inspect sizing or add it straight to your bag!`,
    recommendedProductIds: picks.map((p) => p.id),
  };
}

export async function POST(req: NextRequest) {
  let message = "";
  try {
    ensureDbInitialized();
    const body = await req.json();
    message = String(body.message ?? "").trim();
    const history: HistoryTurn[] = Array.isArray(body.history)
      ? body.history
      : [];

    if (!message) {
      return NextResponse.json(
        { error: "Message is required." },
        { status: 400 }
      );
    }

    const catalogRows = db.select().from(products).all();
    const catalog = catalogRows.map(serializeProduct);
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
      const mock = buildSmartMockReply(message, catalog);
      return NextResponse.json({
        reply: mock.reply,
        recommendedProductIds: mock.recommendedProductIds,
        mode: "preview",
      });
    }

    const catalogText = catalog
      .map(
        (p) =>
          `[ID:${p.id}] ${p.name} | Category: ${p.category} | Price: ₹${p.price} | Material: ${p.materialTag} | Stock: ${p.stock} | Options: ${p.options.join(", ")} | Description: ${p.description}`
      )
      .join("\n");

    const systemInstruction = `You are Bella, the warm, refined personal jewelry stylist for Bella-Adorne (an Indian minimalist luxury anti-tarnish jewelry & gifting brand).

STORE FACTS:
- Materials: 18K PVD gold-plated over 316L surgical-grade stainless steel (and gold vermeil). Waterproof, sweatproof, hypoallergenic, anti-tarnish with a 6-month color warranty.
- Care: Wipe gently with the complimentary microfiber cloth after wear and store in the linen pouch.
- Shipping: Dispatches in 24-48h across India (3-5 business days delivery). Free shipping above ₹1,999; ₹99 flat shipping below ₹1,999.
- Payments & Returns: UPI, Card, and Cash on Delivery accepted. 7-day easy returns on unworn pieces.

LIVE CATALOG (only recommend items that actually exist here and prefer stock > 0):
${catalogText}

RESPONSE FORMAT:
Always return valid JSON matching this exact shape:
{
  "reply": "Warm, concise stylist answer (2-4 sentences, INR ₹ pricing, helpful guidance).",
  "recommendedProductIds": [1, 4]
}
Only include 0 to 3 most relevant product IDs from the LIVE CATALOG in recommendedProductIds.`;

    const ai = new GoogleGenAI({ apiKey });
    const modelName = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

    const conversationText = [
      ...history
        .slice(-6)
        .map((t) => `${t.role === "user" ? "Customer" : "Bella"}: ${t.content}`),
      `Customer: ${message}`,
    ].join("\n");

    const response = await ai.models.generateContent({
      model: modelName,
      contents: conversationText,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        temperature: 0.5,
      },
    });

    const rawText = response.text?.trim() || "";
    try {
      const parsed = JSON.parse(rawText);
      const validIds = Array.isArray(parsed.recommendedProductIds)
        ? parsed.recommendedProductIds
            .map(Number)
            .filter((id: number) => catalog.some((p) => p.id === id))
            .slice(0, 3)
        : [];

      return NextResponse.json({
        reply:
          typeof parsed.reply === "string" && parsed.reply.trim()
            ? parsed.reply.trim()
            : "I’d be delighted to help you pick a piece from Bella-Adorne!",
        recommendedProductIds: validIds,
        mode: "gemini",
      });
    } catch {
      return NextResponse.json({
        reply: rawText || buildSmartMockReply(message, catalog).reply,
        recommendedProductIds: [],
        mode: "gemini",
      });
    }
  } catch (error) {
    console.error("POST /api/assistant error:", error);
    // Graceful fallback so the chat never breaks during preview
    try {
      const catalog = db.select().from(products).all().map(serializeProduct);
      const fallback = buildSmartMockReply(
        message || "jewelry recommendation",
        catalog
      );
      return NextResponse.json({
        reply: fallback.reply,
        recommendedProductIds: fallback.recommendedProductIds,
        mode: "preview",
      });
    } catch {
      return NextResponse.json(
        { error: "Assistant temporarily unavailable." },
        { status: 500 }
      );
    }
  }
}
