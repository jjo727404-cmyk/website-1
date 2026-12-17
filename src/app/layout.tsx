import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "@/components/CartDrawer";
import { ProductDetailModal } from "@/components/ProductDetailModal";
import { AskBellaWidget } from "@/components/AskBellaWidget";
import { ToastBanner } from "@/components/ToastBanner";

export const metadata: Metadata = {
  title: "Bella-Adorne | Anti-Tarnish 18K Gold Jewelry & Luxury Gifting",
  description:
    "Minimalist luxury chains, rings, combo sets, and curated gift boxes. Crafted on waterproof, anti-tarnish 18K PVD gold-plated 316L stainless steel.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-[#FAF8F5] text-[#1E1E1E] antialiased">
        <StoreProvider>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <footer className="border-t border-[#E5DFD3] bg-[#F3EFE8]/70">
              <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
                <div className="md:col-span-2">
                  <p className="font-serif-luxury text-2xl font-semibold tracking-wide text-[#1E1E1E]">
                    Bella-Adorne
                  </p>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-[#5C574F]">
                    Modern, waterproof 18K gold-plated demi-fine jewelry and
                    thoughtful gift hampers crafted for effortless everyday
                    luxury.
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold tracking-[0.16em] text-[#1E1E1E] uppercase">
                    Atelier
                  </h4>
                  <ul className="mt-3 space-y-2 text-sm text-[#5C574F]">
                    <li>
                      <Link href="/#collection" className="hover:text-[#C5A059]">
                        Shop Collection
                      </Link>
                    </li>
                    <li>
                      <Link href="/#promise" className="hover:text-[#C5A059]">
                        Anti-Tarnish Promise
                      </Link>
                    </li>
                    <li>
                      <Link href="/#gifting" className="hover:text-[#C5A059]">
                        Luxury Gift Boxes
                      </Link>
                    </li>
                    <li>
                      <Link href="/admin" className="hover:text-[#C5A059]">
                        Store Admin
                      </Link>
                    </li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-semibold tracking-[0.16em] text-[#1E1E1E] uppercase">
                    Customer Care
                  </h4>
                  <ul className="mt-3 space-y-2 text-sm text-[#5C574F]">
                    <li>Free shipping above ₹1,999</li>
                    <li>6-Month Anti-Tarnish Warranty</li>
                    <li>7-Day Hassle-Free Returns</li>
                    <li>UPI · Cards · Cash on Delivery</li>
                  </ul>
                </div>
              </div>
              <div className="border-t border-[#E5DFD3] px-4 py-4 text-center text-xs text-[#5C574F]">
                © {new Date().getFullYear()} Bella-Adorne. Crafted with lasting
                brilliance.
              </div>
            </footer>
          </div>
          <CartDrawer />
          <ProductDetailModal />
          <AskBellaWidget />
          <ToastBanner />
        </StoreProvider>
      </body>
    </html>
  );
}
