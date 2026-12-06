"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { KoiLogo, Button, LilyPadField } from "@/components";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Zap, Palette, Shield, ArrowRight } from "lucide-react";
import { SignInButton, SignUpButton } from "@clerk/nextjs";

export default function Home() {
  const { user, loading, signInDemo } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push("/pos");
    }
  }, [user, loading, router]);

  const handleDemoLogin = async () => {
    const { error } = await signInDemo();
    if (!error) {
      router.push("/pos");
      router.refresh();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center relative">
        <div className="pixel-grid" />
        <div className="relative z-10 animate-spin rounded-full h-8 w-8 border-2 border-[var(--color-border)] border-t-[var(--color-accent)]" />
      </div>
    );
  }

  const features = [
    { icon: Zap, title: t("landing.features.speed"), desc: t("landing.features.speedDesc") },
    { icon: Palette, title: t("landing.features.design"), desc: t("landing.features.designDesc") },
    { icon: Shield, title: t("landing.features.security"), desc: t("landing.features.securityDesc") },
  ];

  return (
    <div className="min-h-screen bg-[var(--color-bg)] relative flex flex-col">
      <div className="pixel-grid" />
      
      <LilyPadField onAction={(action) => {
        if (action === "calculator") router.push("/pos");
        else if (action === "settings") router.push("/settings");
        else if (action === "profit") router.push("/laporan");
      }} />
      
      {/* Landscape header */}
      <header className="landscape:flex portrait:hidden relative z-10 fixed top-0 left-0 right-0 px-6 py-4 backdrop-blur-sm bg-[rgba(10,25,49,0.8)] border-b border-[var(--color-border)]">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3" aria-label="Koino Home">
            <KoiLogo size={36} variant="dark" />
            <span className="font-semibold text-lg text-[var(--color-fg)] tracking-tight">Koino</span>
          </Link>
          <nav className="flex items-center gap-2">
            <SignInButton mode="modal">
              <Button variant="ghost" size="sm">
                {t("common.signIn")}
              </Button>
            </SignInButton>
            <SignUpButton mode="modal">
              <Button variant="primary" size="sm">
                {t("landing.cta.primary")}
              </Button>
            </SignUpButton>
          </nav>
        </div>
      </header>

      {/* Portrait header */}
      <header className="portrait:flex landscape:hidden relative z-10 fixed top-0 left-0 right-0 px-4 py-3 backdrop-blur-sm bg-[rgba(10,25,49,0.9)] border-b border-[var(--color-border)]">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2" aria-label="Koino Home">
            <KoiLogo size={28} variant="dark" />
            <span className="font-semibold text-base text-[var(--color-fg)] tracking-tight">Koino</span>
          </Link>
          <nav className="flex items-center gap-1.5">
            <SignInButton mode="modal">
              <Button variant="ghost" size="sm" className="px-3 py-1.5 text-xs">
                {t("common.signIn")}
              </Button>
            </SignInButton>
            <SignUpButton mode="modal">
              <Button variant="primary" size="sm" className="px-3 py-1.5 text-xs">
                {t("landing.cta.primary")}
              </Button>
            </SignUpButton>
          </nav>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-6 py-32 landscape:pt-20">
        <div className="max-w-4xl w-full text-center">
          <div className="mb-8 animate-in stagger-1">
            <span className="badge badge-cyan mb-6 inline-block animate-in stagger-2">
              {t("landing.tagline")}
            </span>
            <h1 className="text-4xl landscape:text-5xl md:text-7xl lg:text-8xl font-extrabold tracking-tight text-white leading-[1.05] animate-in stagger-3">
              {t("landing.title")}<br /><span className="text-[var(--color-accent)]">{t("landing.titleHighlight")}</span>
            </h1>
            <p className="mt-4 landscape:mt-6 text-base md:text-lg text-[var(--color-fg-muted)] max-w-2xl mx-auto animate-in stagger-4">
              {t("landing.description")}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 landscape:gap-4 animate-in stagger-5">
            <Link href="/about">
              <Button size="lg" variant="secondary" className="w-full sm:w-auto min-w-[180px] landscape:min-w-[200px]">
                {t("landing.cta.secondary")}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <SignInButton mode="modal">
              <Button size="lg" className="w-full sm:w-auto min-w-[180px] landscape:min-w-[200px]">
                {t("landing.cta.primary")}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </SignInButton>
            <button
              onClick={handleDemoLogin}
              className="btn btn-cyan w-full sm:w-auto min-w-[200px] landscape:min-w-[220px] animate-in stagger-6"
            >
              {t("landing.cta.demo")}
            </button>
          </div>

          <div className="mt-12 landscape:mt-16 animate-in stagger-7">
            <p className="text-sm text-[var(--color-fg-subtle)]">
              {t("landing.footer")}
            </p>
          </div>
        </div>
      </main>

      <section className="relative z-10 px-4 landscape:px-6 py-12 landscape:py-20 border-t border-[var(--color-border)]">
        <div className="max-w-7xl mx-auto">
          <div className="grid landscape:grid-cols-3 gap-4 landscape:gap-6">
            {features.map((feature, i) => (
              <div key={feature.title} className="water-glass p-4 landscape:p-6 text-left animate-in" style={{ animationDelay: `${600 + i * 100}ms` }}>
                <feature.icon className="text-2xl landscape:text-3xl mb-3 block text-[var(--color-accent)]" aria-hidden="true" />
                <h3 className="font-semibold text-base landscape:text-lg text-white mb-2">{feature.title}</h3>
                <p className="text-sm landscape:text-base text-[var(--color-fg-muted)]">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="relative z-10 px-4 landscape:px-6 py-6 landscape:py-8 border-t border-[var(--color-border)]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <KoiLogo size={24} variant="dark" />
            <span className="font-medium text-white">Koino</span>
          </div>
          <p className="text-sm text-[var(--color-fg-subtle)]">
            {t("landing.builtWith")}
          </p>
          <nav className="flex items-center gap-6">
            <Link href="/privacy" className="link text-sm">Privacy</Link>
            <Link href="/terms" className="link text-sm">Terms</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}