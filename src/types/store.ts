export type ProductCategory =
  | "All"
  | "Chains"
  | "Rings"
  | "Combo Sets"
  | "Gift Boxes";

export interface Product {
  id: number;
  slug: string;
  name: string;
  category: Exclude<ProductCategory, "All">;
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
  createdAt: string;
}

export interface CartItem {
  productId: number;
  slug: string;
  name: string;
  price: number;
  materialTag: string;
  imageUrl: string;
  selectedOption: string;
  quantity: number;
  maxStock: number;
}

export type PaymentMethod = "UPI" | "Card" | "Cash on Delivery";

export interface OrderItemSnapshot {
  productId: number;
  name: string;
  price: number;
  quantity: number;
  selectedOption: string;
  imageUrl: string;
}

export interface Order {
  id: number;
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
  paymentMethod: PaymentMethod;
  items: OrderItemSnapshot[];
  subtotal: number;
  shippingFee: number;
  total: number;
  status: string;
  createdAt: string;
}
