export interface SeedProductInput {
  slug: string;
  name: string;
  category: "Chains" | "Rings" | "Combo Sets" | "Gift Boxes";
  price: number;
  compareAtPrice: number | null;
  materialTag: string;
  description: string;
  careInstructions: string;
  optionsLabel: string;
  options: string[];
  imageUrl: string;
  stock: number;
  featured: boolean;
}

const DEFAULT_CARE =
  "Crafted on waterproof 316L surgical-grade stainless steel with PVD 18K gold plating. Sweatproof, shower-safe, and hypoallergenic. Wipe gently with the complimentary Bella-Adorne microfiber cloth after wear and store in your linen pouch.";

export const SEED_PRODUCTS: SeedProductInput[] = [
  {
    slug: "aurelia-herringbone-chain",
    name: "Aurelia Herringbone Chain",
    category: "Chains",
    price: 1499,
    compareAtPrice: 1899,
    materialTag: "18K Gold-Plated / Anti-Tarnish",
    description:
      "A fluid, liquid-gold flat herringbone snake chain that drapes effortlessly along the collarbone. Engineered with vacuum PVD plating over 316L stainless steel for lasting brilliance from morning coffee to evening soirées.",
    careInstructions: DEFAULT_CARE,
    optionsLabel: "Chain Length",
    options: ['16" (Choker)', '18" (Collarbone)', '20" (Layered)'],
    imageUrl: "/images/aurelia-herringbone-chain.jpg",
    stock: 24,
    featured: true,
  },
  {
    slug: "sienna-figaro-chain",
    name: "Sienna Figaro Link Chain",
    category: "Chains",
    price: 1299,
    compareAtPrice: 1599,
    materialTag: "18K Gold-Plated / Waterproof",
    description:
      "An architectural Italian-inspired Figaro chain with alternating elongated and round links. Lightweight enough for solo minimalist styling or as the anchor layer in a multi-chain stack.",
    careInstructions: DEFAULT_CARE,
    optionsLabel: "Chain Length",
    options: ['16" (Standard)', '18" (Classic)', '20" (Long)'],
    imageUrl: "/images/sienna-figaro-chain.jpg",
    stock: 19,
    featured: true,
  },
  {
    slug: "celeste-pearl-necklace",
    name: "Celeste Pearl Drop Necklace",
    category: "Chains",
    price: 1699,
    compareAtPrice: 2099,
    materialTag: "18K Gold Vermeil / Anti-Tarnish",
    description:
      "A whisper-thin cable chain suspending a luminous organic freshwater baroque pearl. Designed for modern romantics who appreciate heirloom warmth with everyday durability.",
    careInstructions:
      "Anti-tarnish 18K gold chain paired with a natural freshwater pearl. Avoid direct perfume spray on the pearl and wipe softly with a dry lint-free cloth after wearing.",
    optionsLabel: "Chain Length",
    options: ['16" + 2" Extender', '18" + 2" Extender'],
    imageUrl: "/images/celeste-pearl-necklace.jpg",
    stock: 14,
    featured: true,
  },
  {
    slug: "solenne-dome-ring",
    name: "Solenne Dome Signet Ring",
    category: "Rings",
    price: 999,
    compareAtPrice: 1299,
    materialTag: "18K Gold-Plated / Sweatproof",
    description:
      "A sculptural croissant dome silhouette with mirror-polished warmth. Hollow-cast for featherlight comfort so you can wear this statement signet through hand-washing and busy workdays without fading.",
    careInstructions: DEFAULT_CARE,
    optionsLabel: "Ring Size",
    options: ["US 6 (16.5mm)", "US 7 (17.3mm)", "US 8 (18.1mm)", "Adjustable"],
    imageUrl: "/images/solenne-dome-ring.jpg",
    stock: 28,
    featured: true,
  },
  {
    slug: "vespera-twisted-ring",
    name: "Vespera Twisted Band Ring",
    category: "Rings",
    price: 899,
    compareAtPrice: 1149,
    materialTag: "18K Gold-Plated / Hypoallergenic",
    description:
      "Delicately braided gold rope strands that catch soft light at every angle. Nickel-free, skin-safe, and effortless to stack with solitaires or wear alone as a refined everyday band.",
    careInstructions: DEFAULT_CARE,
    optionsLabel: "Ring Size",
    options: ["US 6 (16.5mm)", "US 7 (17.3mm)", "US 8 (18.1mm)"],
    imageUrl: "/images/vespera-twisted-ring.jpg",
    stock: 32,
    featured: false,
  },
  {
    slug: "elara-solitaire-ring",
    name: "Elara Solitaire Stack Ring",
    category: "Rings",
    price: 1199,
    compareAtPrice: 1499,
    materialTag: "18K Gold-Plated / Anti-Tarnish",
    description:
      "A sleek brushed-gold band crowned with a precision-cut AAA cubic zirconia baguette stone. Built for subtle sparkle that resists dulling, water exposure, and green-finger staining.",
    careInstructions: DEFAULT_CARE,
    optionsLabel: "Ring Size",
    options: ["US 6 (16.5mm)", "US 7 (17.3mm)", "US 8 (18.1mm)"],
    imageUrl: "/images/elara-solitaire-ring.jpg",
    stock: 16,
    featured: true,
  },
  {
    slug: "amara-layered-duo",
    name: "Amara Layered Duo Set",
    category: "Combo Sets",
    price: 2399,
    compareAtPrice: 2899,
    materialTag: "18K Gold-Plated / Anti-Tarnish",
    description:
      "Our bestselling two-piece pre-styled necklace pairing: a 16-inch satin box chain layered above an 18-inch embossed sun-medallion pendant. Zero tangling, instant editorial polish.",
    careInstructions: DEFAULT_CARE,
    optionsLabel: "Set Length",
    options: ['16" + 18" Classic Stack', '18" + 20" Relaxed Stack'],
    imageUrl: "/images/amara-layered-duo.jpg",
    stock: 12,
    featured: true,
  },
  {
    slug: "riviera-ring-chain",
    name: "Riviera Ring & Chain Edit",
    category: "Combo Sets",
    price: 2199,
    compareAtPrice: 2699,
    materialTag: "18K Gold-Plated / Daily Waterproof",
    description:
      "A thoughtfully matched capsule duo uniting our Sienna Figaro Chain and Solenne Dome Signet Ring at a curated bundle price. Effortless luxury from desk to dinner.",
    careInstructions: DEFAULT_CARE,
    optionsLabel: "Ring Size (18\" Chain)",
    options: ["US 6 + 18\" Chain", "US 7 + 18\" Chain", "US 8 + 18\" Chain"],
    imageUrl: "/images/riviera-ring-chain.jpg",
    stock: 15,
    featured: false,
  },
  {
    slug: "bella-signature-hamper",
    name: "The Bella Signature Hamper",
    category: "Gift Boxes",
    price: 3499,
    compareAtPrice: 4199,
    materialTag: "18K Gold-Plated / Velvet Keepsake Box",
    description:
      "An unforgettable luxury unboxing experience. Includes the Aurelia Herringbone Chain, Elara Solitaire Ring, a velvet-lined Bella-Adorne travel jewelry box, polishing cloth, and a handwritten gift note.",
    careInstructions:
      "Each jewelry piece is waterproof and anti-tarnish. Keep your velvet keepsake box dry and store pieces in individual compartments when traveling.",
    optionsLabel: "Ring Size in Hamper",
    options: ["US 6 + Gift Note", "US 7 + Gift Note", "US 8 + Gift Note"],
    imageUrl: "/images/bella-signature-hamper.jpg",
    stock: 9,
    featured: true,
  },
  {
    slug: "bridesmaid-gift-box",
    name: "Bridesmaid Keepsake Gift Box",
    category: "Gift Boxes",
    price: 2899,
    compareAtPrice: 3499,
    materialTag: "18K Gold Vermeil / Satin Ribbon Box",
    description:
      "Curated for bridesmaids, birthdays, and milestone celebrations. Features our Celeste Pearl Drop Necklace, Vespera Twisted Band Ring, and a hand-poured vanilla-cedar soy votive candle in a champagne ribbon box.",
    careInstructions:
      "Anti-tarnish jewelry crafted for daily wear after the celebration. Trim the soy candle wick to 5mm before each lighting.",
    optionsLabel: "Ring Size & Edition",
    options: ["US 6 (Pearl + Candle)", "US 7 (Pearl + Candle)", "US 8 (Pearl + Candle)"],
    imageUrl: "/images/bridesmaid-gift-box.jpg",
    stock: 11,
    featured: true,
  },
];
