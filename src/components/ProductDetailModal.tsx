"use client";

import React, { useEffect, useState } from "react";
import { X, ShieldCheck, Droplets, Sparkles, Check, Minus, Plus } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/store-helpers";

export function ProductDetailModal() {
  const { selectedProduct, setSelectedProduct, addToCart } = useStore();
  const [selectedOption, setSelectedOption] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (selectedProduct) {
      setSelectedOption(selectedProduct.options[0] || "Standard");
      setQuantity(1);
    }
  }, [selectedProduct]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedProduct(null);
    };
    if (selectedProduct) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [selectedProduct, setSelectedProduct]);

  if (!selectedProduct) return null;

  const isOutOfStock = selectedProduct.stock <= 0;
  const isLowStock = selectedProduct.stock > 0 && selectedProduct.stock <= 5;
  const savings =
    selectedProduct.compareAtPrice &&
    selectedProduct.compareAtPrice > selectedProduct.price
      ? selectedProduct.compareAtPrice - selectedProduct.price
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1E1E]/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={selectedProduct.name}
      onClick={() => setSelectedProduct(null)}
    >
      <div
        className="relative grid max-h-[92vh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-2xl border border-[#E5DFD3] bg-[#FAF8F5] shadow-2xl md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setSelectedProduct(null)}
          aria-label="Close product modal"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[#E5DFD3] bg-[#FAF8F5]/90 text-[#1E1E1E] transition hover:border-[#C5A059] hover:text-[#C5A059]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Image Column */}
        <div className="relative aspect-square w-full bg-[#F3EFE8] md:aspect-auto md:min-h-[480px]">
          <img
            src={selectedProduct.imageUrl}
            alt={selectedProduct.name}
            className="h-full w-full object-cover"
          />
          <span className="absolute left-4 top-4 rounded-full border border-[#E5DFD3] bg-[#FAF8F5]/95 px-3 py-1 text-[10px] font-semibold tracking-[0.16em] text-[#5C574F] uppercase">
            {selectedProduct.category}
          </span>
        </div>

        {/* Details Column */}
        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#F3EFE8] px-3 py-1 text-[11px] font-medium text-[#AE8942]">
              <Sparkles className="h-3 w-3" />
              {selectedProduct.materialTag}
            </div>

            <h2 className="font-serif-luxury text-3xl font-semibold text-[#1E1E1E] sm:text-4xl">
              {selectedProduct.name}
            </h2>

            <div className="mt-3 flex flex-wrap items-baseline gap-3">
              <span className="text-2xl font-semibold text-[#1E1E1E]">
                {formatINR(selectedProduct.price)}
              </span>
              {selectedProduct.compareAtPrice &&
                selectedProduct.compareAtPrice > selectedProduct.price && (
                  <span className="text-sm text-[#5C574F] line-through">
                    {formatINR(selectedProduct.compareAtPrice)}
                  </span>
                )}
              {savings > 0 && (
                <span className="rounded-full bg-[#C5A059]/15 px-2.5 py-0.5 text-xs font-medium text-[#AE8942]">
                  Save {formatINR(savings)}
                </span>
              )}
            </div>

            {/* Stock Badge */}
            <div className="mt-3 flex items-center gap-2 text-xs">
              {isOutOfStock ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-red-700">
                  <span className="h-2 w-2 rounded-full bg-red-600" />
                  Out of stock — restocking soon
                </span>
              ) : isLowStock ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-amber-700">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  Only {selectedProduct.stock} left in stock
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 font-medium text-emerald-800">
                  <Check className="h-3.5 w-3.5 text-emerald-700" />
                  In stock ({selectedProduct.stock} ready to ship)
                </span>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#5C574F]">
              {selectedProduct.description}
            </p>

            {/* Option Selector */}
            <div className="mt-6">
              <label className="block text-xs font-semibold tracking-[0.14em] text-[#1E1E1E] uppercase">
                {selectedProduct.optionsLabel}
              </label>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {selectedProduct.options.map((opt) => {
                  const active = selectedOption === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSelectedOption(opt)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                        active
                          ? "border-[#1E1E1E] bg-[#1E1E1E] text-[#FAF8F5]"
                          : "border-[#E5DFD3] bg-white text-[#1E1E1E] hover:border-[#C5A059]"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Care Instructions */}
            <div className="mt-6 rounded-xl border border-[#E5DFD3] bg-[#F3EFE8]/70 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.12em] text-[#1E1E1E] uppercase">
                <Droplets className="h-3.5 w-3.5 text-[#C5A059]" />
                Anti-Tarnish &amp; Care Guide
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5C574F]">
                {selectedProduct.careInstructions}
              </p>
            </div>
          </div>

          {/* Add to Cart Bar */}
          <div className="mt-6 border-t border-[#E5DFD3] pt-5">
            <div className="flex items-center gap-3">
              <div className="flex items-center rounded-full border border-[#E5DFD3] bg-white px-2 py-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={isOutOfStock || quantity <= 1}
                  aria-label="Decrease quantity"
                  className="p-1.5 text-[#5C574F] transition hover:text-[#1E1E1E] disabled:opacity-40"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-7 text-center text-sm font-medium text-[#1E1E1E]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(selectedProduct.stock, q + 1))
                  }
                  disabled={isOutOfStock || quantity >= selectedProduct.stock}
                  aria-label="Increase quantity"
                  className="p-1.5 text-[#5C574F] transition hover:text-[#1E1E1E] disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => {
                  addToCart(selectedProduct, selectedOption, quantity, true);
                  setSelectedProduct(null);
                }}
                className="flex-1 rounded-full bg-[#1E1E1E] px-6 py-3 text-xs font-semibold tracking-[0.15em] text-[#FAF8F5] uppercase transition hover:bg-[#C5A059] disabled:cursor-not-allowed disabled:bg-[#CFC8BC]"
              >
                {isOutOfStock
                  ? "Currently Sold Out"
                  : `Add to Bag · ${formatINR(selectedProduct.price * quantity)}`}
              </button>
            </div>

            <div className="mt-3 flex items-center justify-center gap-4 text-[11px] text-[#5C574F]">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-[#C5A059]" />
                6-Month Color Warranty
              </span>
              <span>·</span>
              <span>7-Day Easy Returns</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
