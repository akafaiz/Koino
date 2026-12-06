"use client";

import { useLanguage } from "@/context/LanguageContext";
import { KoiLogo, WindowFrame, Button, Card } from "@/components";
import Link from "next/link";
import { ArrowLeft, Shield, FileText, Lock, User, Database, Trash2, Clock, Mail, AlertTriangle } from "lucide-react";

export default function PrivacyPage() {
  const { t } = useLanguage();

  const sections = [
    {
      icon: Shield,
      title: t("privacy.dataCollection"),
      items: [
        t("privacy.dataCollection.1"),
        t("privacy.dataCollection.2"),
        t("privacy.dataCollection.3"),
      ],
    },
    {
      icon: Database,
      title: t("privacy.dataStorage"),
      items: [
        t("privacy.dataStorage.1"),
        t("privacy.dataStorage.2"),
        t("privacy.dataStorage.3"),
      ],
    },
    {
      icon: Lock,
      title: t("privacy.dataSecurity"),
      items: [
        t("privacy.dataSecurity.1"),
        t("privacy.dataSecurity.2"),
        t("privacy.dataSecurity.3"),
      ],
    },
    {
      icon: User,
      title: t("privacy.userRights"),
      items: [
        t("privacy.userRights.1"),
        t("privacy.userRights.2"),
        t("privacy.userRights.3"),
      ],
    },
    {
      icon: Trash2,
      title: t("privacy.dataRetention"),
      items: [
        t("privacy.dataRetention.1"),
        t("privacy.dataRetention.2"),
      ],
    },
    {
      icon: Mail,
      title: t("privacy.contact"),
      items: [
        t("privacy.contact.1"),
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col relative">
      <div className="pixel-grid" />

      <main className="flex-1 relative z-10 px-4 landscape:px-6 py-8 landscape:py-12 max-w-4xl mx-auto w-full">
        <div className="mb-8 landscape:mb-12">
          <Link href="/" className="inline-flex items-center gap-2 text-[var(--color-fg-muted)] hover:text-[var(--color-accent)] transition-colors mb-6">
            <ArrowLeft className="w-4 h-4" />
            {t("common.back")}
          </Link>
          <h1 className="text-3xl landscape:text-4xl font-extrabold tracking-tight text-white">
            {t("privacy.title")}
          </h1>
          <p className="mt-3 text-[var(--color-fg-muted)]">
            {t("privacy.lastUpdated")} <span className="text-white">2026-12-06</span>
          </p>
        </div>

        <WindowFrame className="space-y-6">
          {sections.map((section, i) => (
            <Card key={section.title} className="water-glass p-4 landscape:p-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 flex items-center justify-center bg-[var(--color-accent-muted)] border border-[var(--color-accent)] rounded-[var(--radius-lg)] shrink-0">
                  <section.icon className="w-5 h-5 text-[var(--color-accent)]" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-white mb-3">{section.title}</h3>
                  <ul className="space-y-2 text-[var(--color-fg-muted)] text-sm">
                    {section.items.map((item, j) => (
                      <li key={j} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] mt-2 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Card>
          ))}

          <div className="pt-4 border-t border-white/10">
            <p className="text-xs text-[var(--color-fg-subtle)] text-center">
              {t("privacy.footer")}
            </p>
          </div>
        </WindowFrame>
      </main>
    </div>
  );
}