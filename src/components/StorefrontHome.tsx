"use client";

import React, { useMemo, useState } from "react";
import {
  Sparkles,
  Droplets,
  ShieldCheck,
  Gift,
  ShoppingBag,
  ArrowRight,
  Search,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/store-helpers";
import type { Product, ProductCategory } from "@/types/store";

const CATEGORIES: ProductCategory[] = [
  "All",
  "Chains",
  "Rings",
  "Combo Sets",
  "Gift Boxes",
];

type SortOption = "featured" | "price-asc" | "price-desc";

export function StorefrontHome({
  initialProducts,
}: {
  initialProducts: Product[];
}) {
  const { products: contextProducts, addToCart, setSelectedProduct } =
    useStore();

  const catalog = contextProducts.length > 0 ? contextProducts : initialProducts;

  const [activeCategory, setActiveCategory] = useState<ProductCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: catalog.length };
    for (const p of catalog) {
      counts[p.category] = (counts[p.category] || 0) + 1;
    }
    return counts;
  }, [catalog]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = catalog.filter((p) => {
      const matchesCat =
        activeCategory === "All" || p.category === activeCategory;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.materialTag.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [catalog, activeCategory, searchQuery, sortBy]);

  const jumpToCategory = (category: ProductCategory) => {
    setActiveCategory(category);
    const el = document.getElementById("collection");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-[#E5DFD3] bg-[#F3EFE8]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 md:grid-cols-12 md:py-16 lg:px-8 lg:py-20">
          <div className="z-10 md:col-span-6 lg:pr-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#C5A059]/50 bg-[#FAF8F5] px-3.5 py-1 text-[11px] font-semibold tracking-[0.18em] text-[#AE8942] uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              Anti-Tarnish Atelier Collection
            </span>

            <h1 className="font-serif-luxury mt-5 text-4xl font-semibold leading-[1.08] tracking-tight text-[#1E1E1E] sm:text-5xl lg:text-6xl">
              Sculpted Gold for{" "}
              <span className="italic text-[#AE8942]">Everyday Radiance.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5C574F]">
              Discover Bella-Adorne’s waterproof 18K PVD gold-plated chains,
              minimalist rings, and keepsake gift hampers — engineered to resist
              sweat, humidity, and tarnish without losing their quiet glow.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#collection"
                className="inline-flex items-center gap-2 rounded-full bg-[#1E1E1E] px-7 py-3.5 text-xs font-semibold tracking-[0.16em] text-[#FAF8F5] uppercase shadow-sm transition hover:bg-[#C5A059]"
              >
                Shop Collection
                <ArrowRight className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={() => jumpToCategory("Gift Boxes")}
                className="inline-flex items-center gap-2 rounded-full border border-[#1E1E1E]/30 bg-[#FAF8F5] px-6 py-3.5 text-xs font-semibold tracking-[0.16em] text-[#1E1E1E] uppercase transition hover:border-[#C5A059] hover:text-[#AE8942]"
              >
                Curated Gift Boxes
              </button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-[#E5DFD3] pt-6 text-xs text-[#5C574F]">
              <div>
                <span className="block font-serif-luxury text-xl font-semibold text-[#1E1E1E]">
                  316L Steel
                </span>
                Hypoallergenic Core
              </div>
              <div className="h-7 w-px bg-[#E5DFD3]" />
              <div>
                <span className="block font-serif-luxury text-xl font-semibold text-[#1E1E1E]">
                  18K PVD
                </span>
                Sweat &amp; Shower Safe
              </div>
              <div className="h-7 w-px bg-[#E5DFD3]" />
              <div>
                <span className="block font-serif-luxury text-xl font-semibold text-[#1E1E1E]">
                  6 Months
                </span>
                Anti-Tarnish Warranty
              </div>
            </div>
          </div>

          <div className="md:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-[#E5DFD3] bg-[#FAF8F5] shadow-xl">
              <img
                src="/images/hero-bella.jpg"
                alt="Bella-Adorne 18K gold anti-tarnish chains and rings on warm travertine"
                className="aspect-[4/3] w-full object-cover md:aspect-[5/4]"
              />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-2xl border border-[#E5DFD3]/80 bg-[#FAF8F5]/92 px-4 py-3 backdrop-blur-md">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.18em] text-[#AE8942] uppercase">
                    Signature Capsule
                  </p>
                  <p className="font-serif-luxury text-lg font-semibold text-[#1E1E1E]">
                    Chains, Rings &amp; Luxury Hampers
                  </p>
                </div>
                <span className="rounded-full bg-[#1E1E1E] px-3 py-1 text-xs font-medium text-[#FAF8F5]">
                  From ₹899
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Brand Pillars */}
      <section
        id="promise"
        className="border-b border-[#E5DFD3] bg-[#FAF8F5] py-8"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
          {[
            {
              icon: Droplets,
              title: "Waterproof & Sweatproof",
              desc: "Wear in the shower, gym, or coastal humidity.",
            },
            {
              icon: Sparkles,
              title: "18K Brushed Gold PVD",
              desc: "10× thicker vacuum-bonded plating than flash gold.",
            },
            {
              icon: ShieldCheck,
              title: "Skin-Safe 316L Core",
              desc: "Zero nickel, zero green skin, ultra-lightweight.",
            },
            {
              icon: Gift,
              title: "Ready-to-Gift Unboxing",
              desc: "Velvet pouch, polishing cloth & keepsake box.",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="flex items-start gap-3 rounded-2xl border border-[#E5DFD3]/80 bg-white/70 p-4"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F5EFE2] text-[#C5A059]">
                <Icon className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-xs font-semibold text-[#1E1E1E]">{title}</h3>
                <p className="mt-0.5 text-[11px] leading-relaxed text-[#5C574F]">
                  {desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Collection & Filter Section */}
      <section
        id="collection"
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] text-[#AE8942] uppercase">
              Curated Pieces
            </p>
            <h2 className="font-serif-luxury mt-1 text-3xl font-semibold text-[#1E1E1E] sm:text-4xl">
              The Bella-Adorne Collection
            </h2>
          </div>

          {/* Search + Sort */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:w-56 sm:flex-none">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5C574F]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chains, rings..."
                className="w-full rounded-full border border-[#E5DFD3] bg-white py-2 pl-9 pr-4 text-xs text-[#1E1E1E] outline-none transition focus:border-[#C5A059]"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort products"
              className="rounded-full border border-[#E5DFD3] bg-white px-4 py-2 text-xs font-medium text-[#1E1E1E] outline-none transition focus:border-[#C5A059]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-7 flex flex-wrap gap-2.5">
          {CATEGORIES.map((category) => {
            const active = activeCategory === category;
            const count = categoryCounts[category] ?? 0;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold tracking-[0.1em] uppercase transition ${
                  active
                    ? "border-[#1E1E1E] bg-[#1E1E1E] text-[#FAF8F5] shadow-sm"
                    : "border-[#E5DFD3] bg-white text-[#5C574F] hover:border-[#C5A059] hover:text-[#1E1E1E]"
                }`}
              >
                <span>{category}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    active
                      ? "bg-[#C5A059] text-white"
                      : "bg-[#F3EFE8] text-[#5C574F]"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-[#E5DFD3] bg-white p-12 text-center">
            <p className="font-serif-luxury text-2xl font-semibold text-[#1E1E1E]">
              No matching pieces found
            </p>
            <p className="mt-2 text-sm text-[#5C574F]">
              Try clearing your search or switching back to All categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory("All");
                setSearchQuery("");
              }}
              className="mt-5 rounded-full bg-[#1E1E1E] px-6 py-2.5 text-xs font-semibold tracking-[0.14em] text-[#FAF8F5] uppercase hover:bg-[#C5A059]"
            >
              Show All Pieces
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => {
              const outOfStock = product.stock <= 0;
              const discountPct =
                product.compareAtPrice && product.compareAtPrice > product.price
                  ? Math.round(
                      ((product.compareAtPrice - product.price) /
                        product.compareAtPrice) *
                        100
                    )
                  : 0;

              return (
                <article
                  key={product.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#E5DFD3] bg-white transition duration-300 hover:-translate-y-0.5 hover:border-[#C5A059]/70 hover:shadow-lg"
                >
                  {/* Image */}
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(product)}
                    className="relative aspect-square w-full overflow-hidden bg-[#F3EFE8] text-left"
                  >
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded-full border border-[#E5DFD3] bg-[#FAF8F5]/95 px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] text-[#5C574F] uppercase">
                      {product.category}
                    </span>
                    {discountPct > 0 && (
                      <span className="absolute right-3 top-3 rounded-full bg-[#1E1E1E] px-2.5 py-1 text-[10px] font-semibold text-[#FAF8F5]">
                        -{discountPct}%
                      </span>
                    )}
                    {outOfStock && (
                      <div className="absolute inset-0 flex items-center justify-center bg-[#FAF8F5]/75">
                        <span className="rounded-full border border-[#1E1E1E] bg-white px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-[#1E1E1E]">
                          Sold Out
                        </span>
                      </div>
                    )}
                  </button>

                  {/* Body */}
                  <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                    <div>
                      <span className="inline-block rounded-full bg-[#F5EFE2] px-2.5 py-0.5 text-[10px] font-medium text-[#AE8942]">
                        {product.materialTag}
                      </span>

                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="mt-2 block text-left"
                      >
                        <h3 className="font-serif-luxury text-xl font-semibold leading-snug text-[#1E1E1E] transition-colors group-hover:text-[#AE8942]">
                          {product.name}
                        </h3>
                      </button>

                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#5C574F]">
                        {product.description}
                      </p>
                    </div>

                    <div className="mt-4 border-t border-[#E5DFD3]/70 pt-3.5">
                      <div className="flex items-baseline justify-between">
                        <div className="flex items-baseline gap-2">
                          <span className="text-base font-semibold text-[#1E1E1E]">
                            {formatINR(product.price)}
                          </span>
                          {product.compareAtPrice &&
                            product.compareAtPrice > product.price && (
                              <span className="text-xs text-[#5C574F] line-through">
                                {formatINR(product.compareAtPrice)}
                              </span>
                            )}
                        </div>
                        <span className="text-[11px] text-[#5C574F]">
                          {outOfStock
                            ? "Restocking"
                            : `${product.stock} in stock`}
                        </span>
                      </div>

                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          className="rounded-full border border-[#E5DFD3] px-3.5 py-2 text-[11px] font-semibold tracking-wider text-[#1E1E1E] uppercase transition hover:border-[#C5A059]"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          disabled={outOfStock}
                          onClick={() =>
                            addToCart(product, product.options[0], 1, true)
                          }
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#1E1E1E] px-4 py-2 text-[11px] font-semibold tracking-[0.12em] text-[#FAF8F5] uppercase transition hover:bg-[#C5A059] disabled:cursor-not-allowed disabled:bg-[#CFC8BC]"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          {outOfStock ? "Sold Out" : "Add to Cart"}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Curated Gifting Banner */}
      <section
        id="gifting"
        className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 items-center gap-8 overflow-hidden rounded-3xl border border-[#E5DFD3] bg-[#1E1E1E] text-[#FAF8F5] md:grid-cols-12">
          <div className="p-8 sm:p-12 md:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A059]/40 bg-[#C5A059]/10 px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-[#C5A059] uppercase">
              <Gift className="h-3.5 w-3.5" />
              Artisanal Gifting
            </span>
            <h2 className="font-serif-luxury mt-4 text-3xl font-semibold leading-tight sm:text-4xl">
              Gift Boxes Wrapped in Quiet Luxury
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#D8CFC0]">
              Whether it’s a bridesmaid thank-you, birthday milestone, or
              festive surprise, our curated hampers arrive in velvet-lined
              keepsake boxes with anti-tarnish jewelry and scented accents.
            </p>
            <button
              type="button"
              onClick={() => jumpToCategory("Gift Boxes")}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#C5A059] px-6 py-3 text-xs font-semibold tracking-[0.16em] text-[#1E1E1E] uppercase transition hover:bg-[#FAF8F5]"
            >
              Browse Gift Hampers
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <div className="h-full md:col-span-5">
            <img
              src="/images/bella-signature-hamper.jpg"
              alt="The Bella Signature Gift Hamper"
              className="h-full max-h-[360px] w-full object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
