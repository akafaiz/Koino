"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { formatCurrency, formatNumber, generateId } from "@/lib/utils";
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
  MotionModal,
  FadeIn,
  SlideUp,
  ScaleIn,
  KoiHighlight,
  KoiBox,
} from "@/components";
import { Product, CATEGORIES, Category } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  Plus,
  Search,
  Trash2,
  Edit,
  Package,
  AlertCircle,
  CheckCircle,
  Loader2,
  X,
  Image,
  DollarSign,
  TrendingUp,
} from "lucide-react";

const DEMO_PRODUCTS_KEY = "koino-demo-products";

const getDemoProducts = (): Product[] => {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(DEMO_PRODUCTS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const saveDemoProducts = (products: Product[]) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(DEMO_PRODUCTS_KEY, JSON.stringify(products));
  } catch {
    // Ignore storage errors
  }
};

export default function KatalogPage() {
  const { user, loading: authLoading, isDemo } = useAuth();
  const { t } = useLanguage();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<Category | "all">("all");
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);

  // Form state
  const [formName, setFormName] = useState("");
  const [formCategory, setFormCategory] = useState<Category>("Makanan");
  const [formPrice, setFormPrice] = useState("");
  const [formCostPrice, setFormCostPrice] = useState("");
  const [formStock, setFormStock] = useState("");
  const [formImageUrl, setFormImageUrl] = useState("");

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

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const filteredProducts = products
    .filter((p) => selectedCategory === "all" || p.category === selectedCategory)
    .filter((p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category?.toLowerCase().includes(searchQuery.toLowerCase())
    );

  const handleOpenModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormName(product.name);
      setFormCategory((product.category as Category) || "Makanan");
      setFormPrice(formatNumber(product.price));
      setFormCostPrice(formatNumber(product.cost_price));
      setFormStock(String(product.stock));
      setFormImageUrl(product.image_url || "");
    } else {
      setEditingProduct(null);
      setFormName("");
      setFormCategory("Makanan");
      setFormPrice("");
      setFormCostPrice("");
      setFormStock("");
      setFormImageUrl("");
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingProduct(null);
    setFormName("");
    setFormCategory("Makanan");
    setFormPrice("");
    setFormCostPrice("");
    setFormStock("");
    setFormImageUrl("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const productData = {
        name: formName,
        category: formCategory,
        price: parseFloat(formPrice.replace(/[^\d.]/g, "")),
        cost_price: parseFloat(formCostPrice.replace(/[^\d.]/g, "")),
        stock: parseInt(formStock, 10),
        image_url: formImageUrl || null,
      };

      if (isDemo) {
        // Demo mode: use localStorage
        const currentProducts = getDemoProducts();
        
        if (editingProduct) {
          // Update existing product
          const updatedProducts = currentProducts.map((p) =>
            p.id === editingProduct.id ? { ...p, ...productData } : p
          );
          saveDemoProducts(updatedProducts);
          setProducts(updatedProducts);
          setSuccess(t("catalog.productUpdated"));
        } else {
          // Add new product
          const newProduct: Product = {
            id: generateId(),
            ...productData,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
          const updatedProducts = [...currentProducts, newProduct];
          saveDemoProducts(updatedProducts);
          setProducts(updatedProducts);
          setSuccess(t("catalog.productAdded"));
        }
        // Dispatch custom event to notify other pages (e.g. POS)
        window.dispatchEvent(new CustomEvent("koino-products-updated"));
      } else {
        // Live mode: use Supabase
        if (editingProduct) {
          const { error } = await supabase
            .from("products")
            .update(productData)
            .eq("id", editingProduct.id);
          if (error) throw error;
          setSuccess(t("catalog.productUpdated"));
        } else {
          const { error } = await supabase.from("products").insert(productData);
          if (error) throw error;
          setSuccess(t("catalog.productAdded"));
        }
        loadProducts();
      }

      handleCloseModal();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.error"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t("catalog.confirmDelete"))) return;

    try {
      setError(null);
      
      if (isDemo) {
        // Demo mode: use localStorage
        const currentProducts = getDemoProducts();
        const updatedProducts = currentProducts.filter((p) => p.id !== id);
        saveDemoProducts(updatedProducts);
        setProducts(updatedProducts);
        // Dispatch custom event to notify other pages (e.g. POS)
        window.dispatchEvent(new CustomEvent("koino-products-updated"));
      } else {
        // Live mode: use Supabase
        const { error } = await supabase.from("products").delete().eq("id", id);
        if (error) throw error;
        loadProducts();
      }
      
      setSuccess(t("catalog.productDeleted"));
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.error"));
    }
  };

  const formatCurrencyInput = (value: string) => {
    const num = value.replace(/[^\d]/g, "");
    if (!num) return "";
    return formatNumber(parseInt(num, 10));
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
        if (action === "calculator") window.location.href = "/pos";
        else if (action === "settings") window.location.href = "/settings";
        else if (action === "profit") window.location.href = "/laporan";
      }} />

      <Navigation />

      <main className="flex-1 p-4 landscape:p-6 max-w-7xl mx-auto w-full relative z-10 landscape:pt-4 portrait:pb-24">
        <FadeIn delay={0}>
          <div className="mb-4 landscape:mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 landscape:gap-4 animate-in stagger-1">
            <div>
              <h1 className="text-xl landscape:text-2xl font-bold text-white">{t("catalog.title")}</h1>
              <p className="text-[var(--color-fg-muted)] text-xs landscape:text-sm mt-1">{t("catalog.description")}</p>
            </div>
            <Button onClick={() => handleOpenModal()} className="whitespace-nowrap gap-2">
              <Plus className="w-3 h-3 landscape:w-4 h-4" />
              {t("catalog.addProduct")}
            </Button>
          </div>
        </FadeIn>

        <FadeIn delay={50}>
          {(error || success) && (
            <div className={`mb-4 landscape:mb-6 p-3 landscape:p-4 rounded-[var(--radius-md)] flex items-center gap-3 animate-slide-down ${
              error
                ? "bg-[rgba(239,68,68,0.1)] border border-[var(--color-error)] text-[var(--color-error)]"
                : "bg-[rgba(34,197,94,0.1)] border border-[var(--color-success)] text-[var(--color-success)]"
            }`} role={error ? "alert" : "status"}>
              {error ? <AlertCircle className="w-4 h-4 landscape:w-5 h-5 shrink-0" /> : <CheckCircle className="w-4 h-4 landscape:w-5 h-5 shrink-0" />}
              <span className="text-xs landscape:text-sm font-medium">{error || success}</span>
            </div>
          )}
        </FadeIn>

        <WindowFrame title={t("catalog.title")} className="space-y-4 landscape:space-y-6 animate-in stagger-2">
          <div className="flex flex-col sm:flex-row gap-3 landscape:gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 landscape:left-3 landscape:w-5 h-5 text-[var(--color-fg-subtle)]" />
              <Input
                placeholder={t("catalog.searchPlaceholder")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 landscape:pl-10"
              />
            </div>
            <Select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as Category | "all")}
              options={[
                { value: "all", label: t("catalog.allCategories") },
                ...CATEGORIES.map((c) => ({ value: c, label: c })),
              ]}
              className="w-full sm:w-40 landscape:w-48"
            />
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-8 landscape:py-12 text-[var(--color-fg-muted)]">
              <Loader2 className="w-6 h-6 landscape:w-8 h-8 animate-spin text-[var(--color-accent)]" />
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 landscape:py-12 text-[var(--color-fg-muted)] gap-3 landscape:gap-4">
              <Package className="w-12 h-12 landscape:w-16 h-16 text-[var(--color-border)]" />
              <p className="text-center">{t("catalog.noProducts")}</p>
              <Button variant="secondary" onClick={() => handleOpenModal()}>
                {t("catalog.addFirstProduct")}
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs landscape:text-sm">
                <thead>
                  <tr className="text-left text-[var(--color-fg-muted)] border-b border-white/10">
                    <th className="pb-2 landscape:pb-3 font-medium text-white">{t("catalog.name")}</th>
                    <th className="pb-2 landscape:pb-3 font-medium text-white">{t("catalog.category")}</th>
                    <th className="pb-2 landscape:pb-3 font-medium text-right text-white">{t("catalog.price")}</th>
                    <th className="pb-2 landscape:pb-3 font-medium text-right text-white">{t("catalog.costPrice")}</th>
                    <th className="pb-2 landscape:pb-3 font-medium text-right text-white">{t("catalog.profitPerUnit")}</th>
                    <th className="pb-2 landscape:pb-3 font-medium text-center text-white">{t("catalog.stock")}</th>
                    <th className="pb-2 landscape:pb-3 font-medium text-center text-white">{t("common.edit")}/{t("common.delete")}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product) => (
                    <tr key={product.id} className="border-b border-white/5 hover:bg-white/5 transition-colors animate-in stagger-3">
                      <td className="py-3 landscape:py-4">
                        <div className="flex items-center gap-2 landscape:gap-3">
                          <div className="w-8 h-8 landscape:w-10 h-10 flex items-center justify-center bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-[var(--radius-md)] overflow-hidden shrink-0">
                            {product.image_url ? (
                              <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                            ) : (
                              <KoiLogo size={20} variant="dark" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-white">{product.name}</p>
                            {product.image_url && (
                              <p className="text-xs text-[var(--color-fg-subtle)] flex items-center gap-1">
                                <Image className="w-3 h-3" />
                                Gambar tersedia
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 landscape:py-4">
                        <Badge variant="muted" className="capitalize">{product.category ?? "-"}</Badge>
                      </td>
                      <td className="py-3 landscape:py-4 text-right font-mono tabular-nums text-[var(--color-accent)]">
                        {formatCurrency(product.price)}
                      </td>
                      <td className="py-3 landscape:py-4 text-right font-mono tabular-nums text-[var(--color-fg-muted)]">
                        {formatCurrency(product.cost_price)}
                      </td>
                      <td className="py-3 landscape:py-4 text-right font-mono tabular-nums text-[var(--color-success)]">
                        {formatCurrency(product.price - product.cost_price)}
                      </td>
                      <td className="py-3 landscape:py-4 text-center">
                        <Badge
                          variant={product.stock > 10 ? "success" : product.stock > 0 ? "accent" : "muted"}
                        >
                          {product.stock}
                        </Badge>
                      </td>
                      <td className="py-3 landscape:py-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenModal(product)}
                            className="w-7 h-7 landscape:w-8 h-8 p-0"
                            aria-label={t("common.edit")}
                          >
                            <Edit className="w-3 h-3 landscape:w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(product.id)}
                            className="w-7 h-7 landscape:w-8 h-8 p-0 text-[var(--color-error)] hover:bg-[rgba(239,68,68,0.1)]"
                            aria-label={t("common.delete")}
                          >
                            <Trash2 className="w-3 h-3 landscape:w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </WindowFrame>
      </main>

      <MotionModal isOpen={showModal} onClose={handleCloseModal}>
        <div className="water-glass p-4 landscape:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h2 className="text-base landscape:text-lg font-semibold text-white">
              {editingProduct ? t("catalog.editProduct") : t("catalog.addProduct")}
            </h2>
            <button
              onClick={handleCloseModal}
              className="p-1 rounded-[var(--radius-md)] hover:bg-white/5 text-[var(--color-fg-muted)]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-3 landscape:space-y-4">
            <Input
              label={t("catalog.name")}
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder={t("catalog.placeholder.name")}
              required
              disabled={saving}
            />
            <Select
              label={t("catalog.category")}
              value={formCategory}
              onChange={(e) => setFormCategory(e.target.value as Category)}
              options={CATEGORIES.map((c) => ({ value: c, label: c }))}
              required
              disabled={saving}
            />
            <div className="grid grid-cols-2 gap-3 landscape:gap-4">
              <Input
                label={t("catalog.price")}
                type="text"
                value={formPrice}
                onChange={(e) => setFormPrice(formatCurrencyInput(e.target.value))}
                placeholder="0"
                inputMode="numeric"
                required
                disabled={saving}
              />
              <Input
                label={t("catalog.costPrice")}
                type="text"
                value={formCostPrice}
                onChange={(e) => setFormCostPrice(formatCurrencyInput(e.target.value))}
                placeholder="0"
                inputMode="numeric"
                required
                disabled={saving}
              />
            </div>
            <Input
              label={t("catalog.stock")}
              type="number"
              value={formStock}
              onChange={(e) => setFormStock(e.target.value)}
              placeholder="0"
              required
              disabled={saving}
            />
            <Input
              label={t("catalog.imageUrl")}
              type="url"
              value={formImageUrl}
              onChange={(e) => setFormImageUrl(e.target.value)}
              placeholder={t("catalog.placeholder.imageUrl")}
              disabled={saving}
            />
            <div className="flex gap-2 landscape:gap-3 pt-2">
              <Button
                variant="ghost"
                className="flex-1"
                onClick={handleCloseModal}
                disabled={saving}
              >
                {t("common.cancel")}
              </Button>
              <Button
                type="submit"
                className="flex-1"
                loading={saving}
              >
                {editingProduct ? t("catalog.save") : t("catalog.addProduct")}
              </Button>
            </div>
          </form>
        </div>
      </MotionModal>
    </div>
  );
}