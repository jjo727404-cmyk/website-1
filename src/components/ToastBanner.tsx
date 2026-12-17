"use client";

import React from "react";
import { Check } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function ToastBanner() {
  const { toastMessage } = useStore();
  if (!toastMessage) return null;

  return (
    <div className="pointer-events-none fixed bottom-24 left-1/2 z-50 -translate-x-1/2 sm:bottom-8">
      <div className="flex items-center gap-2 rounded-full border border-[#C5A059]/40 bg-[#1E1E1E] px-4 py-2.5 text-xs font-medium text-[#FAF8F5] shadow-xl">
        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#C5A059] text-white">
          <Check className="h-2.5 w-2.5" />
        </span>
        <span>{toastMessage}</span>
      </div>
    </div>
  );
}
