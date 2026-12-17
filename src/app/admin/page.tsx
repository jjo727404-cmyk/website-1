"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Lock,
  Plus,
  Package,
  ClipboardList,
  IndianRupee,
  Trash2,
  Save,
  ArrowLeft,
  LogOut,
  Check,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/store-helpers";
import type { Order, Product } from "@/types/store";

const PASSCODE_STORAGE_KEY = "bella-admin-passcode";

const PRESET_IMAGES = [
  { label: "Herringbone Chain", url: "/images/aurelia-herringbone-chain.jpg" },
  { label: "Figaro Chain", url: "/images/sienna-figaro-chain.jpg" },
  { label: "Pearl Drop Necklace", url: "/images/celeste-pearl-necklace.jpg" },
  { label: "Dome Signet Ring", url: "/images/solenne-dome-ring.jpg" },
  { label: "Twisted Band Ring", url: "/images/vespera-twisted-ring.jpg" },
  { label: "Solitaire Stack Ring", url: "/images/elara-solitaire-ring.jpg" },
  { label: "Layered Duo Set", url: "/images/amara-layered-duo.jpg" },
  { label: "Ring & Chain Set", url: "/images/riviera-ring-chain.jpg" },
  { label: "Signature Hamper", url: "/images/bella-signature-hamper.jpg" },
  { label: "Bridesmaid Box", url: "/images/bridesmaid-gift-box.jpg" },
];

export default function AdminPage() {
  const { products, refreshProducts, showToast } = useStore();

  const [passcode, setPasscode] = useState("");
  const [authInput, setAuthInput] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"inventory" | "orders">(
    "inventory"
  );

  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);

  // Inline edits map: productId -> { price, stock }
  const [edits, setEdits] = useState<
    Record<number, { price: string; stock: string }>
  >({});
  const [savingId, setSavingId] = useState<number | null>(null);

  // New Product Form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] =
    useState<Product["category"]>("Chains");
  const [newPrice, setNewPrice] = useState("");
  const [newComparePrice, setNewComparePrice] = useState("");
  const [newMaterialTag, setNewMaterialTag] = useState(
    "18K Gold-Plated / Anti-Tarnish"
  );
  const [newOptionsLabel, setNewOptionsLabel] = useState("Chain Length");
  const [newOptions, setNewOptions] = useState('16", 18", 20"');
  const [newImageUrl, setNewImageUrl] = useState(
    "/images/aurelia-herringbone-chain.jpg"
  );
  const [newStock, setNewStock] = useState("15");
  const [newDescription, setNewDescription] = useState("");
  const [newFeatured, setNewFeatured] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const fetchOrders = useCallback(async (code: string) => {
    setIsLoadingOrders(true);
    try {
      const res = await fetch("/api/orders", {
        headers: { "x-admin-passcode": code },
        cache: "no-store",
      });
      if (!res.ok) {
        return false;
      }
      const data = await res.json();
      setOrders(Array.isArray(data.orders) ? data.orders : []);
      return true;
    } catch {
      return false;
    } finally {
      setIsLoadingOrders(false);
    }
  }, []);

  useEffect(() => {
    const saved = sessionStorage.getItem(PASSCODE_STORAGE_KEY);
    if (saved) {
      fetchOrders(saved).then((ok) => {
        if (ok) {
          setPasscode(saved);
          setIsUnlocked(true);
        } else {
          sessionStorage.removeItem(PASSCODE_STORAGE_KEY);
        }
      });
    }
  }, [fetchOrders]);

  useEffect(() => {
    const map: Record<number, { price: string; stock: string }> = {};
    for (const p of products) {
      map[p.id] = { price: String(p.price), stock: String(p.stock) };
    }
    setEdits(map);
  }, [products]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const trimmed = authInput.trim();
    if (!trimmed) return;

    const ok = await fetchOrders(trimmed);
    if (!ok) {
      setAuthError("Incorrect admin passcode. Please try again.");
      return;
    }
    sessionStorage.setItem(PASSCODE_STORAGE_KEY, trimmed);
    setPasscode(trimmed);
    setIsUnlocked(true);
  };

  const handleLogout = () => {
    sessionStorage.removeItem(PASSCODE_STORAGE_KEY);
    setPasscode("");
    setAuthInput("");
    setIsUnlocked(false);
  };

  const handleSaveProduct = async (product: Product) => {
    const draft = edits[product.id];
    if (!draft) return;

    const nextPrice = Number(draft.price);
    const nextStock = Number(draft.stock);
    if (!Number.isFinite(nextPrice) || nextPrice <= 0) {
      showToast("Price must be greater than ₹0");
      return;
    }
    if (!Number.isFinite(nextStock) || nextStock < 0) {
      showToast("Stock cannot be negative");
      return;
    }

    setSavingId(product.id);
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-passcode": passcode,
        },
        body: JSON.stringify({
          price: Math.round(nextPrice),
          stock: Math.floor(nextStock),
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        showToast(err.error || "Failed to update product");
        return;
      }

      await refreshProducts();
      showToast(`Updated ${product.name}`);
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    const res = await fetch(`/api/products/${product.id}`, {
      method: "DELETE",
      headers: { "x-admin-passcode": passcode },
    });
    if (res.ok) {
      await refreshProducts();
      showToast(`Removed ${product.name}`);
    } else {
      showToast("Could not delete product");
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setIsCreating(true);

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-passcode": passcode,
        },
        body: JSON.stringify({
          name: newName,
          category: newCategory,
          price: Number(newPrice),
          compareAtPrice: newComparePrice ? Number(newComparePrice) : null,
          materialTag: newMaterialTag,
          optionsLabel: newOptionsLabel,
          options: newOptions
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          imageUrl: newImageUrl,
          stock: Number(newStock),
          description: newDescription,
          featured: newFeatured,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Failed to add product.");
        return;
      }

      await refreshProducts();
      showToast(`Added ${data.product.name} to catalog`);
      setNewName("");
      setNewPrice("");
      setNewComparePrice("");
      setNewDescription("");
      setShowAddForm(false);
    } catch {
      setFormError("Network error while creating product.");
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId: number, status: string) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-passcode": passcode,
      },
      body: JSON.stringify({ status }),
    });

    if (res.ok) {
      const data = await res.json();
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? data.order : o))
      );
      showToast(`Order ${data.order.orderNumber} marked ${status}`);
    }
  };

  const totalStock = useMemo(
    () => products.reduce((sum, p) => sum + p.stock, 0),
    [products]
  );
  const totalRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + o.total, 0),
    [orders]
  );

  if (!isUnlocked) {
    return (
      <div className="mx-auto flex min-h-[72vh] max-w-md items-center px-4 py-12">
        <div className="w-full rounded-3xl border border-[#E5DFD3] bg-white p-8 shadow-lg">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F5EFE2] text-[#C5A059]">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-serif-luxury mt-4 text-center text-3xl font-semibold text-[#1E1E1E]">
            Bella-Adorne Admin
          </h1>
          <p className="mt-1.5 text-center text-xs text-[#5C574F]">
            Manage inventory, pricing, and incoming customer orders.
          </p>

          <form onSubmit={handleUnlock} className="mt-6 space-y-4">
            {authError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                {authError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold tracking-wider text-[#1E1E1E] uppercase">
                Admin Passcode
              </label>
              <input
                type="password"
                required
                value={authInput}
                onChange={(e) => setAuthInput(e.target.value)}
                placeholder="Enter admin passcode"
                className="mt-1.5 w-full rounded-xl border border-[#E5DFD3] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1E1E1E] outline-none focus:border-[#C5A059]"
              />
              <p className="mt-1.5 text-[11px] text-[#5C574F]">
                Default local passcode:{" "}
                <code className="rounded bg-[#F3EFE8] px-1.5 py-0.5 text-[#1E1E1E]">
                  bella-admin-2026
                </code>
              </p>
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-[#1E1E1E] py-3 text-xs font-semibold tracking-[0.16em] text-[#FAF8F5] uppercase transition hover:bg-[#C5A059]"
            >
              Unlock Dashboard
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C574F] hover:text-[#1E1E1E]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E5DFD3] pb-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#AE8942] uppercase">
            Atelier Management
          </p>
          <h1 className="font-serif-luxury mt-1 text-3xl font-semibold text-[#1E1E1E] sm:text-4xl">
            Inventory &amp; Orders Panel
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD3] bg-white px-4 py-2 text-xs font-semibold text-[#1E1E1E] transition hover:border-[#C5A059]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            View Store
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD3] bg-white px-4 py-2 text-xs font-semibold text-[#5C574F] transition hover:border-red-300 hover:text-red-700"
          >
            <LogOut className="h-3.5 w-3.5" />
            Lock
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E5DFD3] bg-white p-5">
          <div className="flex items-center justify-between text-xs text-[#5C574F]">
            <span>Catalog Products</span>
            <Package className="h-4 w-4 text-[#C5A059]" />
          </div>
          <p className="font-serif-luxury mt-2 text-3xl font-semibold text-[#1E1E1E]">
            {products.length}
          </p>
          <p className="mt-1 text-xs text-[#5C574F]">
            {totalStock} total units in stock
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5DFD3] bg-white p-5">
          <div className="flex items-center justify-between text-xs text-[#5C574F]">
            <span>Incoming Orders</span>
            <ClipboardList className="h-4 w-4 text-[#C5A059]" />
          </div>
          <p className="font-serif-luxury mt-2 text-3xl font-semibold text-[#1E1E1E]">
            {orders.length}
          </p>
          <p className="mt-1 text-xs text-[#5C574F]">
            Saved in local SQLite database
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5DFD3] bg-white p-5">
          <div className="flex items-center justify-between text-xs text-[#5C574F]">
            <span>Order Revenue</span>
            <IndianRupee className="h-4 w-4 text-[#C5A059]" />
          </div>
          <p className="font-serif-luxury mt-2 text-3xl font-semibold text-[#1E1E1E]">
            {formatINR(totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-[#5C574F]">
            Across all verified checkouts
          </p>
        </div>
      </div>

      {/* Tabs + Add CTA */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("inventory")}
            className={`rounded-full px-5 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase transition ${
              activeTab === "inventory"
                ? "bg-[#1E1E1E] text-[#FAF8F5]"
                : "border border-[#E5DFD3] bg-white text-[#5C574F] hover:border-[#C5A059]"
            }`}
          >
            Inventory ({products.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("orders");
              fetchOrders(passcode);
            }}
            className={`rounded-full px-5 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase transition ${
              activeTab === "orders"
                ? "bg-[#1E1E1E] text-[#FAF8F5]"
                : "border border-[#E5DFD3] bg-white text-[#5C574F] hover:border-[#C5A059]"
            }`}
          >
            Customer Orders ({orders.length})
          </button>
        </div>

        {activeTab === "inventory" && (
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-2 rounded-full bg-[#C5A059] px-5 py-2.5 text-xs font-semibold tracking-[0.12em] text-white uppercase transition hover:bg-[#AE8942]"
          >
            <Plus className="h-4 w-4" />
            {showAddForm ? "Close Form" : "Add New Product"}
          </button>
        )}
      </div>

      {/* Add Product Form */}
      {activeTab === "inventory" && showAddForm && (
        <form
          onSubmit={handleCreateProduct}
          className="mt-6 rounded-2xl border border-[#C5A059]/50 bg-white p-6 shadow-sm"
        >
          <h2 className="font-serif-luxury text-2xl font-semibold text-[#1E1E1E]">
            Add New Bella-Adorne Product
          </h2>
          {formError && (
            <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
              {formError}
            </div>
          )}

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#1E1E1E]">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g., Lumina Snake Bracelet"
                className="mt-1.5 w-full rounded-xl border border-[#E5DFD3] bg-[#FAF8F5] px-3.5 py-2 text-sm outline-none focus:border-[#C5A059]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#1E1E1E]">
                Category *
              </label>
              <select
                value={newCategory}
                onChange={(e) =>
                  setNewCategory(e.target.value as Product["category"])
                }
                className="mt-1.5 w-full rounded-xl border border-[#E5DFD3] bg-[#FAF8F5] px-3.5 py-2 text-sm outline-none focus:border-[#C5A059]"
              >
                <option value="Chains">Chains</option>
                <option value="Rings">Rings</option>
                <option value="Combo Sets">Combo Sets</option>
                <option value="Gift Boxes">Gift Boxes</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#1E1E1E]">
                Price (₹) *
              </label>
              <input
                type="number"
                min={1}
                required
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                placeholder="1499"
                className="mt-1.5 w-full rounded-xl border border-[#E5DFD3] bg-[#FAF8F5] px-3.5 py-2 text-sm outline-none focus:border-[#C5A059]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#1E1E1E]">
                Compare-at Price (₹)
              </label>
              <input
                type="number"
                min={0}
                value={newComparePrice}
                onChange={(e) => setNewComparePrice(e.target.value)}
                placeholder="1899 (optional)"
                className="mt-1.5 w-full rounded-xl border border-[#E5DFD3] bg-[#FAF8F5] px-3.5 py-2 text-sm outline-none focus:border-[#C5A059]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#1E1E1E]">
                Stock Count *
              </label>
              <input
                type="number"
                min={0}
                required
                value={newStock}
                onChange={(e) => setNewStock(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#E5DFD3] bg-[#FAF8F5] px-3.5 py-2 text-sm outline-none focus:border-[#C5A059]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#1E1E1E]">
                Material Tag
              </label>
              <input
                type="text"
                value={newMaterialTag}
                onChange={(e) => setNewMaterialTag(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#E5DFD3] bg-[#FAF8F5] px-3.5 py-2 text-sm outline-none focus:border-[#C5A059]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#1E1E1E]">
                Options Label
              </label>
              <input
                type="text"
                value={newOptionsLabel}
                onChange={(e) => setNewOptionsLabel(e.target.value)}
                placeholder="Chain Length or Ring Size"
                className="mt-1.5 w-full rounded-xl border border-[#E5DFD3] bg-[#FAF8F5] px-3.5 py-2 text-sm outline-none focus:border-[#C5A059]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#1E1E1E]">
                Options (comma-separated)
              </label>
              <input
                type="text"
                value={newOptions}
                onChange={(e) => setNewOptions(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#E5DFD3] bg-[#FAF8F5] px-3.5 py-2 text-sm outline-none focus:border-[#C5A059]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#1E1E1E]">
                Image URL
              </label>
              <input
                type="text"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#E5DFD3] bg-[#FAF8F5] px-3.5 py-2 text-sm outline-none focus:border-[#C5A059]"
              />
              <select
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#E5DFD3] bg-white px-2.5 py-1 text-[11px] text-[#5C574F]"
              >
                {PRESET_IMAGES.map((img) => (
                  <option key={img.url} value={img.url}>
                    Quick pick: {img.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#1E1E1E]">
              Description *
            </label>
            <textarea
              required
              rows={2}
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Describe the craftsmanship, styling, and finish..."
              className="mt-1.5 w-full rounded-xl border border-[#E5DFD3] bg-[#FAF8F5] px-3.5 py-2 text-sm outline-none focus:border-[#C5A059]"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1E1E1E]">
              <input
                type="checkbox"
                checked={newFeatured}
                onChange={(e) => setNewFeatured(e.target.checked)}
                className="accent-[#C5A059]"
              />
              Mark as Featured Piece
            </label>

            <button
              type="submit"
              disabled={isCreating}
              className="inline-flex items-center gap-2 rounded-full bg-[#1E1E1E] px-6 py-2.5 text-xs font-semibold tracking-[0.14em] text-[#FAF8F5] uppercase transition hover:bg-[#C5A059] disabled:opacity-60"
            >
              <Check className="h-3.5 w-3.5" />
              {isCreating ? "Adding..." : "Save Product"}
            </button>
          </div>
        </form>
      )}

      {/* Inventory Table */}
      {activeTab === "inventory" && (
        <div className="mt-6 overflow-hidden rounded-2xl border border-[#E5DFD3] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E5DFD3] bg-[#F3EFE8]/80 text-[11px] font-semibold tracking-wider text-[#5C574F] uppercase">
                <tr>
                  <th className="px-4 py-3.5">Product</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Price (₹)</th>
                  <th className="px-4 py-3.5">Stock</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DFD3]">
                {products.map((product) => {
                  const draft = edits[product.id] || {
                    price: String(product.price),
                    stock: String(product.stock),
                  };
                  const hasChanges =
                    Number(draft.price) !== product.price ||
                    Number(draft.stock) !== product.stock;

                  return (
                    <tr key={product.id} className="hover:bg-[#FAF8F5]/60">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="h-12 w-12 rounded-lg bg-[#F3EFE8] object-cover"
                          />
                          <div>
                            <p className="font-serif-luxury text-base font-semibold text-[#1E1E1E]">
                              {product.name}
                            </p>
                            <p className="text-[11px] text-[#5C574F]">
                              {product.materialTag}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-[#5C574F]">
                        {product.category}
                      </td>
                      <td className="px-4 py-3.5">
                        <input
                          type="number"
                          min={1}
                          value={draft.price}
                          onChange={(e) =>
                            setEdits((prev) => ({
                              ...prev,
                              [product.id]: {
                                ...draft,
                                price: e.target.value,
                              },
                            }))
                          }
                          aria-label={`Price for ${product.name}`}
                          className="w-24 rounded-lg border border-[#E5DFD3] bg-[#FAF8F5] px-2.5 py-1.5 text-xs font-medium text-[#1E1E1E] outline-none focus:border-[#C5A059]"
                        />
                      </td>
                      <td className="px-4 py-3.5">
                        <input
                          type="number"
                          min={0}
                          value={draft.stock}
                          onChange={(e) =>
                            setEdits((prev) => ({
                              ...prev,
                              [product.id]: {
                                ...draft,
                                stock: e.target.value,
                              },
                            }))
                          }
                          aria-label={`Stock for ${product.name}`}
                          className="w-20 rounded-lg border border-[#E5DFD3] bg-[#FAF8F5] px-2.5 py-1.5 text-xs font-medium text-[#1E1E1E] outline-none focus:border-[#C5A059]"
                        />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            disabled={!hasChanges || savingId === product.id}
                            onClick={() => handleSaveProduct(product)}
                            className="inline-flex items-center gap-1 rounded-full bg-[#1E1E1E] px-3 py-1.5 text-[11px] font-semibold text-[#FAF8F5] transition hover:bg-[#C5A059] disabled:opacity-35"
                          >
                            <Save className="h-3 w-3" />
                            {savingId === product.id ? "Saving" : "Save"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product)}
                            aria-label={`Delete ${product.name}`}
                            className="rounded-full border border-[#E5DFD3] p-1.5 text-[#5C574F] transition hover:border-red-300 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Orders List */}
      {activeTab === "orders" && (
        <div className="mt-6 space-y-4">
          {isLoadingOrders ? (
            <div className="rounded-2xl border border-[#E5DFD3] bg-white p-10 text-center text-sm text-[#5C574F]">
              Loading customer orders...
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-2xl border border-[#E5DFD3] bg-white p-12 text-center">
              <p className="font-serif-luxury text-2xl font-semibold text-[#1E1E1E]">
                No orders yet
              </p>
              <p className="mt-1.5 text-sm text-[#5C574F]">
                When a customer completes checkout on the storefront, their
                order will appear here immediately.
              </p>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-[#E5DFD3] bg-white p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5DFD3] pb-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-serif-luxury text-xl font-semibold text-[#1E1E1E]">
                        {order.orderNumber}
                      </span>
                      <span className="rounded-full bg-[#F5EFE2] px-2.5 py-0.5 text-[11px] font-semibold text-[#AE8942]">
                        {order.paymentMethod}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#5C574F]">
                      Placed on{" "}
                      {new Date(order.createdAt).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <select
                      value={order.status}
                      onChange={(e) =>
                        handleUpdateOrderStatus(order.id, e.target.value)
                      }
                      aria-label={`Order status for ${order.orderNumber}`}
                      className="rounded-full border border-[#E5DFD3] bg-[#FAF8F5] px-3.5 py-1.5 text-xs font-semibold text-[#1E1E1E] outline-none focus:border-[#C5A059]"
                    >
                      <option value="Confirmed">Confirmed</option>
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                    <span className="text-lg font-semibold text-[#1E1E1E]">
                      {formatINR(order.total)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 text-xs md:grid-cols-2">
                  <div>
                    <p className="font-semibold uppercase tracking-wider text-[#5C574F]">
                      Customer &amp; Shipping
                    </p>
                    <p className="mt-1.5 font-medium text-[#1E1E1E]">
                      {order.customerName} · {order.phone}
                    </p>
                    <p className="mt-0.5 text-[#5C574F]">
                      {order.address}
                      {order.city ? `, ${order.city}` : ""}
                      {order.pincode ? ` - ${order.pincode}` : ""}
                    </p>
                  </div>

                  <div>
                    <p className="font-semibold uppercase tracking-wider text-[#5C574F]">
                      Ordered Items
                    </p>
                    <ul className="mt-1.5 space-y-1">
                      {order.items.map((item, idx) => (
                        <li
                          key={`${item.productId}-${idx}`}
                          className="flex justify-between text-[#1E1E1E]"
                        >
                          <span>
                            {item.name} ({item.selectedOption}) ×{" "}
                            {item.quantity}
                          </span>
                          <span className="font-medium">
                            {formatINR(item.price * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
