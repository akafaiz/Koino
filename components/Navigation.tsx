"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { KoiLogo, Button, Badge } from "@/components";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Menu, X, LayoutDashboard, Package, BarChart3, Settings, LogOut, User, CreditCard } from "lucide-react";
import { SignInButton, SignUpButton, UserButton, useAuth as useClerkAuth } from "@clerk/nextjs";

export function Navigation() {
  const { user, isDemo, signOut } = useAuth();
  const { t } = useLanguage();
  const { isSignedIn } = useClerkAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const NAV_ITEMS = [
    { href: "/pos", label: t("nav.pos"), icon: LayoutDashboard },
    { href: "/katalog", label: t("nav.catalog"), icon: Package },
    { href: "/laporan", label: t("nav.reports"), icon: BarChart3 },
  ];

  const PORTRAIT_TABS = [
    { href: "/pos", label: t("nav.pos"), icon: LayoutDashboard },
    { href: "/katalog", label: t("nav.catalog"), icon: Package },
    { href: "/laporan", label: t("nav.reports"), icon: BarChart3 },
    { href: "/settings", label: t("nav.settings"), icon: Settings },
  ];

  const handleSignOut = async () => {
    await signOut();
    setSettingsOpen(false);
  };

  return (
    <>
      {/* Landscape: Horizontal top navigation bar */}
      <header className="landscape:flex portrait:hidden relative z-40 sticky top-0 px-4 md:px-6 py-2 landscape:py-3 backdrop-blur-sm bg-[rgba(6,13,31,0.9)] border-b border-[var(--color-border)]">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/pos" className="flex items-center gap-2" aria-label="Koino POS">
              <KoiLogo size={24} variant="dark" />
              <span className="font-semibold text-base text-[var(--color-fg)] tracking-tight">Koino</span>
            </Link>
            <Badge variant="cyan" className="inline-flex">POS</Badge>
          </div>

          <nav className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="btn btn-ghost gap-2 px-3 py-2 text-sm"
              >
                <item.icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>

          <div className="relative">
            <div className="flex items-center gap-3">
              <LanguageSwitcher />
              <div className="flex items-center gap-4 pl-4 border-l border-[var(--color-border)]">
                {(user || isSignedIn) && (
                  <div className="flex items-center gap-2">
                    <Badge variant="muted" className="text-[var(--color-cyan)] border-[var(--color-cyan)] bg-[var(--color-cyan-muted)]">
                      {isDemo ? t("login.demoMode") : t("settings.liveMode")}
                    </Badge>
                  </div>
                )}
                <div className="relative">
                  <button
                    onClick={() => setSettingsOpen(!settingsOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-[var(--radius-md)] hover:bg-[var(--color-bg-elevated)] text-[var(--color-fg-muted)]"
                    aria-label={t("nav.settings")}
                  >
                    <Settings className="w-5 h-5" />
                  </button>
                  {settingsOpen && (
                    <div className="absolute right-0 top-full mt-2 w-56 card p-2 animate-slide-down shadow-[var(--shadow-lg)]">
                      <div className="px-2 py-3 border-b border-[var(--color-border)]">
                        <p className="font-medium text-sm text-[var(--color-fg)]">{t("nav.settings")}</p>
                        <p className="text-xs text-[var(--color-fg-subtle)] truncate">{user?.email}</p>
                        {isDemo && (
                          <Badge variant="cyan" className="mt-1">{t("login.demoMode")}</Badge>
                        )}
                      </div>
                      <Link
                        href="/settings"
                        className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] hover:bg-[var(--color-bg-elevated)] rounded-[var(--radius-md)]"
                        onClick={() => setSettingsOpen(false)}
                      >
                        <User className="w-4 h-4" />
                        {t("nav.profile")}
                      </Link>
                      <Link
                        href="/settings"
                        className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] hover:bg-[var(--color-bg-elevated)] rounded-[var(--radius-md)]"
                        onClick={() => setSettingsOpen(false)}
                      >
                        <CreditCard className="w-4 h-4" />
                        {t("nav.history")}
                      </Link>
                      <div className="border-t border-[var(--color-border)] my-2" />
                      <button
                        onClick={handleSignOut}
                        className="flex items-center gap-2 w-full px-3 py-2 text-sm text-[var(--color-error)] hover:bg-[rgba(239,68,68,0.1)] rounded-[var(--radius-md)]"
                      >
                        <LogOut className="w-4 h-4" />
                        {t("nav.logout")}
                      </button>
                    </div>
                  )}
                </div>
                
                {/* Clerk Authentication */}
                {!isSignedIn && (
                  <div className="flex items-center gap-2">
                    <SignInButton mode="modal">
                      <Button variant="ghost" size="sm">
                        {t("common.signIn")}
                      </Button>
                    </SignInButton>
                    <SignUpButton mode="modal">
                      <Button variant="primary" size="sm">
                        {t("common.signUp")}
                      </Button>
                    </SignUpButton>
                  </div>
                )}
                {isSignedIn && (
                  <UserButton 
                    appearance={{
                      elements: {
                        avatarBox: "w-8 h-8",
                        userButtonPopoverActions: "flex-col gap-1",
                      },
                    }}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Portrait: Bottom tab bar */}
      <nav className="portrait:fixed landscape:hidden bottom-0 left-0 right-0 z-50 flex items-center justify-around bg-[rgba(6,13,31,0.95)] backdrop-blur-sm border-t border-[var(--color-border)] px-2 py-1.5">
        {PORTRAIT_TABS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex flex-col items-center gap-1 px-3 py-2 text-[var(--color-fg-muted)] hover:text-[var(--color-accent)] transition-colors duration-150 min-w-[60px]"
          >
            <item.icon className="w-6 h-6" />
            <span className="text-xs font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>

      {/* Portrait: Mobile drawer menu (for settings/logout) */}
      {mobileMenuOpen && (
        <div className="md:hidden">
          <div className="fixed inset-0 z-50 bg-[rgba(6,13,31,0.95)] animate-fade-in" onClick={() => setMobileMenuOpen(false)}>
            <div className="absolute right-0 top-0 h-full w-full max-w-sm bg-[var(--color-bg-card)] border-l border-[var(--color-border)] p-6 animate-slide-in">
            <div className="flex items-center justify-between mb-6">
              <Link href="/pos" className="flex items-center gap-2" aria-label="Koino POS">
                <KoiLogo size={28} variant="dark" />
                <span className="font-semibold text-lg text-[var(--color-fg)] tracking-tight">Koino</span>
              </Link>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-[var(--radius-md)] hover:bg-[var(--color-bg-elevated)] text-[var(--color-fg-muted)]"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <nav className="flex flex-col gap-2 mb-6">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="btn btn-ghost gap-3 px-4 py-3 text-left text-base"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </Link>
              ))}
            </nav>

            <div className="border-t border-[var(--color-border)] pt-6">
              {(user || isSignedIn) && (
                <div className="mb-4 p-3 rounded-[var(--radius-md)] bg-[var(--color-bg-elevated)]">
                  <p className="text-xs text-[var(--color-fg-subtle)]">{user?.email}</p>
                  {isDemo && <Badge variant="cyan" className="mt-2">{t("login.demoMode")}</Badge>}
                </div>
              )}
              <Link
                href="/settings"
                className="btn btn-secondary w-full justify-start gap-3 mb-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Settings className="w-5 h-5" />
                {t("nav.settings")}
              </Link>
              <button
                onClick={handleSignOut}
                className="btn btn-danger w-full justify-start gap-3"
              >
                <LogOut className="w-5 h-5" />
                {t("nav.logout")}
              </button>
              
              {/* Clerk Authentication in mobile menu */}
              {!isSignedIn && (
                <div className="mt-4 space-y-2">
                  <SignInButton mode="modal">
                    <Button variant="secondary" size="md" className="w-full">
                      {t("common.signIn")}
                    </Button>
                  </SignInButton>
                  <SignUpButton mode="modal">
                    <Button variant="primary" size="md" className="w-full">
                      {t("common.signUp")}
                    </Button>
                  </SignUpButton>
                </div>
              )}
              {isSignedIn && (
                <div className="mt-4">
                  <UserButton 
                    appearance={{
                      elements: {
                        avatarBox: "w-10 h-10",
                      },
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      )}

      <style jsx>{`
        @keyframes slide-in {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        .animate-slide-in { animation: slide-in var(--transition-base) ease-out forwards; }
      `}</style>
    </>
  );
}