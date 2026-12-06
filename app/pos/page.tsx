"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { formatCurrency, formatNumber, getTodayDateString } from "@/lib/utils";
import {
  WindowFrame,
  Button,
  Input,
  Select,
  Badge,
  Card,
  KoiLogo,
  Navigation,
  LilyPadField,
  KoiHighlight,
  KoiBox,
} from "@/components";
import { Product, TransactionItem, DailySummary, CATEGORIES, Category } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import Link from "next/link";
import {
  Plus,
  Minus,
  Trash2,
  CreditCard,
  DollarSign,
  ShoppingCart,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  LogOut,
  X,
  Zap,
} from "lucide-react";

const PAYMENT_METHODS: { value: string; label: string }[] = [
  { value: "cash", label: "Tunai" },
  { value: "qris", label: "QRIS" },
];

const DEMO_PRODUCTS_KEY = "koino-demo-products";
const DEMO_TRANSACTIONS_KEY = "koino-demo-transactions";

const getDemoProducts = (): Product[] => {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(DEMO_PRODUCTS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const getDemoTransactions = (): any[] => {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(DEMO_TRANSACTIONS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const saveDemoTransactions = (transactions: any[]) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(DEMO_TRANSACTIONS_KEY, JSON.stringify(transactions));
  } catch {
    // Ignore storage errors
  }
};

export default function PosPage() {
  const { user, signOut, loading: authLoading, isDemo } = useAuth();
  const { t } = useLanguage();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<Category | "all">("all");
  const [cart, setCart] = useState<TransactionItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "qris">("cash");
  const [amountPaid, setAmountPaid] = useState("");
  const [changeAmount, setChangeAmount] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [dailySummary, setDailySummary] = useState<DailySummary | null>(null);
  const [saving, setSaving] = useState(false);

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      if (isDemo) {
        // In demo mode, load from localStorage
        const demoProducts = getDemoProducts();
        setProducts(demoProducts);
      } else {
        // In live mode, load from Supabase
        const { data, error } = await supabase
          .from("products")
          .select("*")
          .order("category", { ascending: true })
          .order("name", { ascending: true });

        if (error) throw error;
        setProducts(data || []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat produk");
    } finally {
      setLoading(false);
    }
  }, [isDemo]);

  const loadDailySummary = useCallback(async () => {
    try {
      const today = getTodayDateString();
      let data: any[] = [];
      
      if (isDemo) {
        // In demo mode, load from localStorage
        const demoTransactions = getDemoTransactions();
        data = demoTransactions.filter((t: any) => {
          const createdAt = new Date(t.created_at);
          return createdAt.toISOString().startsWith(today);
        });
      } else {
        // In live mode, load from Supabase
        const { data: supabaseData, error } = await supabase
          .from("transactions")
          .select("total_amount, total_profit")
          .gte("created_at", `${today}T00:00:00.000Z`)
          .lt("created_at", `${today}T23:59:59.999Z`);

        if (error) throw error;
        data = supabaseData || [];
      }

      const summary: DailySummary = {
        date: today,
        total_revenue: data?.reduce((sum, t) => sum + t.total_amount, 0) || 0,
        total_cost: data?.reduce((sum, t) => sum + (t.total_amount - t.total_profit), 0) || 0,
        net_profit: data?.reduce((sum, t) => sum + t.total_profit, 0) || 0,
        transaction_count: data?.length || 0,
      };
      setDailySummary(summary);
    } catch (err) {
      console.error("Failed to load daily summary:", err);
    }
  }, [isDemo]);

  // Sync products from localStorage when changed in another tab/page (Katalog)
  useEffect(() => {
    if (!isDemo) return;
    
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === DEMO_PRODUCTS_KEY && e.newValue) {
        try {
          const newProducts = JSON.parse(e.newValue);
          setProducts(newProducts);
        } catch {
          // Ignore parse errors
        }
      }
    };

    // Also listen for custom event from same tab
    const handleCustomSync = () => {
      const demoProducts = getDemoProducts();
      setProducts(demoProducts);
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("koino-products-updated", handleCustomSync);
    
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("koino-products-updated", handleCustomSync);
    };
  }, [isDemo]);

  useEffect(() => {
    loadProducts();
    loadDailySummary();
  }, [loadProducts, loadDailySummary]);

  const filteredProducts = selectedCategory === "all"
    ? products
    : products.filter((p) => p.category === selectedCategory);

  const addToCart = (product: Product) => {
    if (product.stock <= 0) return;

    setCart((prev) => {
      const existing = prev.find((item) => item.product_id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map((item) =>
          item.product_id === product.id
            ? {
                ...item,
                quantity: item.quantity + 1,
                subtotal: (item.quantity + 1) * item.price,
                total_cost: (item.quantity + 1) * item.cost_price,
                profit: (item.quantity + 1) * (item.price - item.cost_price),
              }
            : item
        );
      }
      return [
        ...prev,
        {
          product_id: product.id,
          product_name: product.name,
          quantity: 1,
          price: product.price,
          cost_price: product.cost_price,
          subtotal: product.price,
          total_cost: product.cost_price,
          profit: product.price - product.cost_price,
        },
      ];
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) => {
      const item = prev.find((i) => i.product_id === productId);
      if (!item) return prev;
      const product = products.find((p) => p.id === productId);
      if (!product) return prev;

      const newQty = item.quantity + delta;
      if (newQty <= 0) {
        return prev.filter((i) => i.product_id !== productId);
      }
      if (newQty > product.stock) return prev;

      return prev.map((i) =>
        i.product_id === productId
          ? {
              ...i,
              quantity: newQty,
              subtotal: newQty * i.price,
              total_cost: newQty * i.cost_price,
              profit: newQty * (i.price - i.cost_price),
            }
          : i
      );
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product_id !== productId));
  };

  const clearCart = () => {
    setCart([]);
    setAmountPaid("");
    setChangeAmount(0);
  };

  const subtotal = cart.reduce((sum, item) => sum + item.subtotal, 0);
  const totalCost = cart.reduce((sum, item) => sum + item.total_cost, 0);
  const totalProfit = cart.reduce((sum, item) => sum + item.profit, 0);

  useEffect(() => {
    if (paymentMethod === "cash") {
      const paid = parseInt(amountPaid.replace(/[^\d]/g, ""), 10) || 0;
      setChangeAmount(Math.max(0, paid - subtotal));
    } else {
      setChangeAmount(0);
    }
  }, [amountPaid, subtotal, paymentMethod]);

  const canPay = cart.length > 0 && (paymentMethod === "qris" || (paymentMethod === "cash" && changeAmount >= 0 && amountPaid));

  const handlePayment = async () => {
    if (!canPay || saving) return;

    setSaving(true);
    try {
      const transaction = {
        total_amount: subtotal,
        total_profit: totalProfit,
        payment_method: paymentMethod,
        items: cart.map((item) => ({
          product_id: item.product_id,
          product_name: item.product_name,
          quantity: item.quantity,
          price: item.price,
          cost_price: item.cost_price,
          subtotal: item.subtotal,
          total_cost: item.total_cost,
          profit: item.profit,
        })),
      };

      if (isDemo) {
        // Demo mode: save to localStorage
        const demoTransactions = getDemoTransactions();
        const newTransaction = {
          ...transaction,
          id: `demo-${Date.now()}`,
          created_at: new Date().toISOString(),
        };
        saveDemoTransactions([...demoTransactions, newTransaction]);
        
        // Update localStorage products stock
        const demoProducts = getDemoProducts();
        const updatedProducts = demoProducts.map((p) => {
          const cartItem = cart.find((item) => item.product_id === p.id);
          if (cartItem) {
            return { ...p, stock: Math.max(0, p.stock - cartItem.quantity) };
          }
          return p;
        });
        localStorage.setItem(DEMO_PRODUCTS_KEY, JSON.stringify(updatedProducts));
        setProducts(updatedProducts);
        // Dispatch custom events to notify other components/pages
        window.dispatchEvent(new CustomEvent("koino-products-updated"));
        window.dispatchEvent(new CustomEvent("koino-transactions-updated"));
      } else {
        // Live mode: use Supabase
        const { error } = await supabase.from("transactions").insert(transaction);
        if (error) throw error;

        const { error: stockError } = await supabase.rpc("decrement_stock", {
          items: cart.map((item) => ({ product_id: item.product_id, qty: item.quantity })),
        });
        if (stockError) throw stockError;
      }

      setShowSuccess(true);
      clearCart();
      loadProducts();
      loadDailySummary();

      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Transaksi gagal");
      setTimeout(() => setError(null), 5000);
    } finally {
      setSaving(false);
    }
  };

  const formatCurrencyInput = (value: string) => {
    const num = value.replace(/[^\d]/g, "");
    if (!num) return "";
    return formatNumber(parseInt(num, 10));
  };

  const handleSignOut = async () => {
    await signOut();
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)] relative">
        <div className="pixel-grid" />
        <div className="relative z-10 animate-spin rounded-full h-8 w-8 border-2 border-[var(--color-border)] border-t-[var(--color-accent)]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col relative">
      <div className="pixel-grid" />
        
      <LilyPadField onAction={(action) => {
        if (action === "calculator") {/* Calculator removed */}
        else if (action === "settings") window.location.href = "/settings";
        else if (action === "profit") {
          alert(`${t("pos.todayProfit")}: ${formatCurrency(dailySummary?.net_profit || 0)}`);
        }
      }} />
        
      <Navigation />
        
      <main className="flex-1 relative z-10">
        {error && (
          <div className="m-4 md:m-6 p-4 rounded-[var(--radius-md)] bg-[rgba(239,68,68,0.1)] border border-[var(--color-error)] flex items-center gap-3 animate-slide-down" role="alert">
            <AlertCircle className="w-5 h-5 text-[var(--color-error)] shrink-0" />
            <span className="text-sm text-[var(--color-error)]">{error}</span>
            <Button variant="ghost" size="sm" onClick={() => setError(null)}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        )}

        {showSuccess && (
          <div className="m-4 md:m-6 p-4 rounded-[var(--radius-md)] bg-[rgba(34,197,94,0.1)] border border-[var(--color-success)] flex items-center gap-3 animate-slide-down" role="status">
            <CheckCircle className="w-5 h-5 text-[var(--color-success)] shrink-0" />
            <span className="font-medium text-[var(--color-success)]">{t("pos.success")}</span>
          </div>
        )}

        <div className="grid grid-cols-1 landscape:grid-cols-12 gap-4 md:gap-6 p-4 md:p-6 max-w-7xl mx-auto w-full">
          {/* Catalog Panel - Left in landscape, Top in portrait */}
          <div className="landscape:col-span-7 portrait:order-1 min-h-0 animate-in stagger-1">
            <WindowFrame 
              title={t("pos.catalog")} 
              className="landscape:h-[calc(100vh-140px)] portrait:h-[calc(100vh-220px)] landscape:min-h-0 flex flex-col"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 landscape:gap-4 mb-3 landscape:mb-4">
                <Select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as Category | "all")}
                  options={[
                    { value: "all", label: t("pos.categories.all") },
                    ...CATEGORIES.map((c) => ({ value: c, label: c })),
                  ]}
                  className="w-full sm:w-64 landscape:w-auto"
                />
                {loading && (
                  <RefreshCw className="w-5 h-5 text-[var(--color-accent)] animate-spin ml-auto" />
                )}
              </div>

              {loading ? (
                <div className="flex-1 flex items-center justify-center text-[var(--color-fg-muted)]">
                  <div className="animate-spin rounded-full h-8 w-8 border-2 border-[var(--color-border)] border-t-[var(--color-accent)]" />
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-[var(--color-fg-muted)] gap-3">
                  <ShoppingCart className="w-12 h-12 text-[var(--color-border)]" />
                  <p className="text-center">Tidak ada produk di kategori ini</p>
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto space-y-2 landscape:space-y-3 pr-2 scrollbar-thin">
                  {filteredProducts.map((product) => (
                    <button
                      key={product.id}
                      onClick={() => addToCart(product)}
                      disabled={product.stock <= 0}
                      className="w-full water-glass p-3 landscape:p-4 flex items-center gap-3 landscape:gap-4 text-left transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed animate-in stagger-2 hover:translate-x-1 active:scale-[0.98]"
                    >
                      <div className="w-12 h-12 landscape:w-14 landscape:h-14 flex items-center justify-center bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-[var(--radius-md)] shrink-0 overflow-hidden">
                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <KoiLogo size={32} variant="dark" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-white truncate">{product.name}</h3>
                        <p className="text-xs text-[var(--color-fg-subtle)] capitalize">{product.category ?? "-"}</p>
                        <div className="flex flex-col sm:flex-row gap-1.5 landscape:gap-2 mt-1">
                          <Badge variant="accent" className="font-mono tabular-nums whitespace-nowrap">
                            {formatCurrency(product.price)}
                          </Badge>
                          <Badge variant="muted" className="text-[var(--color-fg-muted)] whitespace-nowrap">
                            {t("catalog.costPrice")}: {formatCurrency(product.cost_price)}
                          </Badge>
                          <Badge
                            variant={product.stock > 10 ? "success" : product.stock > 0 ? "accent" : "muted"}
                            className="whitespace-nowrap"
                          >
                            {t("pos.stock")}: {product.stock}
                          </Badge>
                        </div>
                      </div>
                      <Plus className="w-4 h-4 landscape:w-5 landscape:h-5 text-[var(--color-accent)] shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  ))}
                </div>
              )}
            </WindowFrame>
          </div>

          {/* Cart Panel - Right in landscape, Bottom in portrait */}
          <div className="landscape:col-span-5 portrait:order-2 space-y-4 animate-in stagger-3">
            <WindowFrame 
              title={t("pos.cart")} 
              className="landscape:h-[calc(100vh-140px)] portrait:h-auto portrait:min-h-[calc(100vh-220px)] flex flex-col landscape:sticky landscape:top-24"
            >
              {cart.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-[var(--color-fg-muted)] gap-4">
                  <ShoppingCart className="w-16 h-16 text-[var(--color-border)]" />
                  <p className="font-medium text-white">{t("pos.emptyCart")}</p>
                  <p className="text-sm text-center">{t("pos.addItems")}</p>
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto space-y-2 landscape:space-y-3 pr-2 scrollbar-thin">
                  {cart.map((item) => (
                    <div key={item.product_id} className="water-glass p-3 landscape:p-4 animate-in stagger-4 hover:translate-x-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-white truncate">{item.product_name}</h4>
                          <p className="text-sm text-[var(--color-fg-muted)] tabular-nums mt-1">
                            {formatCurrency(item.price)} × {item.quantity} = <span className="text-white">{formatCurrency(item.subtotal)}</span>
                          </p>
                          <p className="text-xs text-[var(--color-fg-subtle)] mt-1">
                            {t("catalog.costPrice")}: {formatCurrency(item.total_cost)} · {t("catalog.profitPerUnit")}: {formatCurrency(item.profit)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 landscape:gap-2 shrink-0">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => updateQuantity(item.product_id, -1)}
                            disabled={item.quantity <= 1}
                            aria-label="Kurangi jumlah"
                            className="w-7 h-7 landscape:w-8 landscape:h-8 p-0"
                          >
                            <Minus className="w-3 h-3 landscape:w-4 landscape:h-4" />
                          </Button>
                          <span className="font-mono font-medium text-white w-8 landscape:w-10 text-center">{item.quantity}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => updateQuantity(item.product_id, 1)}
                            disabled={item.quantity >= (products.find((p) => p.id === item.product_id)?.stock ?? 0)}
                            aria-label="Tambah jumlah"
                            className="w-7 h-7 landscape:w-8 landscape:h-8 p-0"
                          >
                            <Plus className="w-3 h-3 landscape:w-4 landscape:h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFromCart(item.product_id)}
                            className="w-7 h-7 landscape:w-8 landscape:h-8 p-0 text-[var(--color-error)] hover:bg-[rgba(239,68,68,0.1)]"
                            aria-label="Hapus item"
                          >
                            <Trash2 className="w-3 h-3 landscape:w-4 landscape:h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="border-t border-white/10 pt-3 landscape:pt-4 space-y-3 landscape:space-y-4">
                    <div className="space-y-1 landscape:space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-[var(--color-fg-muted)]">{t("pos.subtotal")}</span>
                        <span className="font-medium text-white tabular-nums">{formatCurrency(subtotal)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-[var(--color-fg-muted)]">{t("catalog.costPrice")}</span>
                        <span className="font-medium text-[var(--color-fg-muted)] tabular-nums">{formatCurrency(totalCost)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-[var(--color-fg-muted)]">{t("pos.todayProfit")} (est.)</span>
                        <span className="font-medium text-[var(--color-success)] tabular-nums">{formatCurrency(totalProfit)}</span>
                      </div>
                    </div>

                    <div className="border-t border-white/10 pt-3 landscape:pt-4 space-y-3 landscape:space-y-4">
                      <div>
                        <label className="label">{t("reports.paymentMethods")}</label>
                        <Select
                          value={paymentMethod}
                          onChange={(e) => setPaymentMethod(e.target.value as "cash" | "qris")}
                          options={PAYMENT_METHODS}
                          className="w-full"
                        />
                      </div>

                      {paymentMethod === "cash" && (
                        <div className="space-y-3 landscape:space-y-4">
                          <div>
                            <label className="label">{t("pos.received")} ({t("common.optional")})</label>
                            <Input
                              type="text"
                              value={amountPaid}
                              onChange={(e) => {
                                setAmountPaid(formatCurrencyInput(e.target.value));
                              }}
                              placeholder={t("pos.enterAmount")}
                              inputMode="numeric"
                              className="text-lg font-mono tabular-nums text-right"
                            />
                          </div>

                          <div className="water-glass p-3 landscape:p-4 flex justify-between items-center">
                            <span className="font-medium text-white">{t("pos.change")}</span>
                            <span className="font-bold text-xl landscape:text-2xl text-[var(--color-accent)] tabular-nums">
                              {formatCurrency(changeAmount)}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Portrait sticky checkout bar */}
                      <div className="portrait:sticky portrait:bottom-0 portrait:z-50 portrait:bg-[var(--color-bg)] portrait:py-3 portrait:border-t portrait:border-white/10 portrait:shadow-[var(--shadow-lg)] landscape:hidden">
                        <div className="max-w-7xl mx-auto space-y-3">
                          <Button
                            variant="primary"
                            size="lg"
                            className="w-full"
                            onClick={handlePayment}
                            disabled={!canPay || saving}
                            loading={saving}
                          >
                            <CreditCard className="w-5 h-5" />
                            {saving ? t("common.loading") : paymentMethod === "qris" ? t("pos.pay") : `${t("pos.pay")} ${t("pos.cash")} (${formatCurrency(subtotal)})`}
                          </Button>
                          <Button
                            variant="ghost"
                            className="w-full"
                            onClick={clearCart}
                            disabled={cart.length === 0}
                          >
                            {t("common.clear")}
                          </Button>
                        </div>
                      </div>

                      {/* Landscape checkout buttons */}
                      <div className="landscape:block portrait:hidden space-y-3">
                        <Button
                          variant="primary"
                          size="lg"
                          className="w-full"
                          onClick={handlePayment}
                          disabled={!canPay || saving}
                          loading={saving}
                        >
                          <CreditCard className="w-5 h-5" />
                          {saving ? t("common.loading") : paymentMethod === "qris" ? t("pos.pay") : `${t("pos.pay")} ${t("pos.cash")} (${formatCurrency(subtotal)})`}
                        </Button>

                        <Button
                          variant="ghost"
                          className="w-full"
                          onClick={clearCart}
                          disabled={cart.length === 0}
                        >
                          {t("common.clear")}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </WindowFrame>
          </div>
        </div>
      </main>
    </div>
  );
}