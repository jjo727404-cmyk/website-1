"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { CartItem, Product } from "@/types/store";
import { calculateShipping } from "@/lib/store-helpers";

interface StoreContextValue {
  products: Product[];
  isLoadingProducts: boolean;
  refreshProducts: () => Promise<void>;
  cart: CartItem[];
  cartCount: number;
  subtotal: number;
  shippingFee: number;
  total: number;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (
    product: Product,
    selectedOption?: string,
    quantity?: number,
    openDrawer?: boolean
  ) => void;
  updateQuantity: (productId: number, selectedOption: string, delta: number) => void;
  removeFromCart: (productId: number, selectedOption: string) => void;
  clearCart: () => void;
  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;
  openProductById: (productId: number) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_STORAGE_KEY = "bella-adorne-cart-v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [hasHydratedCart, setHasHydratedCart] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const refreshProducts = useCallback(async () => {
    try {
      setIsLoadingProducts(true);
      const res = await fetch("/api/products", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.products)) {
          setProducts(data.products);
        }
      }
    } catch (err) {
      console.error("Error loading products:", err);
    } finally {
      setIsLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    refreshProducts();
  }, [refreshProducts]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setCart(parsed);
        }
      }
    } catch {
      // ignore storage errors
    } finally {
      setHasHydratedCart(true);
    }
  }, []);

  useEffect(() => {
    if (!hasHydratedCart) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart, hasHydratedCart]);

  const addToCart = useCallback(
    (
      product: Product,
      selectedOption?: string,
      quantity = 1,
      openDrawer = true
    ) => {
      if (product.stock <= 0) {
        showToast(`${product.name} is currently out of stock.`);
        return;
      }

      const option = selectedOption || product.options[0] || "Standard";

      setCart((prev) => {
        const existingIndex = prev.findIndex(
          (item) =>
            item.productId === product.id && item.selectedOption === option
        );

        if (existingIndex >= 0) {
          const updated = [...prev];
          const current = updated[existingIndex];
          const nextQty = Math.min(product.stock, current.quantity + quantity);
          updated[existingIndex] = {
            ...current,
            quantity: nextQty,
            price: product.price,
            maxStock: product.stock,
          };
          return updated;
        }

        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            price: product.price,
            materialTag: product.materialTag,
            imageUrl: product.imageUrl,
            selectedOption: option,
            quantity: Math.min(product.stock, Math.max(1, quantity)),
            maxStock: product.stock,
          },
        ];
      });

      showToast(`Added ${product.name} to your bag`);
      if (openDrawer) {
        setIsCartOpen(true);
      }
    },
    [showToast]
  );

  const updateQuantity = useCallback(
    (productId: number, selectedOption: string, delta: number) => {
      setCart((prev) =>
        prev
          .map((item) => {
            if (
              item.productId === productId &&
              item.selectedOption === selectedOption
            ) {
              const nextQty = item.quantity + delta;
              if (nextQty <= 0) return null;
              return {
                ...item,
                quantity: Math.min(item.maxStock, nextQty),
              };
            }
            return item;
          })
          .filter((item): item is CartItem => item !== null)
      );
    },
    []
  );

  const removeFromCart = useCallback(
    (productId: number, selectedOption: string) => {
      setCart((prev) =>
        prev.filter(
          (item) =>
            !(
              item.productId === productId &&
              item.selectedOption === selectedOption
            )
        )
      );
    },
    []
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const openProductById = useCallback(
    (productId: number) => {
      const found = products.find((p) => p.id === productId);
      if (found) {
        setSelectedProduct(found);
      }
    },
    [products]
  );

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const subtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.price * item.quantity, 0),
    [cart]
  );

  const shippingFee = useMemo(() => calculateShipping(subtotal), [subtotal]);
  const total = subtotal + shippingFee;

  const value: StoreContextValue = {
    products,
    isLoadingProducts,
    refreshProducts,
    cart,
    cartCount,
    subtotal,
    shippingFee,
    total,
    isCartOpen,
    openCart: () => setIsCartOpen(true),
    closeCart: () => setIsCartOpen(false),
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    selectedProduct,
    setSelectedProduct,
    openProductById,
    toastMessage,
    showToast,
  };

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside a StoreProvider");
  }
  return ctx;
}
