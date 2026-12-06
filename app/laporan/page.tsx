"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { formatCurrency, formatNumber, getTodayDateString } from "@/lib/utils";
import {
  WindowFrame,
  Button,
  Select,
  Badge,
  Card,
  Navigation,
  LilyPadField,
  KoiHighlight,
  KoiBox,
  FadeIn,
  SlideUp,
  ScaleIn,
} from "@/components";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  TrendingUp,
  DollarSign,
  Wallet,
  Coins,
  CreditCard,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  AlertCircle,
  CheckCircle,
  BarChart3,
} from "lucide-react";

interface Transaction {
  id: string;
  total_amount: number;
  total_profit: number;
  payment_method: string;
  items: Array<{
    product_name: string;
    quantity: number;
    price: number;
    cost_price: number;
    subtotal: number;
    profit: number;
  }>;
  created_at: string;
}

interface DailySummary {
  date: string;
  total_revenue: number;
  total_cost: number;
  net_profit: number;
  transaction_count: number;
}

export default function LaporanPage() {
  const { user, loading: authLoading, isDemo } = useAuth();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [dailySummaries, setDailySummaries] = useState<DailySummary[]>([]);
  const [dateRange, setDateRange] = useState<"today" | "week" | "month" | "all">("today");
  const [currentPage, setCurrentPage] = useState(1);
  const transactionsPerPage = 10;

  const DEMO_TRANSACTIONS_KEY = "koino-demo-transactions";

  const getDemoTransactions = (): Transaction[] => {
    if (typeof window === "undefined") return [];
    try {
      const stored = localStorage.getItem(DEMO_TRANSACTIONS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  };

  const filterTransactionsByDate = (txs: Transaction[], dateRange: string): Transaction[] => {
    if (dateRange === "all") return txs;
    const today = getTodayDateString();
    let startDate: string;
    
    switch (dateRange) {
      case "today":
        startDate = today;
        break;
      case "week":
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        startDate = weekAgo.toISOString().split("T")[0];
        break;
      case "month":
        const monthAgo = new Date();
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        startDate = monthAgo.toISOString().split("T")[0];
        break;
      default:
        return txs;
    }
    
    return txs.filter(tx => tx.created_at.split("T")[0] >= startDate);
  };

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      let txData: Transaction[] = [];

      if (isDemo) {
        // In demo mode, load from localStorage
        const allDemoTransactions = getDemoTransactions();
        txData = filterTransactionsByDate(allDemoTransactions, dateRange);
      } else {
        // In live mode, load from Supabase
        let startDate: string;
        const today = getTodayDateString();

        switch (dateRange) {
          case "today":
            startDate = today;
            break;
          case "week":
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            startDate = weekAgo.toISOString().split("T")[0];
            break;
          case "month":
            const monthAgo = new Date();
            monthAgo.setMonth(monthAgo.getMonth() - 1);
            startDate = monthAgo.toISOString().split("T")[0];
            break;
          default:
            startDate = "2020-01-01";
        }

        const [txRes, dailyRes] = await Promise.all([
          supabase
            .from("transactions")
            .select("*")
            .gte("created_at", `${startDate}T00:00:00.000Z`)
            .order("created_at", { ascending: false }),
          supabase
            .from("transactions")
            .select("total_amount, total_profit, created_at")
            .gte("created_at", `${startDate}T00:00:00.000Z`)
            .order("created_at", { ascending: true }),
        ]);

        if (txRes.error) throw txRes.error;
        if (dailyRes.error) throw dailyRes.error;

        txData = txRes.data || [];

        // Group by date for daily summaries
        const dailyMap = new Map<string, DailySummary>();
        (dailyRes.data || []).forEach((tx) => {
          const date = tx.created_at.split("T")[0];
          const existing = dailyMap.get(date) || {
            date,
            total_revenue: 0,
            total_cost: 0,
            net_profit: 0,
            transaction_count: 0,
          };
          existing.total_revenue += tx.total_amount;
          existing.total_cost += tx.total_amount - tx.total_profit;
          existing.net_profit += tx.total_profit;
          existing.transaction_count += 1;
          dailyMap.set(date, existing);
        });

        setDailySummaries(Array.from(dailyMap.values()).sort((a, b) => b.date.localeCompare(a.date)));
      }

      setTransactions(txData);

      // Calculate daily summaries for demo mode too
      if (isDemo) {
        const dailyMap = new Map<string, DailySummary>();
        txData.forEach((tx) => {
          const date = tx.created_at.split("T")[0];
          const existing = dailyMap.get(date) || {
            date,
            total_revenue: 0,
            total_cost: 0,
            net_profit: 0,
            transaction_count: 0,
          };
          existing.total_revenue += tx.total_amount;
          existing.total_cost += tx.total_amount - tx.total_profit;
          existing.net_profit += tx.total_profit;
          existing.transaction_count += 1;
          dailyMap.set(date, existing);
        });
        setDailySummaries(Array.from(dailyMap.values()).sort((a, b) => b.date.localeCompare(a.date)));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat laporan");
    } finally {
      setLoading(false);
    }
  }, [isDemo, dateRange]);

  // Sync transactions from localStorage when changed in another tab/page (POS)
  useEffect(() => {
    if (!isDemo) return;

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === DEMO_TRANSACTIONS_KEY && e.newValue) {
        try {
          const allTransactions = JSON.parse(e.newValue);
          const filtered = filterTransactionsByDate(allTransactions, dateRange);
          setTransactions(filtered);
          
          // Recalculate daily summaries
          const dailyMap = new Map<string, DailySummary>();
          filtered.forEach((tx) => {
            const date = tx.created_at.split("T")[0];
            const existing = dailyMap.get(date) || {
              date,
              total_revenue: 0,
              total_cost: 0,
              net_profit: 0,
              transaction_count: 0,
            };
            existing.total_revenue += tx.total_amount;
            existing.total_cost += tx.total_amount - tx.total_profit;
            existing.net_profit += tx.total_profit;
            existing.transaction_count += 1;
            dailyMap.set(date, existing);
          });
          setDailySummaries(Array.from(dailyMap.values()).sort((a, b) => b.date.localeCompare(a.date)));
        } catch {
          // Ignore parse errors
        }
      }
    };

    // Also listen for custom event from same tab
    const handleCustomSync = () => {
      const stored = localStorage.getItem(DEMO_TRANSACTIONS_KEY);
      if (stored) {
        try {
          const allTransactions = JSON.parse(stored);
          const filtered = filterTransactionsByDate(allTransactions, dateRange);
          setTransactions(filtered);
          
          // Recalculate daily summaries
          const dailyMap = new Map<string, DailySummary>();
          filtered.forEach((tx) => {
            const date = tx.created_at.split("T")[0];
            const existing = dailyMap.get(date) || {
              date,
              total_revenue: 0,
              total_cost: 0,
              net_profit: 0,
              transaction_count: 0,
            };
            existing.total_revenue += tx.total_amount;
            existing.total_cost += tx.total_amount - tx.total_profit;
            existing.net_profit += tx.total_profit;
            existing.transaction_count += 1;
            dailyMap.set(date, existing);
          });
          setDailySummaries(Array.from(dailyMap.values()).sort((a, b) => b.date.localeCompare(a.date)));
        } catch {
          // Ignore parse errors
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("koino-transactions-updated", handleCustomSync);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("koino-transactions-updated", handleCustomSync);
    };
  }, [isDemo, dateRange]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const paginatedTransactions = transactions.slice(
    (currentPage - 1) * transactionsPerPage,
    currentPage * transactionsPerPage
  );
  const totalPages = Math.ceil(transactions.length / transactionsPerPage);

  const summary = {
    total_revenue: transactions.reduce((sum, t) => sum + t.total_amount, 0),
    total_cost: transactions.reduce((sum, t) => sum + (t.total_amount - t.total_profit), 0),
    net_profit: transactions.reduce((sum, t) => sum + t.total_profit, 0),
    transaction_count: transactions.length,
  };

  const profitMargin = summary.total_revenue > 0
    ? ((summary.net_profit / summary.total_revenue) * 100).toFixed(1)
    : "0.0";

  const cashCount = transactions.filter(t => t.payment_method === "cash").length;
  const qrisCount = transactions.filter(t => t.payment_method === "qris").length;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const exportCSV = () => {
    const headers = [t("reports.date"), t("reports.method"), t("reports.total"), t("reports.profit"), t("reports.items")];
    const rows = transactions.map((tx) => [
      formatDate(tx.created_at),
      tx.payment_method === "cash" ? t("pos.cash") : t("pos.qris"),
      formatCurrency(tx.total_amount),
      formatCurrency(tx.total_profit),
      tx.items?.length || 0,
    ]);
    const csv = [headers, ...rows].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `laporan-${dateRange}-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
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
        else if (action === "profit") {} // Already on reports
      }} />

      <Navigation />

      <main className="flex-1 p-4 landscape:p-6 max-w-7xl mx-auto w-full relative z-10 landscape:pt-4 portrait:pb-24">
        <FadeIn delay={0}>
          <div className="mb-4 landscape:mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 landscape:gap-4 animate-in stagger-1">
            <div>
              <h1 className="text-xl landscape:text-2xl font-bold text-white">{t("reports.title")}</h1>
              <p className="text-[var(--color-fg-muted)] text-xs landscape:text-sm mt-1">{t("reports.description")}</p>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <Select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value as "today" | "week" | "month" | "all")}
                options={[
                  { value: "today", label: t("reports.today") },
                  { value: "week", label: t("reports.week") },
                  { value: "month", label: t("reports.month") },
                  { value: "all", label: t("reports.all") },
                ]}
                className="w-full sm:w-36 landscape:w-40"
              />
              <Button variant="secondary" onClick={exportCSV} disabled={transactions.length === 0} className="gap-2">
                <Download className="w-3 h-3 landscape:w-4 h-4" />
                {t("reports.exportCsv")}
              </Button>
            </div>
          </div>
        </FadeIn>

        {error && (
          <div className="mb-4 landscape:mb-6 p-3 landscape:p-4 rounded-[var(--radius-md)] flex items-center gap-3 animate-slide-down bg-[rgba(239,68,68,0.1)] border border-[var(--color-error)] text-[var(--color-error)]" role="alert">
            <AlertCircle className="w-4 h-4 landscape:w-5 h-5 shrink-0" />
            <span className="text-xs landscape:text-sm font-medium">{error}</span>
          </div>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 landscape:gap-4 mb-4 landscape:mb-6 animate-in stagger-2">
          <Card className="p-4 landscape:p-5 water-glass">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-200 uppercase tracking-wide">
                  <KoiHighlight delay={100}>{t("reports.totalRevenue")}</KoiHighlight>
                </p>
                <p className="font-bold text-xl landscape:text-2xl text-white tabular-nums mt-1">
                  <KoiBox delay={200}>{formatCurrency(summary.total_revenue)}</KoiBox>
                </p>
              </div>
              <DollarSign className="w-8 h-8 landscape:w-10 h-10 text-[var(--color-accent-muted)]" />
            </div>
          </Card>

          <Card className="p-4 landscape:p-5 water-glass">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-200 uppercase tracking-wide">
                  <KoiHighlight delay={150} color="#F59E0B">{t("reports.totalCost")}</KoiHighlight>
                </p>
                <p className="font-bold text-xl landscape:text-2xl text-white tabular-nums mt-1">
                  <KoiBox delay={250} color="#F59E0B">{formatCurrency(summary.total_cost)}</KoiBox>
                </p>
              </div>
              <Wallet className="w-8 h-8 landscape:w-10 h-10 text-[var(--color-fg-subtle)]" />
            </div>
          </Card>

          <Card className="p-4 landscape:p-5 water-glass">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-200 uppercase tracking-wide">
                  <KoiHighlight delay={200} color="#22C55E">{t("reports.netProfit")}</KoiHighlight>
                </p>
                <p className="font-bold text-xl landscape:text-2xl text-white tabular-nums mt-1">
                  <KoiBox delay={300} color="#22C55E">{formatCurrency(summary.net_profit)}</KoiBox>
                </p>
              </div>
              <Coins className="w-8 h-8 landscape:w-10 h-10 text-[rgba(34,197,94,0.15)]" />
            </div>
          </Card>

          <Card className="p-4 landscape:p-5 water-glass">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-200 uppercase tracking-wide">
                  <KoiHighlight delay={250} color="#00D4FF">{t("reports.profitMargin")}</KoiHighlight>
                </p>
                <p className="font-bold text-xl landscape:text-2xl text-white tabular-nums mt-1">
                  <KoiBox delay={350} color="#00D4FF">{profitMargin}%</KoiBox>
                </p>
              </div>
              <TrendingUp className="w-8 h-8 landscape:w-10 h-10 text-[var(--color-cyan-muted)]" />
            </div>
          </Card>
        </div>

        <div className="grid landscape:lg:grid-cols-3 gap-4 landscape:gap-6 mb-4 landscape:mb-6 animate-in stagger-3">
          <Card className="p-4 landscape:p-5 landscape:lg:col-span-2 water-glass">
            <h3 className="font-semibold text-white mb-3 landscape:mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[var(--color-accent)]" />
              <KoiHighlight delay={100}>{t("reports.dailySummary")}</KoiHighlight>
            </h3>
            {loading ? (
              <div className="flex items-center justify-center py-6 landscape:py-8">
                <Loader2 className="w-6 h-6 landscape:w-8 h-8 animate-spin text-[var(--color-accent)]" />
              </div>
            ) : dailySummaries.length === 0 ? (
              <div className="text-center py-6 landscape:py-8 text-[var(--color-fg-muted)]">
                <Calendar className="w-8 h-8 landscape:w-12 h-12 text-[var(--color-border)] mx-auto mb-2" />
                <p>{t("reports.noData")}</p>
              </div>
            ) : (
              <div className="space-y-2 landscape:space-y-3 max-h-[300px] landscape:max-h-80 overflow-y-auto scrollbar-thin">
                {dailySummaries.map((day) => (
                  <div key={day.date} className="water-glass p-3 landscape:p-4 animate-in stagger-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 landscape:gap-3">
                        <Calendar className="w-4 h-4 landscape:w-5 h-5 text-[var(--color-fg-subtle)]" />
                        <div>
                          <p className="font-medium text-white">{day.date}</p>
                          <p className="text-xs text-[var(--color-fg-muted)]">{day.transaction_count} {t("reports.transactions")}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-[var(--color-accent)] tabular-nums">{formatCurrency(day.total_revenue)}</p>
                        <p className="text-xs text-[var(--color-success)] tabular-nums">{t("reports.profit")}: {formatCurrency(day.net_profit)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="p-4 landscape:p-5 water-glass">
            <h3 className="font-semibold text-white mb-3 landscape:mb-4 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[var(--color-cyan)]" />
              <KoiHighlight delay={150}>{t("reports.paymentMethods")}</KoiHighlight>
            </h3>
            <div className="space-y-3 landscape:space-y-4">
              <div className="water-glass p-3 landscape:p-4 flex items-center justify-between">
                <div className="flex items-center gap-2 landscape:gap-3">
                  <div className="w-8 h-8 landscape:w-10 h-10 rounded-[var(--radius-md)] bg-[var(--color-accent-muted)] flex items-center justify-center">
                    <CreditCard className="w-4 h-4 landscape:w-5 h-5 text-[var(--color-accent)]" />
                  </div>
                  <div>
                    <p className="font-medium text-white">{t("pos.cash")}</p>
                    <p className="text-xs text-[var(--color-fg-muted)]">{cashCount} {t("reports.transactions")}</p>
                  </div>
                </div>
                <Badge variant="accent">{formatCurrency(transactions.filter(t => t.payment_method === "cash").reduce((s, t) => s + t.total_amount, 0))}</Badge>
              </div>
              <div className="water-glass p-3 landscape:p-4 flex items-center justify-between">
                <div className="flex items-center gap-2 landscape:gap-3">
                  <div className="w-8 h-8 landscape:w-10 h-10 rounded-[var(--radius-md)] bg-[var(--color-cyan-muted)] flex items-center justify-center">
                    <CreditCard className="w-4 h-4 landscape:w-5 h-5 text-[var(--color-cyan)]" />
                  </div>
                  <div>
                    <p className="font-medium text-white">{t("pos.qris")}</p>
                    <p className="text-xs text-[var(--color-fg-muted)]">{qrisCount} {t("reports.transactions")}</p>
                  </div>
                </div>
                <Badge variant="cyan">{formatCurrency(transactions.filter(t => t.payment_method === "qris").reduce((s, t) => s + t.total_amount, 0))}</Badge>
              </div>
            </div>
          </Card>
        </div>

        <WindowFrame title={t("reports.transactionDetails")} className="space-y-3 landscape:space-y-4 animate-in stagger-4">
          {loading ? (
            <div className="flex items-center justify-center py-8 landscape:py-12">
              <Loader2 className="w-6 h-6 landscape:w-8 h-8 animate-spin text-[var(--color-accent)]" />
            </div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-8 landscape:py-12 text-[var(--color-fg-muted)]">
              <CreditCard className="w-12 h-12 landscape:w-16 h-16 text-[var(--color-border)] mx-auto mb-2 landscape:mb-3" />
              <h3 className="font-semibold text-white mb-1">{t("reports.noTransactions")}</h3>
              <p className="text-xs landscape:text-sm">{t("reports.noData")}</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-xs landscape:text-sm">
                  <thead>
                    <tr className="text-left text-[var(--color-fg-muted)] border-b border-white/10">
                      <th className="pb-2 landscape:pb-3 font-medium text-white">{t("reports.date")}</th>
                      <th className="pb-2 landscape:pb-3 font-medium text-white">{t("reports.method")}</th>
                      <th className="pb-2 landscape:pb-3 font-medium text-right text-white">{t("reports.total")}</th>
                      <th className="pb-2 landscape:pb-3 font-medium text-right text-white">{t("reports.profit")}</th>
                      <th className="pb-2 landscape:pb-3 font-medium text-center text-white">{t("reports.items")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedTransactions.map((tx) => (
                      <tr key={tx.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="py-2 landscape:py-3 text-white">
                          <Calendar className="w-3 h-3 landscape:w-4 h-4 inline mr-1" />
                          {formatDate(tx.created_at)}
                        </td>
                        <td className="py-2 landscape:py-3">
                          <Badge variant={tx.payment_method === "cash" ? "accent" : "cyan"}>
                            {tx.payment_method === "cash" ? "💵 " + t("pos.cash") : "📱 " + t("pos.qris")}
                          </Badge>
                        </td>
                        <td className="py-2 landscape:py-3 text-right font-mono tabular-nums text-white">
                          {formatCurrency(tx.total_amount)}
                        </td>
                        <td className="py-2 landscape:py-3 text-right font-mono tabular-nums text-[var(--color-success)]">
                          {formatCurrency(tx.total_profit)}
                        </td>
                        <td className="py-2 landscape:py-3 text-center text-[var(--color-fg-muted)]">
                          {tx.items?.length || 0}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-3 landscape:pt-4 border-t border-white/10">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="w-3 h-3 landscape:w-4 h-4" />
                  </Button>
                  <span className="px-2 landscape:px-4 text-xs landscape:text-sm text-[var(--color-fg-muted)]">
                    {t("common.page")} {currentPage} {t("common.of")} {totalPages}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    <ChevronRight className="w-3 h-3 landscape:w-4 h-4" />
                  </Button>
                </div>
              )}
            </>
          )}
        </WindowFrame>
      </main>
    </div>
  );
}