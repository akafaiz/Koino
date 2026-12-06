"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import {
  WindowFrame,
  Button,
  Card,
  KoiHighlight,
  KoiBox,
} from "@/components";
import { Target, Lightbulb, Shield, Zap, Users, Calculator, Package, BarChart3, ArrowRight, ArrowLeft, Sparkles, Rocket } from "lucide-react";

export default function AboutPage() {
  const { t } = useLanguage();
  const { signInDemo } = useAuth();
  const router = useRouter();

  const handleDemoLogin = async () => {
    const { error } = await signInDemo();
    if (!error) {
      router.push("/pos");
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col relative">
      <div className="pixel-grid" />

      <main className="flex-1 relative z-10 px-4 landscape:px-6 py-8 landscape:py-12 max-w-5xl mx-auto w-full">
        <div className="mb-8 landscape:mb-12 text-center">
          <span className="badge badge-cyan mb-4 inline-block">
            <Sparkles className="w-3 h-3 mr-1" />
            {t("about.tagline")}
          </span>
          <h1 className="text-3xl landscape:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.05]">
            {t("about.title")}<br /><span className="text-[var(--color-accent)]">{t("about.titleHighlight")}</span>
          </h1>
          <p className="mt-4 landscape:mt-6 text-base md:text-lg text-[var(--color-fg-muted)] max-w-2xl mx-auto">
            {t("about.description")}
          </p>
        </div>

        <WindowFrame title={t("about.philosophy.title")} className="mb-6 landscape:mb-8">
          <div className="space-y-6 landscape:space-y-8">
            <div className="flex flex-col md:flex-row gap-6 landscape:gap-8 items-start">
              <div className="w-16 h-16 landscape:w-20 landscape:h-20 flex items-center justify-center bg-[var(--color-accent-muted)] border border-[var(--color-accent)] rounded-[var(--radius-lg)] shrink-0">
                <Target className="w-8 h-8 landscape:w-10 landscape:h-10 text-[var(--color-accent)]" />
              </div>
              <div className="flex-1 space-y-3 landscape:space-y-4">
                <h3 className="font-semibold text-lg landscape:text-xl text-white">
                  <KoiHighlight>{t("about.philosophy.koi")}</KoiHighlight>
                </h3>
                <p className="text-[var(--color-fg-muted)] text-base leading-relaxed">
                  {t("about.philosophy.koiDesc")}
                </p>
              </div>
            </div>

            <div className="flex flex-col md:flex-row gap-6 landscape:gap-8 items-start">
              <div className="w-16 h-16 landscape:w-20 landscape:h-20 flex items-center justify-center bg-[var(--color-cyan-muted)] border border-[var(--color-cyan)] rounded-[var(--radius-lg)] shrink-0">
                <Calculator className="w-8 h-8 landscape:w-10 landscape:h-10 text-[var(--color-cyan)]" />
              </div>
              <div className="flex-1 space-y-3 landscape:space-y-4">
                <h3 className="font-semibold text-lg landscape:text-xl text-white">
                  <KoiHighlight color="#00D4FF">{t("about.philosophy.coin")}</KoiHighlight>
                </h3>
                <p className="text-[var(--color-fg-muted)] text-base leading-relaxed">
                  {t("about.philosophy.coinDesc")}
                </p>
              </div>
            </div>

            <div className="water-glass p-4 landscape:p-6 rounded-[var(--radius-lg)] border-t border-white/30 border-l border-white/25">
              <h4 className="font-semibold text-white mb-3 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[var(--color-lime)]" />
                <KoiBox>{t("about.philosophy.combined")}</KoiBox>
              </h4>
              <p className="text-[var(--color-fg-muted)] text-base leading-relaxed">
                {t("about.philosophy.combinedDesc")}
              </p>
            </div>
          </div>
        </WindowFrame>

        <WindowFrame title={t("about.problem.title")} className="mb-6 landscape:mb-8">
          <div className="space-y-4 landscape:space-y-6">
            <p className="text-[var(--color-fg-muted)] text-base leading-relaxed">
              {t("about.problem.intro")}
            </p>

            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 landscape:gap-6">
              {[
                { icon: Calculator, title: t("about.problem.manual.title"), desc: t("about.problem.manual.desc"), color: "#EF4444" },
                { icon: Users, title: t("about.problem.mixed.title"), desc: t("about.problem.mixed.desc"), color: "#F59E0B" },
                { icon: Shield, title: t("about.problem.modern.title"), desc: t("about.problem.modern.desc"), color: "#00D4FF" },
              ].map((problem) => (
                <Card key={problem.title} className="water-glass p-4 landscape:p-5">
                  <div className="w-10 h-10 landscape:w-12 landscape:h-12 flex items-center justify-center bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-[var(--radius-md)] mb-3">
                    <problem.icon className="w-5 h-5 landscape:w-6 landscape:h-6" style={{ color: problem.color }} />
                  </div>
                  <h4 className="font-semibold text-white mb-2">
                    <KoiHighlight color={problem.color}>{problem.title}</KoiHighlight>
                  </h4>
                  <p className="text-sm landscape:text-base text-[var(--color-fg-muted)]">{problem.desc}</p>
                </Card>
              ))}
            </div>
          </div>
        </WindowFrame>

        <WindowFrame title={t("about.features.title")} className="mb-6 landscape:mb-8">
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4 landscape:gap-6">
            {[
              { icon: Zap, title: t("about.features.pos.title"), desc: t("about.features.pos.desc"), highlight: t("about.features.pos.highlight"), color: "#FF5A1F" },
              { icon: Package, title: t("about.features.catalog.title"), desc: t("about.features.catalog.desc"), highlight: t("about.features.catalog.highlight"), color: "#00D4FF" },
              { icon: BarChart3, title: t("about.features.reports.title"), desc: t("about.features.reports.desc"), highlight: t("about.features.reports.highlight"), color: "#22C55E" },
              { icon: Rocket, title: t("about.features.demo.title"), desc: t("about.features.demo.desc"), highlight: t("about.features.demo.highlight"), color: "#A8FF00" },
            ].map((feature) => (
              <Card key={feature.title} className="water-glass p-4 landscape:p-5 h-full">
                <div className="w-12 h-12 landscape:w-14 landscape:h-14 flex items-center justify-center bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-[var(--radius-lg)] mb-4">
                  <feature.icon className="w-6 h-6 landscape:w-7 landscape:h-7" style={{ color: feature.color }} />
                </div>
                <h4 className="font-semibold text-white mb-2">
                  <KoiHighlight color={feature.color}>{feature.title}</KoiHighlight>
                </h4>
                <p className="text-sm landscape:text-base text-[var(--color-fg-muted)] mb-3">{feature.desc}</p>
                <div className="pt-3 border-t border-white/10">
                  <span className="text-xs font-medium" style={{ color: feature.color }}>
                    <KoiBox>{feature.highlight}</KoiBox>
                  </span>
                </div>
              </Card>
            ))}
          </div>
        </WindowFrame>

        <div className="grid md:grid-cols-2 gap-6 landscape:gap-8">
          <Card className="water-glass p-6 landscape:p-8 text-center">
            <div className="w-20 h-20 mx-auto flex items-center justify-center bg-[var(--color-accent-muted)] border border-[var(--color-accent)] rounded-[var(--radius-xl)] mb-6">
              <Rocket className="w-10 h-10 text-[var(--color-accent)]" />
            </div>
            <h3 className="font-semibold text-xl landscape:text-2xl text-white mb-4">
              <KoiHighlight>{t("about.cta.ready.title")}</KoiHighlight>
            </h3>
            <p className="text-[var(--color-fg-muted)] text-base mb-6">{t("about.cta.ready.desc")}</p>
            <div className="flex flex-col sm:flex-row gap-3 landscape:gap-4 justify-center">
              <Button variant="primary" size="lg" className="min-w-[180px] landscape:min-w-[200px]" onClick={handleDemoLogin}>
                <ArrowRight className="w-4 h-4 ml-2" />
                {t("about.cta.demo")}
              </Button>
              <Link href="/">
                <Button variant="secondary" size="lg" className="min-w-[180px] landscape:min-w-[200px]">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  {t("about.cta.back")}
                </Button>
              </Link>
            </div>
          </Card>

          <Card className="water-glass p-6 landscape:p-8">
            <h3 className="font-semibold text-xl landscape:text-2xl text-white mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[var(--color-lime)]" />
              <KoiHighlight>{t("about.cta.showcase.title")}</KoiHighlight>
            </h3>
            <div className="space-y-3 landscape:space-y-4">
              {[
                t("about.cta.showcase.item1"),
                t("about.cta.showcase.item2"),
                t("about.cta.showcase.item3"),
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3 landscape:gap-4 water-glass p-3 landscape:p-4 rounded-[var(--radius-md)]">
                  <div className="w-8 h-8 flex items-center justify-center bg-[var(--color-cyan-muted)] border border-[var(--color-cyan)] rounded-[var(--radius-md)] shrink-0 mt-0.5">
                    <span className="font-bold text-[var(--color-cyan)] text-sm">{i + 1}</span>
                  </div>
                  <p className="text-[var(--color-fg-muted)] text-sm landscape:text-base">{item}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="mt-8 landscape:mt-12 text-center">
          <p className="text-xs text-[var(--color-fg-subtle)]">
            {t("about.footer")}
          </p>
        </div>
      </main>
    </div>
  );
}