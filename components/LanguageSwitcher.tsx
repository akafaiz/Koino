"use client";

import { useLanguage } from "@/context/LanguageContext";
import { Globe, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="relative">
      <button
        onClick={() => setLanguage(language === "en" ? "id" : "en")}
        className="btn btn-ghost gap-2 px-3 py-2 text-sm min-w-[80px] justify-center"
        aria-label={language === "en" ? "Switch to Indonesian" : "Beralih ke English"}
        title={language === "en" ? "Switch to Indonesian" : "Beralih ke English"}
      >
        <Globe className="w-4 h-4" />
        <span className="font-mono font-semibold text-xs uppercase tracking-wider">
          {language.toUpperCase()}
        </span>
        <ChevronDown className="w-3 h-3 transition-transform duration-200" />
      </button>
    </div>
  );
}

export function LanguageToggle() {
  const { language, toggleLanguage } = useLanguage();

  const bgColor = language === "en" ? "bg-[var(--color-accent)] text-white" : "bg-[var(--color-cyan)] text-[var(--color-bg)]";
  const slideBg = language === "en" ? "bg-[var(--color-cyan)] translate-x-full" : "bg-[var(--color-accent)] -translate-x-full";
  const ariaLabel = language === "en" ? "Switch to Indonesian" : "Beralih ke English";

  return (
    <button
      onClick={toggleLanguage}
      className={cn(
        "relative px-4 py-2 rounded-[var(--radius-md)] font-mono text-xs font-semibold uppercase tracking-wider",
        "transition-all duration-200 var(--ease-spring)",
        "overflow-hidden",
        bgColor,
        "shadow-[var(--shadow-hard)]"
      )}
      aria-label={ariaLabel}
      title={ariaLabel}
    >
      <span className="relative z-10">{language.toUpperCase()}</span>
      <span
        className={cn(
          "absolute inset-0 transition-all duration-300 var(--ease-spring)",
          slideBg
        )}
        aria-hidden="true"
      />
    </button>
  );
}