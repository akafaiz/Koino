export interface Product {
  id: string;
  name: string;
  price: number;
  cost_price: number;
  stock: number;
  category: string | null;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: string;
  total_amount: number;
  total_profit: number;
  payment_method: "cash" | "qris";
  items: TransactionItem[];
  created_at: string;
}

export interface TransactionItem {
  product_id: string;
  product_name: string;
  quantity: number;
  price: number;
  cost_price: number;
  subtotal: number;
  total_cost: number;
  profit: number;
}

export interface DailySummary {
  date: string;
  total_revenue: number;
  total_cost: number;
  net_profit: number;
  transaction_count: number;
}

export type PaymentMethod = "cash" | "qris";

export const CATEGORIES = [
  "Makanan",
  "Minuman",
  "Snack",
  "Merchandise",
  "Lainnya",
] as const;

export type Category = (typeof CATEGORIES)[number];