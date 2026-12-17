"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  MessageCircle,
  X,
  Send,
  Sparkles,
  ShoppingBag,
  Eye,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/store-helpers";
import type { Product } from "@/types/store";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  recommendedProducts?: Product[];
  mode?: "gemini" | "preview";
}

const STARTER_PROMPTS = [
  "Recommend an everyday chain under ₹1,500",
  "Gift box for a bridesmaid?",
  "Are your pieces waterproof & anti-tarnish?",
  "Combo set under ₹2,500",
];

export function AskBellaWidget() {
  const { products, addToCart, setSelectedProduct } = useStore();
  const pathname = usePathname();
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [assistantMode, setAssistantMode] = useState<"gemini" | "preview" | null>(
    null
  );
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Welcome to Bella-Adorne! I’m Bella, your personal jewelry stylist. Tell me the occasion, your style, or your budget in ₹, and I’ll curate the perfect anti-tarnish chains, rings, or gift boxes for you.",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen, isLoading]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory
            .filter((m) => m.id !== "welcome")
            .slice(-8)
            .map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await res.json();
      const ids: number[] = Array.isArray(data.recommendedProductIds)
        ? data.recommendedProductIds
        : [];
      const matchedProducts = ids
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p));

      if (data.mode) {
        setAssistantMode(data.mode);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content:
            data.reply ||
            "I’d love to help you find a timeless piece. Could you share your budget or preferred category?",
          recommendedProducts: matchedProducts,
          mode: data.mode,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content:
            "I had a brief hiccup connecting to the atelier catalog. Please try asking again in a moment!",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewProduct = (product: Product) => {
    setSelectedProduct(product);
    if (pathname !== "/") {
      router.push("/");
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {isOpen && (
        <div className="mb-3 flex h-[520px] max-h-[78vh] w-[calc(100vw-2.5rem)] max-w-[390px] flex-col overflow-hidden rounded-2xl border border-[#E5DFD3] bg-[#FAF8F5] shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#E5DFD3] bg-[#1E1E1E] px-4 py-3.5 text-[#FAF8F5]">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#C5A059] text-white">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-serif-luxury text-lg font-semibold leading-none">
                  Ask Bella
                </h3>
                <p className="mt-0.5 text-[10px] tracking-[0.14em] text-[#D8CFC0] uppercase">
                  {assistantMode === "gemini"
                    ? "Gemini Jewelry Stylist"
                    : "AI Shopping Concierge"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close Ask Bella"
              className="rounded-full p-1 text-[#D8CFC0] transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3.5 overflow-y-auto px-4 py-4"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.role === "user"
                      ? "rounded-br-sm bg-[#1E1E1E] text-[#FAF8F5]"
                      : "rounded-bl-sm border border-[#E5DFD3] bg-white text-[#1E1E1E]"
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.content}</p>
                </div>

                {/* Clickable Product Recommendations */}
                {msg.recommendedProducts && msg.recommendedProducts.length > 0 && (
                  <div className="mt-2 w-[92%] space-y-2">
                    {msg.recommendedProducts.map((product) => (
                      <div
                        key={product.id}
                        className="flex items-center gap-2.5 rounded-xl border border-[#E5DFD3] bg-white p-2 shadow-xs transition hover:border-[#C5A059]"
                      >
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="h-12 w-12 shrink-0 rounded-lg bg-[#F3EFE8] object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-serif-luxury text-sm font-semibold text-[#1E1E1E]">
                            {product.name}
                          </p>
                          <p className="text-[11px] font-medium text-[#AE8942]">
                            {formatINR(product.price)}
                            {product.stock <= 0 ? " · Sold Out" : ""}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleViewProduct(product)}
                            title="View details"
                            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E5DFD3] text-[#5C574F] transition hover:border-[#C5A059] hover:text-[#1E1E1E]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={product.stock <= 0}
                            onClick={() =>
                              addToCart(product, product.options[0], 1, false)
                            }
                            title="Add to bag"
                            className="inline-flex h-7 items-center gap-1 rounded-full bg-[#1E1E1E] px-2.5 text-[10px] font-semibold text-[#FAF8F5] transition hover:bg-[#C5A059] disabled:opacity-40"
                          >
                            <ShoppingBag className="h-3 w-3" />
                            Add
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex items-start">
                <div className="rounded-2xl rounded-bl-sm border border-[#E5DFD3] bg-white px-3.5 py-2.5 text-xs text-[#5C574F]">
                  Bella is curating suggestions...
                </div>
              </div>
            )}

            {/* Starter Quick Prompts */}
            {messages.length === 1 && !isLoading && (
              <div className="pt-1">
                <p className="mb-1.5 text-[10px] font-semibold tracking-wider text-[#5C574F] uppercase">
                  Quick Questions
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="rounded-full border border-[#E5DFD3] bg-[#F3EFE8] px-2.5 py-1 text-[11px] text-[#1E1E1E] transition hover:border-[#C5A059] hover:bg-[#F5EFE2]"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-[#E5DFD3] bg-white px-3 py-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about chains, gifts, or care..."
              className="flex-1 bg-transparent px-1.5 text-xs text-[#1E1E1E] placeholder-[#5C574F]/70 outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1E1E1E] text-[#FAF8F5] transition hover:bg-[#C5A059] disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-label="Toggle Ask Bella AI Assistant"
        className="ml-auto flex items-center gap-2.5 rounded-full border border-[#C5A059]/60 bg-[#1E1E1E] px-5 py-3 text-xs font-semibold tracking-[0.14em] text-[#FAF8F5] uppercase shadow-xl transition hover:border-[#C5A059] hover:bg-[#C5A059]"
      >
        {isOpen ? (
          <>
            <X className="h-4 w-4" />
            <span>Close</span>
          </>
        ) : (
          <>
            <MessageCircle className="h-4 w-4 text-[#C5A059]" />
            <span>Ask Bella</span>
          </>
        )}
      </button>
    </div>
  );
}
