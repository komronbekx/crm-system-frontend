import {
  ArrowRight,
  BarChart3,
  Building2,
  Check,
  ChevronDown,
  Clock,
  Globe,
  GraduationCap,
  Loader2,
  Menu,
  Phone,
  Play,
  Send,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  COMPARE_ROWS,
  FAQS,
  FEATURE_CARDS,
  formatUzs,
  LANDING_COPY,
  LANG_LABELS,
  METRICS,
  ONBOARDING_STEPS,
  PLANS,
  type BillingCycle,
  type Lang,
  type PlanKey,
} from "@/components/landing/landingData";
import { LandingRequestModal } from "@/components/landing/LandingRequestModal";
import { FlagIcon } from "@/components/layout/LanguageSwitcher";
import { useAuth } from "@/context/AuthContext";

export function LandingPage() {
  const navigate = useNavigate();
  const { user, demoLogin, logout } = useAuth();

  const [lang, setLang] = useState<Lang>("uz");
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        langMenuRef.current &&
        !langMenuRef.current.contains(e.target as Node)
      ) {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const [billing, setBilling] = useState<BillingCycle>("monthly");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [demoLoading, setDemoLoading] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoError, setDemoError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PlanKey>("pro");

  const t = LANDING_COPY[lang];

  const handleDemoLogin = async () => {
    setDemoError(null);
    setDemoLoading(true);
    try {
      await demoLogin();
      navigate("/dashboard");
    } catch {
      setDemoError(t.demoErr);
    } finally {
      setDemoLoading(false);
    }
  };

  const openModalWithPlan = (plan: PlanKey) => {
    setSelectedPlan(plan);
    setModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#050811] text-slate-100 antialiased selection:bg-white/20 selection:text-white">
      {/* Ambient background glow + subtle grid */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-44 left-1/2 h-[560px] w-[980px] -translate-x-1/2 rounded-full bg-indigo-500/18 blur-[130px]" />
        <div className="absolute right-[-140px] top-[34%] h-[420px] w-[420px] rounded-full bg-sky-400/10 blur-[120px]" />
        <div className="absolute bottom-[-130px] left-[-110px] h-[390px] w-[390px] rounded-full bg-violet-500/12 blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
        <div className="mx-auto max-w-7xl">
          <div className="flex h-16 items-center justify-between gap-4 rounded-2xl border border-white/[0.1] bg-[#0a0d14]/78 px-4 shadow-[0_20px_50px_-18px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl sm:rounded-full sm:px-5">
            <Link
              to="/"
              onClick={() => {
                setMobileMenuOpen(false);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="flex shrink-0 items-center gap-2.5"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-950 shadow-[0_6px_18px_-4px_rgba(255,255,255,0.35)]">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div className="leading-tight">
                <div className="font-['Onest'] text-base font-bold tracking-tight text-white">
                  Edulo
                </div>
                <div className="text-[10px] font-medium uppercase tracking-[0.14em] text-slate-400">
                  Platform
                </div>
              </div>
            </Link>

            <nav className="hidden items-center gap-1 whitespace-nowrap text-sm text-slate-300 lg:flex">
              <a
                href="#compare"
                className="rounded-full px-3.5 py-1.5 transition-colors hover:bg-white/[0.08] hover:text-white"
              >
                {t.navCompare}
              </a>
              <a
                href="#features"
                className="rounded-full px-3.5 py-1.5 transition-colors hover:bg-white/[0.08] hover:text-white"
              >
                {t.navFeatures}
              </a>
              <a
                href="#how"
                className="rounded-full px-3.5 py-1.5 transition-colors hover:bg-white/[0.08] hover:text-white"
              >
                {t.navHow}
              </a>
              <a
                href="#pricing"
                className="rounded-full px-3.5 py-1.5 transition-colors hover:bg-white/[0.08] hover:text-white"
              >
                {t.navPricing}
              </a>
              <a
                href="#faq"
                className="rounded-full px-3.5 py-1.5 transition-colors hover:bg-white/[0.08] hover:text-white"
              >
                {t.navFaq}
              </a>
            </nav>

            <div className="flex shrink-0 items-center gap-2">
              <div className="relative hidden sm:block" ref={langMenuRef}>
                <button
                  type="button"
                  onClick={() => setLangMenuOpen((prev) => !prev)}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-3 text-xs font-semibold uppercase text-slate-200 transition hover:border-white/25 hover:bg-white/[0.1]"
                >
                  <FlagIcon lang={lang} />
                  <span>{lang}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-150 ${
                      langMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {langMenuOpen && (
                  <div className="absolute right-0 z-50 mt-2 w-40 overflow-hidden rounded-[22px] border border-white/12 bg-[#0d111a]/95 p-1.5 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.75)] backdrop-blur-2xl">
                    {(["uz", "ru", "en"] as Lang[]).map((code) => {
                      const active = lang === code;
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => {
                            setLang(code);
                            setLangMenuOpen(false);
                          }}
                          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-medium transition ${
                            active
                              ? "bg-white text-slate-950"
                              : "text-slate-300 hover:bg-white/[0.08] hover:text-white"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <FlagIcon lang={code} />
                            <span>{LANG_LABELS[code]}</span>
                          </span>
                          {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <span className="hidden h-5 w-px bg-white/12 sm:block" />

              <button
                type="button"
                onClick={() => {
                  if (user) {
                    logout();
                  }
                  navigate("/login");
                }}
                className="cursor-pointer whitespace-nowrap rounded-full border border-white/12 bg-white/[0.05] px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-white/25 hover:bg-white/[0.1] hover:text-white"
              >
                {t.login}
              </button>

              <button
                type="button"
                onClick={() => openModalWithPlan("pro")}
                className="hidden cursor-pointer whitespace-nowrap rounded-full bg-white px-4.5 py-2 text-sm font-semibold text-slate-950 shadow-[0_8px_24px_-8px_rgba(255,255,255,0.4)] transition hover:bg-slate-100 sm:inline-flex"
              >
                {t.requestBtn}
              </button>

              <button
                type="button"
                aria-label="Menu"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-slate-200 transition hover:border-white/25 hover:bg-white/[0.1] lg:hidden"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="absolute left-3 right-3 top-full mt-2 rounded-[24px] border border-white/12 bg-[#0d111a]/95 p-3 shadow-[0_28px_70px_-16px_rgba(0,0,0,0.8)] backdrop-blur-2xl sm:left-6 sm:right-6 lg:hidden">
              <nav className="flex flex-col gap-0.5 text-sm font-medium text-slate-200">
                {[
                  { href: "#compare", label: t.navCompare },
                  { href: "#features", label: t.navFeatures },
                  { href: "#how", label: t.navHow },
                  { href: "#pricing", label: t.navPricing },
                  { href: "#faq", label: t.navFaq },
                ].map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-2xl px-4 py-2.5 transition hover:bg-white/[0.08] hover:text-white"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>

              <div className="mt-3 space-y-2.5 border-t border-white/10 pt-3 sm:hidden">
                <div className="grid grid-cols-3 gap-1 rounded-full border border-white/10 bg-white/[0.05] p-1 text-xs font-semibold">
                  {(["uz", "ru", "en"] as Lang[]).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setLang(code)}
                      className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full py-2 uppercase transition ${
                        lang === code
                          ? "bg-white text-slate-950 shadow-sm"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      <FlagIcon lang={code} />
                      <span>{code}</span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openModalWithPlan("pro");
                  }}
                  className="w-full cursor-pointer rounded-full bg-white px-4 py-2.5 text-center text-sm font-semibold text-slate-950 shadow-[0_8px_24px_-8px_rgba(255,255,255,0.4)] transition hover:bg-slate-100"
                >
                  {t.requestBtn}
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="relative z-10">
        {/* Hero */}
        <section className="mx-auto max-w-7xl px-4 pb-16 pt-14 text-center sm:px-6 sm:pt-20 lg:px-8">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.05] px-4 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-xl">
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
            <span>{t.badge}</span>
          </div>

          <h1 className="mx-auto mt-6 max-w-4xl font-['Onest'] text-4xl font-bold leading-[1.1] tracking-[-0.035em] text-white sm:text-5xl lg:text-[62px]">
            {t.heroTitle1}{" "}
            <span className="bg-gradient-to-r from-indigo-300 via-sky-300 to-cyan-200 bg-clip-text text-transparent">
              {t.heroTitle2}
            </span>{" "}
            {t.heroTitle3}
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
            {t.heroDesc}
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => void handleDemoLogin()}
              disabled={demoLoading}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-slate-950 shadow-[0_12px_34px_-10px_rgba(255,255,255,0.45)] transition hover:bg-slate-100 disabled:opacity-70 sm:w-auto"
            >
              {demoLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{t.demoLoadingText}</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" />
                  <span>{t.tryDemo}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => openModalWithPlan("pro")}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-xl transition hover:border-white/30 hover:bg-white/[0.12] sm:w-auto"
            >
              <span>{t.requestBtn}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {demoError && (
            <p className="mx-auto mt-4 max-w-md rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200 backdrop-blur">
              {demoError}
            </p>
          )}

          {/* Trust bar */}
          <div className="mx-auto mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 text-cyan-300" />
              {t.trust1}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-indigo-300" />
              {t.trust2}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BarChart3 className="h-3.5 w-3.5 text-emerald-300" />
              {t.trust3}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-violet-300" />
              {t.trust4}
            </span>
          </div>

          {/* Single crisp hero preview */}
          <div className="relative mx-auto mt-12 max-w-6xl">
            <div className="pointer-events-none absolute -inset-3 rounded-[36px] bg-gradient-to-r from-indigo-500/20 via-sky-400/12 to-violet-500/20 blur-3xl" />
            <div className="relative overflow-hidden rounded-[28px] border border-white/12 bg-[#0a0e1a] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.85)]">
              <div className="flex items-center justify-between border-b border-white/[0.07] bg-white/[0.02] px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500/75" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/75" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/75" />
                </div>
                <div className="rounded-full border border-white/[0.08] bg-white/[0.04] px-4 py-1 font-mono text-[11px] text-slate-400">
                  api.edulo.uz/dashboard
                </div>
                <div className="w-10" />
              </div>
              <img
                src="/screenshots/dashboard.jpg"
                alt="Edulo Dashboard"
                className="block h-auto w-full"
                loading="eager"
              />
            </div>
          </div>

          {/* Quick highlight strip */}
          <div className="mx-auto mt-10 grid max-w-5xl grid-cols-2 gap-4 lg:grid-cols-4">
            {METRICS.map((m) => {
              const Icon = m.icon;
              return (
                <div
                  key={m.value}
                  className="rounded-[24px] border border-white/[0.08] bg-white/[0.03] px-5 py-4 text-left backdrop-blur-xl transition hover:border-white/15 hover:bg-white/[0.05]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-['Onest'] text-2xl font-bold text-white tabular-nums sm:text-3xl">
                      {m.value}
                    </span>
                    <Icon className={`h-5 w-5 ${m.color}`} />
                  </div>
                  <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                    {m.label[lang]}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Side-by-side Before / After comparison */}
        <section
          id="compare"
          className="scroll-mt-24 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
        >
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cyan-300">
              {t.compareKicker}
            </p>
            <h2 className="mt-2 font-['Onest'] text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {t.compareTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
              {t.compareDesc}
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            {/* Before card */}
            <div className="rounded-[28px] border border-rose-500/20 bg-gradient-to-b from-rose-500/[0.06] to-white/[0.02] p-6 backdrop-blur-xl sm:p-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/10 px-3.5 py-1 text-xs font-semibold text-rose-300">
                <X className="h-3.5 w-3.5" />
                <span>{t.colBefore}</span>
              </div>

              <ul className="mt-6 space-y-5">
                {COMPARE_ROWS.map((row) => (
                  <li key={row.topic.en} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-500/15 text-rose-400">
                      <X className="h-3 w-3" />
                    </span>
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wide text-rose-300/90">
                        {row.topic[lang]}
                      </div>
                      <p className="mt-0.5 text-sm leading-relaxed text-slate-300">
                        {row.before[lang]}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* After card */}
            <div className="rounded-[28px] border border-emerald-500/25 bg-gradient-to-b from-emerald-500/[0.08] to-white/[0.02] p-6 shadow-xl shadow-emerald-500/5 backdrop-blur-xl sm:p-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-300">
                <Check className="h-3.5 w-3.5" />
                <span>{t.colAfter}</span>
              </div>

              <ul className="mt-6 space-y-5">
                {COMPARE_ROWS.map((row) => (
                  <li key={row.topic.en} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                      <Check className="h-3 w-3" />
                    </span>
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wide text-emerald-300">
                        {row.topic[lang]}
                      </div>
                      <p className="mt-0.5 text-sm leading-relaxed text-slate-200">
                        {row.after[lang]}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Features Bento Grid */}
        <section
          id="features"
          className="scroll-mt-24 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
        >
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-300">
              {t.featuresKicker}
            </p>
            <h2 className="mt-2 font-['Onest'] text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {t.featuresTitle}
            </h2>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title.en}
                  className="group rounded-[26px] border border-white/[0.08] bg-white/[0.03] p-6 backdrop-blur-xl transition duration-200 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.055]"
                >
                  <div
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-full border ${card.color}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-['Onest'] text-lg font-semibold text-white">
                    {card.title[lang]}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {card.desc[lang]}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Realistic 4-Step Onboarding Timeline */}
        <section
          id="how"
          className="scroll-mt-24 mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8"
        >
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cyan-300">
              {t.howKicker}
            </p>
            <h2 className="mt-2 font-['Onest'] text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {t.howTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
              {t.howDesc}
            </p>
          </div>

          <div className="relative mt-12">
            {/* Vertical connector line */}
            <div className="absolute bottom-6 left-[27px] top-6 hidden w-px bg-gradient-to-b from-white/30 via-white/15 to-transparent sm:block" />

            <div className="space-y-4">
              {ONBOARDING_STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.num}
                    className="relative flex flex-col gap-4 rounded-[26px] border border-white/[0.08] bg-white/[0.03] p-5 backdrop-blur-xl transition hover:border-white/20 hover:bg-white/[0.05] sm:flex-row sm:items-start sm:gap-6 sm:p-6"
                  >
                    <div className="relative z-10 flex shrink-0 items-center gap-3 sm:flex-col sm:gap-1.5">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/15 bg-white/[0.07] text-white shadow-lg">
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className="font-mono text-[11px] font-bold text-slate-500">
                        {step.num}
                      </span>
                    </div>

                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-['Onest'] text-lg font-semibold text-white">
                          {step.title[lang]}
                        </h3>
                        <span className="rounded-full border border-white/12 bg-white/[0.06] px-3 py-1 text-[11px] font-semibold text-cyan-200">
                          {step.time[lang]}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-slate-400">
                        {step.desc[lang]}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section
          id="pricing"
          className="scroll-mt-24 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
        >
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-300">
              {t.pricingKicker}
            </p>
            <h2 className="mt-2 font-['Onest'] text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {t.pricingTitle}
            </h2>
            <p className="mt-3 text-sm text-slate-400 sm:text-base">
              {t.pricingDesc}
            </p>

            {/* Billing toggle */}
            <div className="mt-7 inline-flex items-center rounded-full border border-white/12 bg-white/[0.05] p-1 backdrop-blur-xl">
              <button
                type="button"
                onClick={() => setBilling("monthly")}
                className={`cursor-pointer rounded-full px-5 py-2 text-sm font-semibold transition ${
                  billing === "monthly"
                    ? "bg-white text-slate-950 shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {t.monthly}
              </button>
              <button
                type="button"
                onClick={() => setBilling("yearly")}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition ${
                  billing === "yearly"
                    ? "bg-white text-slate-950 shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <span>{t.yearly}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    billing === "yearly"
                      ? "bg-emerald-500/15 text-emerald-700"
                      : "bg-emerald-500/20 text-emerald-300"
                  }`}
                >
                  {t.saveBadge}
                </span>
              </button>
            </div>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {PLANS.map((plan) => {
              const displayPrice =
                billing === "yearly" ? plan.yearlyMonthly : plan.monthly;
              return (
                <div
                  key={plan.key}
                  className={`relative flex flex-col rounded-[28px] border p-7 backdrop-blur-xl transition ${
                    plan.popular
                      ? "border-white/30 bg-gradient-to-b from-white/[0.1] to-white/[0.03] shadow-[0_24px_70px_-20px_rgba(99,102,241,0.3)]"
                      : "border-white/[0.08] bg-white/[0.03] hover:border-white/20"
                  }`}
                >
                  {plan.popular && (
                    <span className="absolute -top-3.5 right-6 rounded-full bg-white px-3.5 py-1 text-xs font-bold text-slate-950 shadow-lg">
                      {t.popular}
                    </span>
                  )}

                  <h3 className="font-['Onest'] text-xl font-bold text-white">
                    {plan.name[lang]}
                  </h3>
                  <p className="mt-1 text-sm text-slate-400">
                    {plan.subtitle[lang]}
                  </p>

                  <div className="mt-6 min-h-[112px]">
                    {billing === "yearly" ? (
                      <>
                        <div className="text-sm font-medium text-slate-500 line-through tabular-nums">
                          {formatUzs(plan.monthly)} {t.perMonth}
                        </div>
                        <div className="mt-0.5 flex items-baseline gap-1.5">
                          <span className="font-['Onest'] text-4xl font-bold tracking-tight text-white tabular-nums">
                            {formatUzs(displayPrice)}
                          </span>
                          <span className="text-sm text-slate-400">
                            {t.perMonth}
                          </span>
                        </div>
                        <p className="mt-2 text-xs text-slate-300 tabular-nums">
                          {t.yearlyTotalPrefix}{" "}
                          <span className="font-semibold text-white">
                            {formatUzs(plan.yearlyTotal)}
                          </span>{" "}
                          {t.yearlyTotalSuffix}
                        </p>
                        <div className="mt-2 inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 tabular-nums">
                          <Check className="h-3 w-3" />
                          <span>
                            {t.yearlySavePrefix} {formatUzs(plan.yearlySavings)}{" "}
                            so‘m ({t.saveBadge})
                          </span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-baseline gap-1.5 pt-2">
                          <span className="font-['Onest'] text-4xl font-bold tracking-tight text-white tabular-nums">
                            {formatUzs(displayPrice)}
                          </span>
                          <span className="text-sm text-slate-400">
                            {t.perMonth}
                          </span>
                        </div>
                        <p className="mt-2.5 text-xs text-slate-400">
                          {t.monthlyNote}
                        </p>
                      </>
                    )}
                  </div>

                  <div className="my-5 h-px w-full bg-white/[0.08]" />

                  <ul className="flex-1 space-y-3 text-sm text-slate-300">
                    {plan.features[lang].map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => openModalWithPlan(plan.key)}
                    className={`mt-7 w-full cursor-pointer rounded-full py-3 text-sm font-semibold transition ${
                      plan.popular
                        ? "bg-white text-slate-950 shadow-[0_10px_28px_-8px_rgba(255,255,255,0.4)] hover:bg-slate-100"
                        : "border border-white/12 bg-white/[0.06] text-white hover:border-white/25 hover:bg-white/[0.12]"
                    }`}
                  >
                    {t.choosePlan}
                  </button>
                </div>
              );
            })}
          </div>

          {billing === "monthly" && (
            <p className="mt-6 text-center text-xs text-slate-400">
              {t.yearlyHint}
            </p>
          )}
        </section>

        {/* FAQ */}
        <section
          id="faq"
          className="scroll-mt-24 mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8"
        >
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-300">
              {t.faqKicker}
            </p>
            <h2 className="mt-2 font-['Onest'] text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {t.faqTitle}
            </h2>
          </div>

          <div className="mt-10 space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q.en}
                  className="overflow-hidden rounded-[22px] border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl transition hover:border-white/18"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-4 text-left text-sm font-semibold text-white sm:text-base"
                  >
                    <span>{item.q[lang]}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 ${
                        isOpen ? "rotate-180 text-white" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-white/[0.06] px-6 py-4 text-sm leading-relaxed text-slate-400">
                      {item.a[lang]}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Telegram Channel Banner */}
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-5 rounded-[28px] border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl sm:flex-row sm:items-center sm:p-8">
            <div className="flex items-start gap-4 sm:items-center">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-slate-950 shadow-md">
                <Send className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-['Onest'] text-lg font-bold tracking-[-0.02em] text-white sm:text-xl">
                  {lang === "ru"
                    ? "Официальный канал Edulo"
                    : lang === "en"
                      ? "Official Edulo channel"
                      : "Edulo rasmiy Telegram kanali"}
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  {lang === "ru"
                    ? "Обновления платформы, инструкции и важные новости — без спама."
                    : lang === "en"
                      ? "Platform updates, guides, and important news — no spam."
                      : "Platforma yangilanishlari, qo'llanmalar va muhim xabarlar."}
                </p>
              </div>
            </div>

            <a
              href="https://t.me/edulo_uz"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-white/[0.07] px-5 py-2.5 text-sm font-semibold text-white transition hover:border-white/30 hover:bg-white/[0.14] sm:w-auto"
            >
              <Send className="h-4 w-4 text-cyan-300" />
              <span>
                {lang === "ru"
                  ? "Перейти в канал"
                  : lang === "en"
                    ? "Open channel"
                    : "Kanalga o'tish"}
              </span>
            </a>
          </div>
        </section>

        {/* Final CTA */}
        <section className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[32px] border border-white/12 bg-gradient-to-br from-indigo-500/18 via-white/[0.04] to-cyan-400/12 px-6 py-12 text-center backdrop-blur-2xl sm:px-12 sm:py-16">
            <h2 className="mx-auto max-w-2xl font-['Onest'] text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {t.ctaTitle}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {t.ctaDesc}
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => void handleDemoLogin()}
                disabled={demoLoading}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-slate-950 shadow-[0_12px_34px_-10px_rgba(255,255,255,0.45)] transition hover:bg-slate-100 disabled:opacity-70 sm:w-auto"
              >
                {demoLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Play className="h-4 w-4 fill-current" />
                )}
                <span>{t.tryDemo}</span>
              </button>
              <button
                type="button"
                onClick={() => openModalWithPlan("pro")}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.07] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/[0.14] sm:w-auto"
              >
                <span>{t.requestBtn}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/[0.08] bg-[#050810]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 text-xs text-slate-400 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-5 sm:flex-row">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-cyan-400 shadow-lg shadow-indigo-500/20 ring-1 ring-white/20">
                <GraduationCap className="h-4.5 w-4.5 text-white" />
              </div>
              <div className="leading-tight">
                <div className="font-['Onest'] text-sm font-bold tracking-tight text-white">
                  Edulo
                </div>
                <div className="text-[11px] text-slate-500">{t.footerCopy}</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <a
                href="https://t.me/edulo_uz"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.04] px-3.5 py-1.5 text-slate-300 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
              >
                <Send className="h-3.5 w-3.5 text-cyan-300" />
                <span>@edulo_uz</span>
              </a>
              <a
                href="tel:+998999357779"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.04] px-3.5 py-1.5 tabular-nums text-slate-300 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
              >
                <Phone className="h-3.5 w-3.5 text-emerald-300" />
                <span>+998 99 935 77 79</span>
              </a>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.06] bg-white/[0.02] px-3.5 py-1.5 text-slate-400">
                <Clock className="h-3.5 w-3.5 text-slate-500" />
                <span>Du–Ju, 09:00–18:00</span>
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-3 border-t border-white/[0.06] pt-6 sm:flex-row">
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
              <a href="#compare" className="transition hover:text-white">
                {t.navCompare}
              </a>
              <a href="#features" className="transition hover:text-white">
                {t.navFeatures}
              </a>
              <a href="#pricing" className="transition hover:text-white">
                {t.navPricing}
              </a>
              <Link
                to={user ? "/dashboard" : "/login"}
                className="transition hover:text-white"
              >
                {user ? t.cabinet : t.login}
              </Link>
              <Link to="/privacy" className="transition hover:text-white">
                Maxfiylik siyosati
              </Link>
              <Link to="/terms" className="transition hover:text-white">
                Foydalanish shartlari
              </Link>
              <Link to="/cookies" className="transition hover:text-white">
                Cookie siyosati
              </Link>
            </div>
            <span className="text-[11px] text-slate-500">
              Toshkent, O'zbekiston
            </span>
          </div>
        </div>
      </footer>

      <LandingRequestModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        t={t}
        selectedPlan={selectedPlan}
        onPlanChange={setSelectedPlan}
        billing={billing}
        onBillingChange={setBilling}
      />
    </div>
  );
}

export default LandingPage;
