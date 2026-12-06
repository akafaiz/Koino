"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useGuestGuard } from "@/hooks/useAuthGuard";
import { useLanguage } from "@/context/LanguageContext";
import { KoiLogo, Button, Input, Card, LilyPadField } from "@/components";
import { Mail, Lock, User, Eye, EyeOff, AlertCircle, CheckCircle } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signIn, signUp, signInDemo, loading: authLoading } = useAuth();
  const { loading: guardLoading } = useGuestGuard();
  const { t } = useLanguage();
  const loading = authLoading || guardLoading;

  const redirect = searchParams.get("redirect") || "/pos";
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      if (isSignUp) {
        if (password !== confirmPassword) {
          setError(t("common.error") + ": " + t("login.passwordMismatch"));
          setSubmitting(false);
          return;
        }
        const { error } = await signUp(email, password);
        if (error) throw error;
        setSuccess(t("common.success"));
        setTimeout(() => { router.push(redirect); router.refresh(); }, 1500);
      } else {
        const { error } = await signIn(email, password);
        if (error) throw error;
        setSuccess(t("common.success"));
        setTimeout(() => { router.push(redirect); router.refresh(); }, 1500);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.error"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    const { error } = await signInDemo();
    if (!error) {
      router.push(redirect);
      router.refresh();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)] relative">
        <div className="pixel-grid" />
        <div className="relative z-10 animate-spin rounded-full h-8 w-8 border-2 border-[var(--color-border)] border-t-[var(--color-accent)]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center px-4 landscape:px-6 py-12 landscape:py-16 relative">
      <div className="pixel-grid" />
       
      <LilyPadField onAction={(action) => {
        if (action === "calculator") router.push("/pos");
        else if (action === "settings") router.push("/settings");
        else if (action === "profit") router.push("/laporan");
      }} />
       
      <div className="w-full max-w-md animate-in stagger-1 relative z-10">
        <div className="text-center mb-8 landscape:mb-10 animate-in stagger-2">
          <Link href="/" className="inline-flex items-center gap-3 mb-4 landscape:mb-6" aria-label="Koino Home">
            <KoiLogo size={36} variant="dark" />
            <span className="font-semibold text-lg landscape:text-xl text-white tracking-tight">Koino</span>
          </Link>
          <h1 className="text-2xl landscape:text-3xl font-extrabold tracking-tight text-white">
            {isSignUp ? t("login.createAccount") : t("login.welcomeBack")}
          </h1>
          <p className="mt-2 text-sm landscape:text-base text-[var(--color-fg-muted)]">
            {isSignUp ? t("login.startManaging") : t("login.continueToDashboard")}
          </p>
        </div>

        <Card variant="elevated" className="water-glass p-6 landscape:p-8 animate-in stagger-3">
          <form onSubmit={handleSubmit} className="space-y-4 landscape:space-y-5">
            {(error || success) && (
              <div className={`p-3 rounded-[var(--radius-md)] border animate-slide-down flex items-center gap-2 ${
                error 
                  ? "bg-[rgba(239,68,68,0.1)] border-[var(--color-error)] text-[var(--color-error)]"
                  : "bg-[rgba(34,197,94,0.1)] border-[var(--color-success)] text-[var(--color-success)]"
              }`}>
                {error ? <AlertCircle className="w-5 h-5 shrink-0" /> : <CheckCircle className="w-5 h-5 shrink-0" />}
                <span className="text-sm">{error || success}</span>
              </div>
            )}

            <div className="relative">
              <label className="label">{t("login.email")}</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-fg-subtle)]" aria-hidden="true" />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t("login.emailPlaceholder")}
                  autoComplete="email"
                  required
                  disabled={submitting}
                  className="pl-11"
                />
              </div>
            </div>

            <div className="relative">
              <label className="label">{t("login.password")}</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-fg-subtle)]" aria-hidden="true" />
                <Input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t("login.passwordPlaceholder")}
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                  required
                  disabled={submitting}
                  className="pl-11 pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-fg-subtle)] hover:text-[var(--color-fg)] transition-colors"
                  aria-label={showPassword ? t("login.hidePassword") : t("login.showPassword")}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {isSignUp && (
              <div className="relative">
                <label className="label">{t("login.confirmPassword")}</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-fg-subtle)]" aria-hidden="true" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={t("login.passwordPlaceholder")}
                    autoComplete="new-password"
                    required
                    disabled={submitting}
                    className="pl-12 pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-fg-subtle)] hover:text-[var(--color-fg)] transition-colors"
                    aria-label={showPassword ? t("login.hidePassword") : t("login.showPassword")}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            )}

            <Button
              type="submit"
              className="w-full"
              size="lg"
              loading={submitting}
            >
              {isSignUp ? t("login.signUp") : t("login.signIn")}
            </Button>
          </form>

          <div className="mt-4 landscape:mt-6 text-center animate-in stagger-4">
            <p className="text-sm text-[var(--color-fg-muted)]">
              {isSignUp ? t("login.alreadyHaveAccount") : t("login.dontHaveAccount")}{" "}
              <button
                type="button"
                onClick={() => { setIsSignUp(!isSignUp); setError(""); setSuccess(""); }}
                className="link font-medium text-[var(--color-accent)] hover:underline"
              >
                {isSignUp ? t("login.signInLink") : t("login.signUpLink")}
              </button>
            </p>
          </div>
        </Card>

        <div className="mt-4 landscape:mt-6 animate-in stagger-5">
          <Button variant="cyan" className="w-full gap-2" onClick={handleDemoLogin}>
            <User className="w-4 h-4" />
            {t("landing.cta.demo")}
          </Button>
          <p className="mt-3 text-xs text-[var(--color-fg-subtle)] text-center">
            {t("login.termsPrefix")} 
            <Link href="/terms" className="link underline hover:text-[var(--color-accent)]">{t("login.termsOfService")}</Link> 
            {t("login.termsAnd")} 
            <Link href="/privacy" className="link underline hover:text-[var(--color-accent)]">{t("login.privacyPolicy")}</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)] relative">
        <div className="pixel-grid" />
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-[var(--color-border)] border-t-[var(--color-accent)]" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}