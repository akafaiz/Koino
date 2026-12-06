"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { formatCurrency, formatNumber, getTodayDateString } from "@/lib/utils";
import {
  WindowFrame,
  Button,
  Input,
  Badge,
  Card,
  Navigation,
  KoiHighlight,
  KoiBox,
  FadeIn,
  SlideUp,
} from "@/components";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import Link from "next/link";
import {
  User,
  CreditCard,
  LogOut,
  Save,
  AlertCircle,
  CheckCircle,
  Package,
  DollarSign,
  TrendingUp,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Settings as SettingsIcon,
  History,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Palette,
  Image,
  Sun,
  Moon,
  Monitor,
  Upload,
  Trash2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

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
  }>;
  created_at: string;
}

type SettingsTab = "profile" | "account" | "appearance" | "history";

function PasswordInput({
  label,
  type,
  value,
  onChange,
  placeholder,
  showPassword,
  onToggleShow,
}: {
  label: string;
  type: "text" | "password";
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  showPassword: boolean;
  onToggleShow: () => void;
}) {
  return (
    <div className="relative">
      <label className="label">{label}</label>
      <div className="relative">
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="input pr-12"
        />
        <button
          type="button"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-fg-muted)] hover:text-white"
          onClick={(e) => {
            e.preventDefault();
            onToggleShow();
          }}
        >
          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const { user, signOut, isDemo, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const transactionsPerPage = 10;

  // Profile form state
  const [storeName, setStoreName] = useState("");
  const [storePhone, setStorePhone] = useState("");
  const [storeAddress, setStoreAddress] = useState("");

  // Account form state
  const [accountName, setAccountName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Appearance state
  const [theme, setTheme] = useState<"light" | "dark" | "system">("system");
  const [backgroundType, setBackgroundType] = useState<"preset" | "custom">("preset");
  const [customBackground, setCustomBackground] = useState<string | null>(null);
  const [backgroundOpacity, setBackgroundOpacity] = useState(0.6);

  const loadTransactions = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      let data: Transaction[] = [];
      
      if (isDemo) {
        const DEMO_TRANSACTIONS_KEY = "koino-demo-transactions";
        const stored = localStorage.getItem(DEMO_TRANSACTIONS_KEY);
        if (stored) {
          try {
            data = JSON.parse(stored);
          } catch {
            data = [];
          }
        }
      } else {
        const { data: supabaseData, error } = await supabase
          .from("transactions")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) throw error;
        data = supabaseData || [];
      }
      
      setTransactions(data);
    } catch (err) {
      console.error("Failed to load transactions:", err);
    } finally {
      setLoading(false);
    }
  }, [user, isDemo]);

  // Sync transactions from localStorage when changed in another tab/page (POS)
  useEffect(() => {
    if (!isDemo) return;
    
    const DEMO_TRANSACTIONS_KEY = "koino-demo-transactions";
    
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === DEMO_TRANSACTIONS_KEY && e.newValue) {
        try {
          const newTransactions = JSON.parse(e.newValue);
          setTransactions(newTransactions);
        } catch {
          // Ignore parse errors
        }
      }
    };

    const handleCustomSync = () => {
      const stored = localStorage.getItem(DEMO_TRANSACTIONS_KEY);
      if (stored) {
        try {
          setTransactions(JSON.parse(stored));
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
  }, [isDemo]);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  // Load saved preferences
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedTheme = localStorage.getItem("koino-theme") as "light" | "dark" | "system" | null;
      const savedBackground = localStorage.getItem("koino-background");
      const savedBgType = localStorage.getItem("koino-background-type") as "preset" | "custom" | null;
      const savedOpacity = localStorage.getItem("koino-background-opacity");
      const savedAccountName = localStorage.getItem("koino-account-name");
      
      if (savedTheme) setTheme(savedTheme);
      if (savedBackground) setCustomBackground(savedBackground);
      if (savedBgType) setBackgroundType(savedBgType);
      if (savedOpacity) setBackgroundOpacity(parseFloat(savedOpacity));
      if (savedAccountName) setAccountName(savedAccountName);
    }
  }, []);

  // Apply theme to document
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
      root.classList.add("dark");
      root.classList.remove("light");
    } else {
      root.classList.add("light");
      root.classList.remove("dark");
    }
    localStorage.setItem("koino-theme", theme);
  }, [theme]);

  // Apply background
  useEffect(() => {
    const root = document.documentElement;
    if (backgroundType === "custom" && customBackground) {
      root.style.setProperty("--custom-bg", `url("${customBackground}")`);
      root.style.setProperty("--bg-opacity", backgroundOpacity.toString());
      root.classList.add("custom-bg");
    } else {
      root.classList.remove("custom-bg");
      root.style.removeProperty("--custom-bg");
    }
    localStorage.setItem("koino-background-type", backgroundType);
    if (customBackground) localStorage.setItem("koino-background", customBackground);
    localStorage.setItem("koino-background-opacity", backgroundOpacity.toString());
  }, [backgroundType, customBackground, backgroundOpacity]);

  const handleSaveProfile = async () => {
    if (!user) return;
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setSuccess(t("settings.saved"));
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(t("common.error"));
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAccount = async () => {
    if (!user) return;
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      // Save account name
      localStorage.setItem("koino-account-name", accountName);
      
      // Change password if provided
      if (newPassword) {
        if (newPassword !== confirmNewPassword) {
          setError(t("settings.passwordMismatch"));
          setSaving(false);
          return;
        }
        if (newPassword.length < 8) {
          setError("Password must be at least 8 characters");
          setSaving(false);
          return;
        }
        
        if (!isDemo) {
          const { error } = await supabase.auth.updateUser({ password: newPassword });
          if (error) throw error;
        }
      }
      
      setSuccess(t("settings.profileUpdated"));
      if (newPassword) setSuccess(t("settings.passwordUpdated"));
      setTimeout(() => setSuccess(null), 3000);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (err) {
      setError(t("settings.passwordError"));
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAppearance = async () => {
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      // Appearance settings are already saved to localStorage via useEffect
      // Just show success feedback
      await new Promise(resolve => setTimeout(resolve, 500));
      setSuccess(t("settings.saved"));
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(t("common.error"));
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
  };

  const handleBackgroundUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setCustomBackground(result);
        setBackgroundType("custom");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveBackground = () => {
    setCustomBackground(null);
    setBackgroundType("preset");
    localStorage.removeItem("koino-background");
    localStorage.removeItem("koino-background-opacity");
  };

  const paginatedTransactions = transactions.slice(
    (currentPage - 1) * transactionsPerPage,
    currentPage * transactionsPerPage
  );
  const totalPages = Math.ceil(transactions.length / transactionsPerPage);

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

  const tabs: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
    { id: "profile", label: t("settings.profile"), icon: <User className="w-3 h-3 landscape:w-4 h-4 mr-1 landscape:mr-2" /> },
    { id: "account", label: t("settings.account"), icon: <Lock className="w-3 h-3 landscape:w-4 h-4 mr-1 landscape:mr-2" /> },
    { id: "appearance", label: t("settings.appearance"), icon: <Palette className="w-3 h-3 landscape:w-4 h-4 mr-1 landscape:mr-2" /> },
    { id: "history", label: t("settings.history"), icon: <CreditCard className="w-3 h-3 landscape:w-4 h-4 mr-1 landscape:mr-2" /> },
  ];

  const themeOptions: { value: "light" | "dark" | "system"; label: string; icon: React.ReactNode }[] = [
    { value: "light", label: t("settings.themeLight"), icon: <Sun className="w-3 h-3 landscape:w-4 h-4" /> },
    { value: "dark", label: t("settings.themeDark"), icon: <Moon className="w-3 h-3 landscape:w-4 h-4" /> },
    { value: "system", label: t("settings.themeSystem"), icon: <Monitor className="w-3 h-3 landscape:w-4 h-4" /> },
  ];

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)] relative">
        <div className="pixel-grid" />
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative z-10 animate-spin rounded-full h-8 w-8 border-2 border-[var(--color-border)] border-t-[var(--color-accent)]"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col relative">
      <div className="pixel-grid" />
      
      <Navigation />

      <main className="flex-1 p-4 landscape:p-6 max-w-4xl mx-auto w-full relative z-10 landscape:pt-4 portrait:pb-24">
        <FadeIn delay={0}>
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="mb-4 landscape:mb-6"
          >
            <h1 className="text-xl landscape:text-2xl font-bold text-white">{t("settings.title")}</h1>
            <p className="text-[var(--color-fg-muted)] text-xs landscape:text-sm mt-1">{t("settings.description")}</p>
          </motion.div>
        </FadeIn>

        <FadeIn delay={50}>
          <AnimatePresence mode="wait">
            {(error || success) && (
              <motion.div
                key={error ? "error" : "success"}
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                className={`mb-4 landscape:mb-6 p-3 landscape:p-4 rounded-[var(--radius-md)] flex items-center gap-3 ${
                  error
                    ? "bg-[rgba(239,68,68,0.1)] border border-[var(--color-error)] text-[var(--color-error)]"
                    : "bg-[rgba(34,197,94,0.1)] border border-[var(--color-success)] text-[var(--color-success)]"
                }`} role={error ? "alert" : "status"}
              >
                {error ? <AlertCircle className="w-4 h-4 landscape:w-5 h-5 shrink-0" /> : <CheckCircle className="w-4 h-4 landscape:w-5 h-5 shrink-0" />}
                <span className="text-xs landscape:text-sm font-medium">{error || success}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </FadeIn>

        <FadeIn delay={100}>
          <motion.nav
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="mb-4 landscape:mb-6 border-b border-white/10"
            aria-label="Settings tabs"
          >
            <div className="flex gap-1 overflow-x-auto pb-2 -mb-2">
              {tabs.map((tab) => (
                <motion.button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`btn px-3 py-2 text-xs landscape:px-4 landscape:py-2 landscape:text-sm whitespace-nowrap flex items-center gap-1.5 ${
                    activeTab === tab.id ? "btn-primary" : "btn-ghost"
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {tab.icon}
                  {tab.label}
                </motion.button>
              ))}
            </div>
          </motion.nav>
        </FadeIn>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-4 landscape:space-y-6"
          >
            {activeTab === "profile" && (
              <SlideUp delay={150}>
                <WindowFrame title={t("settings.profile")} className="space-y-4 landscape:space-y-6 animate-in stagger-3">
                  <div className="grid landscape:grid-cols-2 gap-4 landscape:gap-6">
                    <Card className="p-4 landscape:p-6 water-glass">
                      <h3 className="font-semibold text-white mb-3 landscape:mb-4 flex items-center gap-2">
                        <User className="w-4 h-4 landscape:w-5 h-5 text-[var(--color-accent)]" />
                        {t("settings.profile")}
                      </h3>
                      <div className="space-y-3 landscape:space-y-4">
                        <Input
                          label={t("settings.storeName")}
                          value={storeName}
                          onChange={(e) => setStoreName(e.target.value)}
                          placeholder={t("settings.placeholder.name")}
                          disabled={isDemo}
                        />
                        <Input
                          label={t("settings.storePhone")}
                          type="tel"
                          value={storePhone}
                          onChange={(e) => setStorePhone(e.target.value)}
                          placeholder={t("settings.placeholder.phone")}
                          disabled={isDemo}
                        />
                        <div className="landscape:col-span-2">
                          <label className="label">{t("settings.storeAddress")}</label>
                          <textarea
                            value={storeAddress}
                            onChange={(e) => setStoreAddress(e.target.value)}
                            placeholder={t("settings.placeholder.address")}
                            rows={3}
                            className="input resize-none"
                            disabled={isDemo}
                          />
                        </div>
                      </div>
                    </Card>

                    <Card className="p-4 landscape:p-6 water-glass">
                      <h3 className="font-semibold text-white mb-3 landscape:mb-4 flex items-center gap-2">
                        <CreditCard className="w-4 h-4 landscape:w-5 h-5 text-[var(--color-cyan)]" />
                        {t("settings.account")}
                      </h3>
                      <div className="space-y-3 landscape:space-y-4">
                        <div className="p-3 rounded-[var(--radius-md)] bg-white/5 border border-white/10">
                          <p className="text-xs text-[var(--color-fg-subtle)]">{t("settings.email")}</p>
                          <p className="font-mono text-xs landscape:text-sm text-white">{user?.email}</p>
                        </div>
                        <div className="p-3 rounded-[var(--radius-md)] bg-white/5 border border-white/10">
                          <p className="text-xs text-[var(--color-fg-subtle)]">{t("settings.mode")}</p>
                          <Badge variant={isDemo ? "cyan" : "success"}>{isDemo ? t("settings.demoMode") : t("settings.liveMode")}</Badge>
                        </div>
                        <div className="p-3 rounded-[var(--radius-md)] bg-white/5 border border-white/10">
                          <p className="text-xs text-[var(--color-fg-subtle)]">{t("settings.language")}</p>
                          <LanguageSwitcher />
                        </div>
                        {isDemo && (
                          <div className="p-3 rounded-[var(--radius-md)] bg-[var(--color-accent-muted)] border border-[var(--color-accent)] text-xs landscape:text-sm text-[var(--color-accent)]">
                            {t("settings.demoNotice")}
                          </div>
                        )}
                      </div>
                    </Card>
                  </div>

                  <div className="flex justify-end pt-3 landscape:pt-4 border-t border-white/10">
                    <Button
                      variant="primary"
                      size="md"
                      className="landscape:px-6 landscape:py-3 landscape:text-base"
                      onClick={handleSaveProfile}
                      disabled={saving || isDemo}
                      loading={saving}
                    >
                      <Save className="w-4 h-4 landscape:w-5 h-5" />
                      {saving ? t("settings.saving") : t("settings.saveChanges")}
                    </Button>
                  </div>
                </WindowFrame>
              </SlideUp>
            )}

            {activeTab === "account" && (
              <SlideUp delay={150}>
                <WindowFrame title={t("settings.account")} className="space-y-4 landscape:space-y-6 animate-in stagger-3">
                  <Card className="p-4 landscape:p-6 water-glass">
                    <h3 className="font-semibold text-white mb-3 landscape:mb-4 flex items-center gap-2">
                      <User className="w-4 h-4 landscape:w-5 h-5 text-[var(--color-accent)]" />
                      {t("settings.accountName")}
                    </h3>
                    <Input
                      label={t("settings.accountName")}
                      value={accountName}
                      onChange={(e) => setAccountName(e.target.value)}
                      placeholder={t("settings.accountNamePlaceholder")}
                    />
                  </Card>

                  <Card className="p-4 landscape:p-6 water-glass">
                    <h3 className="font-semibold text-white mb-3 landscape:mb-4 flex items-center gap-2">
                      <Lock className="w-4 h-4 landscape:w-5 h-5 text-[var(--color-cyan)]" />
                      {t("settings.changePassword")}
                    </h3>
                    <div className="space-y-3 landscape:space-y-4">
                      <PasswordInput
                        label={t("settings.currentPassword")}
                        type={showCurrentPassword ? "text" : "password"}
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder={t("login.passwordPlaceholder")}
                        showPassword={showCurrentPassword}
                        onToggleShow={() => setShowCurrentPassword(!showCurrentPassword)}
                      />
                      <PasswordInput
                        label={t("settings.newPassword")}
                        type={showNewPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder={t("settings.newPassword")}
                        showPassword={showNewPassword}
                        onToggleShow={() => setShowNewPassword(!showNewPassword)}
                      />
                      <PasswordInput
                        label={t("settings.confirmNewPassword")}
                        type={showConfirmPassword ? "text" : "password"}
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        placeholder={t("settings.confirmNewPassword")}
                        showPassword={showConfirmPassword}
                        onToggleShow={() => setShowConfirmPassword(!showConfirmPassword)}
                      />
                      <p className="text-xs text-[var(--color-fg-muted)]">
                        {t("settings.passwordMismatch")}
                      </p>
                    </div>
                  </Card>

                  <div className="flex justify-end pt-3 landscape:pt-4 border-t border-white/10">
                    <Button
                      variant="primary"
                      size="md"
                      className="landscape:px-6 landscape:py-3 landscape:text-base"
                      onClick={handleSaveAppearance}
                      disabled={saving || isDemo}
                      loading={saving}
                    >
                      <Save className="w-4 h-4 landscape:w-5 h-5" />
                      {saving ? t("settings.saving") : t("settings.saveChanges")}
                    </Button>
                  </div>
                </WindowFrame>
              </SlideUp>
            )}

            {activeTab === "appearance" && (
              <SlideUp delay={150}>
                <WindowFrame title={t("settings.appearance")} className="space-y-4 landscape:space-y-6 animate-in stagger-3">
                  <Card className="p-4 landscape:p-6 water-glass">
                    <h3 className="font-semibold text-white mb-3 landscape:mb-4 flex items-center gap-2">
                      <Palette className="w-4 h-4 landscape:w-5 h-5 text-[var(--color-accent)]" />
                      {t("settings.theme")}
                    </h3>
                    <div className="flex gap-2 landscape:gap-3 flex-wrap">
                      {themeOptions.map((option) => (
                        <motion.button
                          key={option.value}
                          onClick={() => setTheme(option.value)}
                          className={`btn px-4 py-2 text-xs landscape:px-5 landscape:py-2 landscape:text-sm flex items-center gap-2 ${
                            theme === option.value ? "btn-primary" : "btn-ghost"
                          }`}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          {option.icon}
                          {option.label}
                        </motion.button>
                      ))}
                    </div>
                  </Card>

                  <Card className="p-4 landscape:p-6 water-glass">
                    <h3 className="font-semibold text-white mb-3 landscape:mb-4 flex items-center gap-2">
                      <Image className="w-4 h-4 landscape:w-5 h-5 text-[var(--color-cyan)]" />
                      {t("settings.background")}
                    </h3>
                    <div className="space-y-4 landscape:space-y-6">
                      <div>
                        <p className="text-xs text-[var(--color-fg-muted)] mb-2 landscape:mb-3">{t("settings.backgroundPresets")}</p>
                        <div className="flex gap-2 landscape:gap-3 flex-wrap">
                          {(["preset", "custom"] as const).map((type) => (
                            <motion.button
                              key={type}
                              onClick={() => setBackgroundType(type)}
                              className={`btn px-4 py-2 text-xs landscape:px-5 landscape:py-2 landscape:text-sm flex items-center gap-2 ${
                                backgroundType === type ? "btn-primary" : "btn-ghost"
                              }`}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                            >
                              {type === "preset" && <Palette className="w-3 h-3 landscape:w-4 h-4" />}
                              {type === "custom" && <Upload className="w-3 h-3 landscape:w-4 h-4" />}
                              {type === "preset" ? "Ocean Square" : t("settings.backgroundCustom")}
                            </motion.button>
                          ))}
                        </div>
                      </div>

                      {backgroundType === "custom" && (
                        <div className="space-y-3 landscape:space-y-4">
                          <div className="flex items-center gap-3">
                            <label className="btn btn-ghost px-4 py-2 landscape:px-5 landscape:py-2 landscape:text-sm flex items-center gap-2 cursor-pointer">
                              <Upload className="w-3 h-3 landscape:w-4 h-4" />
                              {t("settings.backgroundUpload")}
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleBackgroundUpload}
                                className="sr-only"
                              />
                            </label>
                            {customBackground && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={handleRemoveBackground}
                                className="text-[var(--color-error)] hover:bg-[var(--color-error)]/10"
                              >
                                <Trash2 className="w-3 h-3 landscape:w-4 h-4 mr-1" />
                                {t("settings.backgroundRemove")}
                              </Button>
                            )}
                          </div>

                          {customBackground && (
                            <div className="space-y-2">
                              <p className="text-xs text-[var(--color-fg-muted)]">
                                {t("settings.preview")}
                              </p>
                              <div
                                className="relative aspect-video rounded-[var(--radius-md)] overflow-hidden bg-white/5 border border-white/10"
                                style={{
                                  backgroundImage: `url("${customBackground}")`,
                                  backgroundSize: "cover",
                                  backgroundPosition: "center",
                                  opacity: backgroundOpacity,
                                }}
                              />
                              <div className="flex items-center gap-3">
                                <label className="text-xs text-[var(--color-fg-muted)] min-w-[80px]">
                                  {t("settings.backgroundOpacity")}: {Math.round(backgroundOpacity * 100)}%
                                </label>
                                <input
                                  type="range"
                                  min="0"
                                  max="1"
                                  step="0.05"
                                  value={backgroundOpacity}
                                  onChange={(e) => setBackgroundOpacity(parseFloat(e.target.value))}
                                  className="flex-1 accent-[var(--color-accent)]"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </Card>

                  <div className="flex justify-end pt-3 landscape:pt-4 border-t border-white/10">
                    <Button
                      variant="primary"
                      size="md"
                      className="landscape:px-6 landscape:py-3 landscape:text-base"
                      onClick={handleSaveProfile}
                      disabled={saving || isDemo}
                      loading={saving}
                    >
                      <Save className="w-4 h-4 landscape:w-5 h-5" />
                      {saving ? t("settings.saving") : t("settings.saveChanges")}
                    </Button>
                  </div>
                </WindowFrame>
              </SlideUp>
            )}

            {activeTab === "history" && (
              <SlideUp delay={150}>
                <WindowFrame title={t("settings.history")} className="space-y-4 landscape:space-y-6 animate-in stagger-3">
                  {transactions.length === 0 ? (
                    <Card className="p-8 landscape:p-12 text-center water-glass">
                      <CreditCard className="w-12 h-12 landscape:w-16 h-16 text-[var(--color-border)] mx-auto mb-3 landscape:mb-4" />
                      <h3 className="font-semibold text-white mb-2">{t("reports.noTransactions")}</h3>
                      <p className="text-[var(--color-fg-muted)] text-sm landscape:text-base">{t("reports.noData")}</p>
                      <Link href="/pos" className="btn btn-primary mt-4 landscape:mt-6 inline-flex">
                        <Package className="w-3 h-3 landscape:w-4 h-4 mr-1 landscape:mr-2" />
                        {t("catalog.addFirstProduct")}
                      </Link>
                    </Card>
                  ) : (
                    <div className="space-y-3 landscape:space-y-4">
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs landscape:text-sm">
                          <thead>
                            <tr className="text-left text-[var(--color-fg-muted)] border-b border-white/10">
                              <th className="pb-2 landscape:pb-3 font-medium text-white">{t("reports.date")}</th>
                              <th className="pb-2 landscape:pb-3 font-medium text-white">{t("reports.method")}</th>
                              <th className="pb-2 landscape:pb-3 font-medium text-right text-white">{t("reports.total")}</th>
                              <th className="pb-2 landscape:pb-3 font-medium text-right text-white">{t("reports.profit")}</th>
                              <th className="pb-2 landscape:pb-3 font-medium text-right text-white">{t("reports.items")}</th>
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
                                <td className="py-2 landscape:py-3 text-right text-[var(--color-fg-muted)]">
                                  {tx.items?.length || 0} {t("reports.items")}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {totalPages > 1 && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="flex items-center justify-center gap-2"
                        >
                          <motion.button
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            whileTap={{ scale: 0.95 }}
                            className="btn btn-ghost sm"
                          >
                            <ChevronLeft className="w-3 h-3 landscape:w-4 h-4" />
                          </motion.button>
                          <span className="px-2 landscape:px-4 text-xs landscape:text-sm text-[var(--color-fg-muted)]">
                            {t("common.page")} {currentPage} {t("common.of")} {totalPages}
                          </span>
                          <motion.button
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            whileTap={{ scale: 0.95 }}
                            className="btn btn-ghost sm"
                          >
                            <ChevronRight className="w-3 h-3 landscape:w-4 h-4" />
                          </motion.button>
                        </motion.div>
                      )}

                      <FadeIn delay={200}>
                        <div className="pt-3 landscape:pt-4 border-t border-white/10 grid grid-cols-3 gap-3 landscape:gap-4 text-center">
                          <Card className="p-3 landscape:p-4 water-glass">
                            <p className="text-xs text-slate-200">
                              <KoiHighlight delay={50}>{t("settings.totalTransactions")}</KoiHighlight>
                            </p>
                            <p className="font-bold text-lg landscape:text-xl text-white tabular-nums">
                              <KoiBox delay={100}>{transactions.length}</KoiBox>
                            </p>
                          </Card>
                          <Card className="p-3 landscape:p-4 water-glass">
                            <p className="text-xs text-slate-200">
                              <KoiHighlight delay={150} color="#FF5A1F">{t("settings.totalRevenue")}</KoiHighlight>
                            </p>
                            <p className="font-bold text-lg landscape:text-xl text-white tabular-nums">
                              <KoiBox delay={200} color="#FF5A1F">{formatCurrency(transactions.reduce((sum, t) => sum + t.total_amount, 0))}</KoiBox>
                            </p>
                          </Card>
                          <Card className="p-3 landscape:p-4 water-glass">
                            <p className="text-xs text-slate-200">
                              <KoiHighlight delay={250} color="#22C55E">{t("settings.totalProfit")}</KoiHighlight>
                            </p>
                            <p className="font-bold text-lg landscape:text-xl text-white tabular-nums">
                              <KoiBox delay={300} color="#22C55E">{formatCurrency(transactions.reduce((sum, t) => sum + t.total_profit, 0))}</KoiBox>
                            </p>
                          </Card>
                        </div>
                      </FadeIn>
                    </div>
                  )}
                </WindowFrame>
              </SlideUp>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}