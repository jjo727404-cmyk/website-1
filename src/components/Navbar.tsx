"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, Sparkles, ShieldCheck } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function Navbar() {
  const { cartCount, openCart } = useStore();
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5DFD3] bg-[#FAF8F5]/95 backdrop-blur-md">
      {/* Subtle Top Announcement Strip */}
      <div className="bg-[#1E1E1E] px-4 py-1.5 text-center text-[11px] tracking-[0.18em] text-[#FAF8F5] uppercase">
        Waterproof &amp; Anti-Tarnish 18K Gold Jewelry · Complimentary Shipping Above ₹1,999
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="group flex items-center gap-2.5 text-[#1E1E1E]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#C5A059]/60 bg-[#F3EFE8] text-[#C5A059] transition-colors group-hover:bg-[#C5A059] group-hover:text-white">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <span className="font-serif-luxury block text-2xl font-semibold tracking-[0.06em] leading-none">
                Bella-Adorne
              </span>
              <span className="block text-[9px] tracking-[0.26em] text-[#5C574F] uppercase mt-0.5">
                Atelier &amp; Fine Gifting
              </span>
            </div>
          </Link>
        </div>

        <nav className="hidden items-center gap-8 text-xs font-medium tracking-[0.15em] text-[#5C574F] uppercase md:flex">
          <Link
            href="/#collection"
            className="transition-colors hover:text-[#C5A059]"
          >
            Collection
          </Link>
          <Link
            href="/#promise"
            className="transition-colors hover:text-[#C5A059]"
          >
            Anti-Tarnish Promise
          </Link>
          <Link
            href="/#gifting"
            className="transition-colors hover:text-[#C5A059]"
          >
            Gifting
          </Link>
          <Link
            href="/admin"
            className={`inline-flex items-center gap-1.5 transition-colors hover:text-[#C5A059] ${
              isAdmin ? "text-[#C5A059] font-semibold" : ""
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1 rounded-full border border-[#E5DFD3] px-3 py-1.5 text-[11px] font-medium tracking-wider text-[#5C574F] uppercase transition hover:border-[#C5A059] hover:text-[#1E1E1E] md:hidden"
          >
            Admin
          </Link>

          <button
            type="button"
            onClick={openCart}
            aria-label="Open shopping bag"
            className="relative inline-flex items-center gap-2 rounded-full border border-[#1E1E1E] bg-[#1E1E1E] px-4 py-2 text-xs font-medium tracking-[0.12em] text-[#FAF8F5] uppercase transition hover:border-[#C5A059] hover:bg-[#C5A059]"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Bag</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FAF8F5] px-1.5 text-[11px] font-semibold text-[#1E1E1E]">
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
