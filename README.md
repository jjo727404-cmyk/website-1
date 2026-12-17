# Bella-Adorne — Luxury Anti-Tarnish Jewelry & Gifting Storefront

A complete, responsive e-commerce web application built for **Bella-Adorne** using **Next.js (App Router)**, **Tailwind CSS**, **SQLite + Drizzle ORM**, and the **Google Gemini API (`@google/genai`)**.

---

## Key Features

- **Minimalist Luxury Storefront:** Warm cream (`#FAF8F5`), deep charcoal (`#1E1E1E`), and brushed-gold (`#C5A059`) aesthetic with serif display typography and mobile-first responsive product cards.
- **Category Filtering & Search:** Filter by **All**, **Chains**, **Rings**, **Combo Sets**, and **Gift Boxes**, plus instant search and price sorting.
- **Product Detail Modal:** Length/ring size selector, material tags, anti-tarnish care guide, stock count, and quick add-to-bag.
- **Slide-Out Bag & Express Checkout:** Quantity controls, complimentary shipping progress tracker (free shipping above ₹1,999), checkout validation (Name, Phone, Address, UPI / Card / Cash on Delivery), and instant Order Confirmation (`BA-2026-XXXX`) persisted to SQLite with automatic stock deduction.
- **"Ask Bella" AI Shopping Assistant:** Floating chat concierge in the bottom-right corner of every page. Reads your live product catalog, recommends pieces by occasion or ₹ budget with clickable **View** and **Add** product cards, and answers anti-tarnish care, shipping, and return questions. Works out of the box in **Preview Smart Mode** and upgrades to live **Gemini AI** once you add `GEMINI_API_KEY`.
- **Admin & Inventory Dashboard (`/admin`):** Passcode-protected management panel to add new products, edit prices or stock levels inline, delete items, and view/update incoming customer orders.
- **Zero-Setup SQLite Database:** Automatically creates tables and seeds 10 realistic Bella-Adorne products on first launch (`bella-adorne.db`).

---

## 1. Run Locally (Beginner Step-by-Step)

### Prerequisites
- Install **Node.js** (version 20 or newer recommended) from [nodejs.org](https://nodejs.org/).

### Step 1: Install dependencies
Open your terminal inside the project folder and run:
```bash
npm install
```

### Step 2: Set up environment variables (Optional for first preview)
Copy the example environment file:
```bash
cp .env.example .env.local
```
You can start the site right away even before adding an API key!

### Step 3: Start the development server
```bash
npm run dev
```
Open your browser and visit:
- **Storefront:** [http://localhost:3000](http://localhost:3000)
- **Admin Dashboard:** [http://localhost:3000/admin](http://localhost:3000/admin) (default passcode: `bella-admin-2026`)

> The SQLite database (`bella-adorne.db`) and 10 sample products are created and seeded automatically on your first visit. If you ever want to run the seed script manually, run `npm run db:seed`.

---

## 2. Add Your `GEMINI_API_KEY` for "Ask Bella"

1. Go to [Google AI Studio](https://aistudio.google.com/) and sign in with your Google account.
2. Click **Get API key** → **Create API key**.
3. Open `.env.local` in your project root and paste your key:
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key_here
   GEMINI_MODEL=gemini-2.5-flash
   ADMIN_PASSCODE=your-chosen-admin-passcode
   ```
4. Restart the dev server (`Ctrl+C`, then `npm run dev`).
5. Open the **Ask Bella** chat button in the bottom-right corner — the header will now say **Gemini Jewelry Stylist** and respond using live Gemini AI grounded in your SQLite inventory!

---

## 3. Deploy Online as a Live Website

### Option A: Deploy to a VPS / Railway / Render (Supports Local SQLite Directly)
Because Bella-Adorne uses a local SQLite file (`bella-adorne.db`), platforms with persistent disk storage (such as **Railway** with a mounted volume, **Render** with a persistent disk, or a VPS) work immediately with zero database changes:
1. Push your code to a private or public **GitHub** repository.
2. Connect the repository to Railway or Render.
3. Mount a persistent disk (e.g., `/data`) and set `DATABASE_PATH=/data/bella-adorne.db`.
4. Add `GEMINI_API_KEY` and `ADMIN_PASSCODE` in the service's **Environment Variables**.
5. Build command: `npm run build` · Start command: `npm run start`.

### Option B: Deploy to Vercel + Cloud Database (Supabase / Turso)
Serverless platforms like **Vercel** have a read-only/ephemeral filesystem, so local `.db` files reset between requests. To host on Vercel:
1. Push your code to GitHub and import the project in [vercel.com](https://vercel.com/).
2. Connect a persistent database:
   - **Turso (LibSQL):** Minimal change — swap `better-sqlite3` in `src/db/index.ts` for `@libsql/client` (`drizzle-orm/libsql`) and add `TURSO_DATABASE_URL` + `TURSO_AUTH_TOKEN`.
   - **Supabase (PostgreSQL):** Create a free project on [supabase.com](https://supabase.com/), switch `drizzle-orm/sqlite-core` to `drizzle-orm/pg-core`, and run `npx drizzle-kit push`.
3. Add `GEMINI_API_KEY` and `ADMIN_PASSCODE` under **Project Settings → Environment Variables** in Vercel and click **Deploy**.

---

## Project Structure

```text
src/
├── app/
│   ├── admin/page.tsx          # Passcode-protected Admin & Orders Dashboard
│   ├── api/
│   │   ├── assistant/route.ts  # "Ask Bella" Gemini AI + Smart Fallback API
│   │   ├── orders/             # Order creation (stock check) & status updates
│   │   └── products/           # Product CRUD endpoints
│   ├── globals.css             # Bella-Adorne luxury cream/charcoal/gold tokens
│   ├── layout.tsx              # Global Navbar, Footer, CartDrawer, Modal, Ask Bella
│   └── page.tsx                # Storefront SSR page
├── components/
│   ├── AskBellaWidget.tsx      # Floating AI Shopping Assistant widget
│   ├── CartDrawer.tsx          # Slide-out bag + Express Checkout + Order Receipt
│   ├── Navbar.tsx              # Responsive navigation & bag counter
│   ├── ProductDetailModal.tsx  # Product view, size/length selector, care guide
│   └── StorefrontHome.tsx      # Hero, category filters, product grid, gifting banner
├── context/StoreContext.tsx    # Shared cart, product cache, and modal state
├── db/
│   ├── index.ts                # Auto-initializing SQLite connection & auto-seeder
│   ├── schema.ts               # Drizzle SQLite tables (products, orders)
│   ├── seed-data.ts            # 10 realistic Bella-Adorne products
│   └── seed.ts                 # Standalone CLI seed script
└── lib/
    ├── admin-auth.ts           # Admin passcode validation
    └── store-helpers.ts        # INR formatting, shipping rules, serializers
```
