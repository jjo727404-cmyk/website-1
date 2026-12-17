"use client";

import React, { useState } from "react";
import {
  X,
  Trash2,
  Minus,
  Plus,
  ShoppingBag,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Smartphone,
  Banknote,
  Truck,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR, FREE_SHIPPING_THRESHOLD } from "@/lib/store-helpers";
import type { Order, PaymentMethod } from "@/types/store";

type DrawerStep = "cart" | "checkout" | "confirmed";

export function CartDrawer() {
  const {
    cart,
    subtotal,
    shippingFee,
    total,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    refreshProducts,
  } = useStore();

  const [step, setStep] = useState<DrawerStep>("cart");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("UPI");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  if (!isCartOpen) return null;

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const freeShippingProgress = Math.min(
    100,
    Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  const handleClose = () => {
    closeCart();
    if (step === "confirmed") {
      setStep("cart");
      setConfirmedOrder(null);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (customerName.trim().length < 2) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (phone.replace(/\D/g, "").length < 10) {
      setErrorMsg("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (address.trim().length < 8) {
      setErrorMsg("Please enter your complete delivery address.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city: city.trim(),
          pincode: pincode.trim(),
          paymentMethod,
          items: cart.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            selectedOption: item.selectedOption,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to complete checkout. Please check your details.");
        return;
      }

      setConfirmedOrder(data.order);
      clearCart();
      setStep("confirmed");
      refreshProducts();
    } catch {
      setErrorMsg("Network error while placing your order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1E1E1E]/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={handleClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-[#E5DFD3] bg-[#FAF8F5] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5DFD3] px-6 py-4">
          <div className="flex items-center gap-2.5">
            {step === "checkout" && (
              <button
                type="button"
                onClick={() => {
                  setStep("cart");
                  setErrorMsg(null);
                }}
                aria-label="Back to bag"
                className="rounded-full p-1 text-[#5C574F] hover:bg-[#F3EFE8] hover:text-[#1E1E1E]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <h2 className="font-serif-luxury text-2xl font-semibold text-[#1E1E1E]">
              {step === "cart" && "Your Jewelry Bag"}
              {step === "checkout" && "Express Checkout"}
              {step === "confirmed" && "Order Confirmed"}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close drawer"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5DFD3] text-[#5C574F] transition hover:border-[#C5A059] hover:text-[#1E1E1E]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free Shipping Bar (when in cart) */}
        {step === "cart" && cart.length > 0 && (
          <div className="border-b border-[#E5DFD3] bg-[#F3EFE8]/70 px-6 py-3">
            <div className="flex items-center gap-2 text-xs text-[#5C574F]">
              <Truck className="h-3.5 w-3.5 text-[#C5A059]" />
              {remainingForFreeShipping === 0 ? (
                <span className="font-medium text-[#1E1E1E]">
                  You unlocked complimentary insured shipping!
                </span>
              ) : (
                <span>
                  Add{" "}
                  <strong className="text-[#1E1E1E]">
                    {formatINR(remainingForFreeShipping)}
                  </strong>{" "}
                  more for complimentary shipping
                </span>
              )}
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E5DFD3]">
              <div
                className="h-full rounded-full bg-[#C5A059] transition-all duration-300"
                style={{ width: `${freeShippingProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === "cart" && (
            <>
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#E5DFD3] bg-[#F3EFE8] text-[#C5A059]">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <h3 className="font-serif-luxury mt-4 text-2xl font-semibold text-[#1E1E1E]">
                    Your bag is empty
                  </h3>
                  <p className="mt-2 max-w-xs text-sm text-[#5C574F]">
                    Explore our 18K anti-tarnish chains, rings, and curated gift
                    hampers designed for everyday radiance.
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-6 rounded-full bg-[#1E1E1E] px-6 py-2.5 text-xs font-semibold tracking-[0.14em] text-[#FAF8F5] uppercase transition hover:bg-[#C5A059]"
                  >
                    Explore Collection
                  </button>
                </div>
              ) : (
                <ul className="space-y-4">
                  {cart.map((item) => (
                    <li
                      key={`${item.productId}-${item.selectedOption}`}
                      className="flex gap-4 rounded-xl border border-[#E5DFD3] bg-white p-3.5"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-20 w-20 shrink-0 rounded-lg bg-[#F3EFE8] object-cover"
                      />
                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="font-serif-luxury text-lg font-semibold leading-tight text-[#1E1E1E]">
                              {item.name}
                            </h4>
                            <p className="mt-0.5 text-[11px] text-[#5C574F]">
                              {item.selectedOption}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              removeFromCart(item.productId, item.selectedOption)
                            }
                            aria-label={`Remove ${item.name}`}
                            className="text-[#5C574F] transition hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full border border-[#E5DFD3] bg-[#FAF8F5] px-1.5 py-0.5">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.selectedOption,
                                  -1
                                )
                              }
                              aria-label="Decrease quantity"
                              className="p-1 text-[#5C574F] hover:text-[#1E1E1E]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="min-w-6 text-center text-xs font-semibold text-[#1E1E1E]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.selectedOption,
                                  1
                                )
                              }
                              disabled={item.quantity >= item.maxStock}
                              aria-label="Increase quantity"
                              className="p-1 text-[#5C574F] hover:text-[#1E1E1E] disabled:opacity-40"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <span className="text-sm font-semibold text-[#1E1E1E]">
                            {formatINR(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}

          {step === "checkout" && (
            <form
              id="bella-checkout-form"
              onSubmit={handlePlaceOrder}
              className="space-y-4"
            >
              {errorMsg && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold tracking-wider text-[#1E1E1E] uppercase">
                  Customer Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Aanya Sharma"
                  className="mt-1.5 w-full rounded-xl border border-[#E5DFD3] bg-white px-3.5 py-2.5 text-sm text-[#1E1E1E] outline-none transition focus:border-[#C5A059]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold tracking-wider text-[#1E1E1E] uppercase">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="mt-1.5 w-full rounded-xl border border-[#E5DFD3] bg-white px-3.5 py-2.5 text-sm text-[#1E1E1E] outline-none transition focus:border-[#C5A059]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold tracking-wider text-[#1E1E1E] uppercase">
                  Shipping Address *
                </label>
                <textarea
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House/Flat No., Street, Landmark"
                  className="mt-1.5 w-full rounded-xl border border-[#E5DFD3] bg-white px-3.5 py-2.5 text-sm text-[#1E1E1E] outline-none transition focus:border-[#C5A059]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold tracking-wider text-[#1E1E1E] uppercase">
                    City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Mumbai"
                    className="mt-1.5 w-full rounded-xl border border-[#E5DFD3] bg-white px-3.5 py-2.5 text-sm text-[#1E1E1E] outline-none transition focus:border-[#C5A059]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold tracking-wider text-[#1E1E1E] uppercase">
                    Pincode
                  </label>
                  <input
                    type="text"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="400001"
                    className="mt-1.5 w-full rounded-xl border border-[#E5DFD3] bg-white px-3.5 py-2.5 text-sm text-[#1E1E1E] outline-none transition focus:border-[#C5A059]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold tracking-wider text-[#1E1E1E] uppercase">
                  Payment Method *
                </label>
                <div className="mt-2 grid grid-cols-1 gap-2">
                  {(
                    [
                      {
                        id: "UPI" as const,
                        label: "UPI (GPay / PhonePe / Paytm)",
                        icon: Smartphone,
                      },
                      {
                        id: "Card" as const,
                        label: "Credit / Debit Card",
                        icon: CreditCard,
                      },
                      {
                        id: "Cash on Delivery" as const,
                        label: "Cash on Delivery (COD)",
                        icon: Banknote,
                      },
                    ] as const
                  ).map(({ id, label, icon: Icon }) => {
                    const active = paymentMethod === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setPaymentMethod(id)}
                        className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${
                          active
                            ? "border-[#C5A059] bg-[#F5EFE2] font-medium text-[#1E1E1E]"
                            : "border-[#E5DFD3] bg-white text-[#5C574F] hover:border-[#C5A059]/60"
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 ${
                            active ? "text-[#C5A059]" : "text-[#5C574F]"
                          }`}
                        />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Mini Order Review */}
              <div className="rounded-xl border border-[#E5DFD3] bg-[#F3EFE8]/70 p-4 text-xs">
                <div className="flex justify-between text-[#5C574F]">
                  <span>Items ({cart.reduce((s, i) => s + i.quantity, 0)})</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
                <div className="mt-1.5 flex justify-between text-[#5C574F]">
                  <span>Insured Shipping</span>
                  <span>
                    {shippingFee === 0 ? "Complimentary" : formatINR(shippingFee)}
                  </span>
                </div>
                <div className="mt-2.5 flex justify-between border-t border-[#E5DFD3] pt-2.5 text-sm font-semibold text-[#1E1E1E]">
                  <span>Total Payable</span>
                  <span>{formatINR(total)}</span>
                </div>
              </div>
            </form>
          )}

          {step === "confirmed" && confirmedOrder && (
            <div className="space-y-5 py-4">
              <div className="rounded-2xl border border-[#C5A059]/40 bg-[#F5EFE2] p-6 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#C5A059] text-white">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <p className="mt-3 text-[11px] font-semibold tracking-[0.2em] text-[#AE8942] uppercase">
                  Thank You for Shopping Bella-Adorne
                </p>
                <h3 className="font-serif-luxury mt-1 text-2xl font-semibold text-[#1E1E1E]">
                  Order {confirmedOrder.orderNumber}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#5C574F]">
                  We&apos;ve received your order and will dispatch your anti-tarnish
                  pieces within 24–48 hours with complimentary gift packaging.
                </p>
              </div>

              <div className="rounded-xl border border-[#E5DFD3] bg-white p-4 text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-[#5C574F]">Customer</span>
                  <span className="font-medium text-[#1E1E1E]">
                    {confirmedOrder.customerName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C574F]">Phone</span>
                  <span className="font-medium text-[#1E1E1E]">
                    {confirmedOrder.phone}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C574F]">Payment</span>
                  <span className="font-medium text-[#1E1E1E]">
                    {confirmedOrder.paymentMethod}
                  </span>
                </div>
                <div className="border-t border-[#E5DFD3] pt-2">
                  <span className="text-[#5C574F]">Delivery Address</span>
                  <p className="mt-0.5 font-medium text-[#1E1E1E]">
                    {confirmedOrder.address}
                    {confirmedOrder.city ? `, ${confirmedOrder.city}` : ""}
                    {confirmedOrder.pincode ? ` - ${confirmedOrder.pincode}` : ""}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[#E5DFD3] bg-white p-4 text-xs space-y-2">
                <p className="font-semibold tracking-wider text-[#1E1E1E] uppercase">
                  Items Ordered
                </p>
                {confirmedOrder.items.map((item, idx) => (
                  <div
                    key={`${item.productId}-${idx}`}
                    className="flex justify-between text-[#5C574F]"
                  >
                    <span>
                      {item.name} ({item.selectedOption}) × {item.quantity}
                    </span>
                    <span className="font-medium text-[#1E1E1E]">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between border-t border-[#E5DFD3] pt-2 text-sm font-semibold text-[#1E1E1E]">
                  <span>Total Paid</span>
                  <span>{formatINR(confirmedOrder.total)}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {step === "cart" && cart.length > 0 && (
          <div className="border-t border-[#E5DFD3] bg-white px-6 py-5">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#5C574F]">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#5C574F]">
                <span>Shipping</span>
                <span>
                  {shippingFee === 0 ? (
                    <span className="font-medium text-emerald-700">Free</span>
                  ) : (
                    formatINR(shippingFee)
                  )}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E5DFD3] pt-2.5 text-base font-semibold text-[#1E1E1E]">
                <span>Total</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setStep("checkout")}
              className="mt-4 w-full rounded-full bg-[#1E1E1E] py-3.5 text-xs font-semibold tracking-[0.16em] text-[#FAF8F5] uppercase transition hover:bg-[#C5A059]"
            >
              Proceed to Checkout · {formatINR(total)}
            </button>
          </div>
        )}

        {step === "checkout" && (
          <div className="border-t border-[#E5DFD3] bg-white px-6 py-4">
            <button
              type="submit"
              form="bella-checkout-form"
              disabled={isSubmitting}
              className="w-full rounded-full bg-[#1E1E1E] py-3.5 text-xs font-semibold tracking-[0.16em] text-[#FAF8F5] uppercase transition hover:bg-[#C5A059] disabled:opacity-60"
            >
              {isSubmitting
                ? "Confirming Your Order..."
                : `Confirm Order · ${formatINR(total)}`}
            </button>
          </div>
        )}

        {step === "confirmed" && (
          <div className="border-t border-[#E5DFD3] bg-white px-6 py-4">
            <button
              type="button"
              onClick={handleClose}
              className="w-full rounded-full bg-[#1E1E1E] py-3 text-xs font-semibold tracking-[0.16em] text-[#FAF8F5] uppercase transition hover:bg-[#C5A059]"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
