"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Building2,
  Check,
  ChefHat,
  ChevronDown,
  Coffee,
  CreditCard,
  Gamepad2,
  QrCode,
  Store,
  Tablet,
  Utensils,
} from "lucide-react";
import { HeartOsLogo } from "@/components/shared/HeartOsLogo";
import { AmbientBackdrop } from "@/components/shared/AmbientBackdrop";
import { SaasNavbar } from "@/components/marketing/SaasNavbar";
import { HeroCollage } from "@/components/marketing/HeroCollage";
import { cn } from "@/lib/utils";

const reveal = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 as const },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
};

const PRODUCT_TABS = [
  {
    id: "guest",
    label: "Guest Menu",
    title: "Make every guest experience special.",
    desc: "A quick scan opens your menu right on their phone. Guests can browse dishes, order together, see when food is ready, play a game while waiting, and pay with ease.",
    highlights: [
      "Unique QR code for every table",
      "Shared table order with a live cooking countdown",
      "Easy bill splitting, tipping, and instant receipts",
    ],
    demoHref: "/guest/T4",
  },
  {
    id: "staff",
    label: "Team & Floor",
    title: "Keep your team together on busy nights.",
    desc: "Check incoming orders before sending them to the kitchen, see which tables are open or waiting, and receive gentle alerts whenever a guest needs help.",
    highlights: [
      "Clear map of every table and dining area",
      "Quick order checks before dishes reach the kitchen",
      "Instant alerts for water, napkins, or the bill",
    ],
    demoHref: "/staff",
  },
  {
    id: "kds",
    label: "Kitchen Screen",
    title: "A calmer, clearer kitchen pass.",
    desc: "Every dish goes straight to the right station—grill, curry, or bar—with easy-to-read timers so nothing gets missed or left waiting.",
    highlights: [
      "Orders sorted automatically by kitchen station",
      "Color timers show what needs attention next",
      "Tap to mark dishes ready—or undo in a second",
    ],
    demoHref: "/kds",
  },
  {
    id: "manager",
    label: "Owner Dashboard",
    title: "See how your restaurant is doing at a glance.",
    desc: "Follow tonight's sales, busy hours, guest reviews, and table pace—and update menu prices or mark dishes sold out in moments.",
    highlights: [
      "Simple daily and weekly sales summaries",
      "Update prices and dish availability right away",
      "Keep every location organized in one place",
    ],
    demoHref: "/manager",
  },
];

const CAPABILITIES = [
  {
    icon: QrCode,
    title: "QR Table Ordering",
    summary: "Clear photos, spice and allergy notes, portion sizes, and live menu updates.",
  },
  {
    icon: ChefHat,
    title: "Smart Kitchen Screen",
    summary: "Every dish goes straight to the right chef with easy-to-read timers.",
  },
  {
    icon: Tablet,
    title: "Keep Your Team Together",
    summary: "See every table, confirm every order, and answer guest requests promptly.",
  },
  {
    icon: BarChart3,
    title: "Understand Your Sales",
    summary: "Track daily earnings, busiest hours, popular dishes, and guest ratings.",
  },
  {
    icon: Gamepad2,
    title: "Keep Guests Coming Back",
    summary: "Reward loyal regulars with points and fun table trivia while they wait.",
  },
  {
    icon: CreditCard,
    title: "Manage Every Bill Easily",
    summary: "Let tables split the check evenly or by dish, tip, and pay smoothly.",
  },
];

const STEPS = [
  { num: "01", title: "Set up your account", desc: "Add your restaurant name, style, and colors." },
  { num: "02", title: "Add your tables & menu", desc: "List your dishes, rooms, and team members." },
  { num: "03", title: "Place your QR codes", desc: "Print a unique code for every table or seat." },
  { num: "04", title: "Welcome your guests", desc: "Everything stays connected and always updated." },
];

const SOLUTIONS = [
  {
    icon: Utensils,
    title: "Independent Restaurants",
    desc: "Replace scattered paper slips and extra tools with one smooth experience.",
  },
  {
    icon: Building2,
    title: "Hotels & Resorts",
    desc: "Run dining rooms, poolside bars, and cafés neatly under one roof.",
  },
  {
    icon: Coffee,
    title: "Cafés & Bakeries",
    desc: "Keep morning rushes calm with fast table ordering and guest rewards.",
  },
  {
    icon: Store,
    title: "Multiple Locations",
    desc: "Give each branch its own private space, menu, and sales view.",
  },
];

const PRICING = [
  {
    id: "starter" as const,
    name: "Starter",
    desc: "For cafés and cozy dining rooms",
    monthly: 49,
    annual: 39,
    features: ["1 location · up to 15 tables", "Digital QR menus & table ordering", "Split bills & digital receipts"],
    recommended: false,
  },
  {
    id: "growth" as const,
    name: "Growth",
    desc: "For busy, full-service restaurants",
    monthly: 129,
    annual: 99,
    features: ["Up to 3 locations · unlimited tables", "Kitchen Screen for every station", "Floor map, rewards & sales view"],
    recommended: true,
  },
  {
    id: "enterprise" as const,
    name: "Enterprise",
    desc: "For hotels and growing groups",
    monthly: 299,
    annual: 249,
    features: ["Unlimited restaurant locations", "Your own custom web address", "Dedicated setup support"],
    recommended: false,
  },
];

const FAQS = [
  {
    q: "Do we need to buy new equipment?",
    a: "No. HEARTOS works on the phones, tablets, laptops, and kitchen screens you already own—just open it in a browser and you're ready.",
  },
  {
    q: "Can I manage more than one restaurant or branch?",
    a: "Yes. Whether you have one dining room or several locations, each restaurant gets its own private space with its own name, menu, tables, team, and sales.",
  },
  {
    q: "Do guests need to download an app?",
    a: "Not at all. Guests simply scan the QR code on their table to view your menu, order together, track their meal, and pay right from their phone.",
  },
  {
    q: "How quickly can we get started?",
    a: "Most owners finish adding their name, tables, starter dishes, and printable QR codes in under ten minutes with our guided setup.",
  },
];

const TESTIMONIALS = [
  {
    quote: "Friday nights feel so much calmer now. Orders reach the kitchen right away, and nothing gets lost.",
    name: "Elena Morales",
    role: "Restaurant Partner · Sample Story",
  },
  {
    quote: "We run our café, lounge, and main dining room in one place—and every team sees only what they need.",
    name: "Daniel Okafor",
    role: "Hospitality Director · Sample Story",
  },
  {
    quote: "Setting up our tables and printing QR codes took a single quiet afternoon. Our guests love it.",
    name: "Priya Krishnan",
    role: "Owner · Sample Story",
  },
];

export function SaasHomepage() {
  const [productTab, setProductTab] = useState("guest");
  const [billing, setBilling] = useState<"monthly" | "annual">("annual");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const activeTab = PRODUCT_TABS.find((t) => t.id === productTab) ?? PRODUCT_TABS[0];

  return (
    <div className="min-h-screen bg-[#F5F1E9] text-[#24211E]">
      <SaasNavbar />

      {/* 1. SERENE, EDITORIAL HERO — warm cream-to-ivory sunlight atmosphere */}
      <section className="warm-hero-surface relative overflow-hidden">
        <AmbientBackdrop variant="hero" />
        <div
          aria-hidden="true"
          className="hero-ambient-orb-1 pointer-events-none absolute -top-24 left-1/4 h-[380px] w-[520px] rounded-full opacity-75 blur-[95px]"
        />
        <div className="relative z-10 mx-auto grid max-w-[1200px] items-center gap-12 px-5 py-16 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5"
        >
          <h1 className="max-w-lg font-serif text-4xl font-medium leading-[1.1] tracking-tight text-[#24211E] sm:text-5xl lg:text-[3.35rem]">
            Every detail. One seamless experience.
          </h1>
          <p className="mt-5 max-w-[40ch] text-base leading-relaxed text-stone-600 sm:text-[1.0625rem]">
            From guest ordering to kitchen service, bring your entire restaurant together with HEARTOS.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            <Link
              href="/onboarding"
              className="group inline-flex items-center gap-2 rounded-full bg-[#C85A32] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_10px_28px_-10px_rgba(200,90,50,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#A94724] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C85A32]/60"
            >
              Get Started
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/live-demo"
              className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-[#FBF9F5]/70 px-6 py-3.5 text-sm font-semibold text-stone-800 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C85A32]/70 hover:bg-[#FBF9F5] hover:text-[#C85A32] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C85A32]/50"
            >
              Try the Demo
            </Link>
          </div>
        </motion.div>

        <div className="lg:col-span-7">
          <HeroCollage />
        </div>
        </div>
      </section>

      {/* 2. PRODUCT — FOUR CONNECTED EXPERIENCES */}
      <section id="product" className="warm-section-ivory relative overflow-hidden border-t border-stone-200/70">
        <AmbientBackdrop variant="product" />
        <motion.div
          {...reveal}
          className="relative z-10 mx-auto max-w-[1200px] px-5 py-24 sm:px-6 lg:px-8 lg:py-32"
        >
          <div className="flex flex-col justify-between gap-6 border-b border-stone-200/80 pb-6 md:flex-row md:items-end">
            <div className="max-w-lg">
              <p className="text-xs font-semibold tracking-[0.14em] text-[#C85A32] uppercase">
                Explore HEARTOS
              </p>
              <h2 className="mt-2.5 font-serif text-3xl font-medium tracking-tight text-stone-900 sm:text-4xl">
                Good food. Great service. Everything in sync.
              </h2>
            </div>

            <div className="flex flex-wrap gap-6" role="tablist" aria-label="HEARTOS views">
              {PRODUCT_TABS.map((t) => {
                const isActive = productTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setProductTab(t.id)}
                    className={cn(
                      "relative pb-2 text-sm font-medium transition-colors",
                      isActive ? "text-stone-900 font-semibold" : "text-stone-500 hover:text-stone-900"
                    )}
                  >
                    {t.label}
                    {isActive && (
                      <motion.span
                        layoutId="productTabUnderline"
                        className="absolute right-0 bottom-0 left-0 h-[2px] rounded-full bg-[#C85A32]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24 }}
              className="mt-12 grid gap-10 lg:grid-cols-12 lg:items-start"
            >
              <div className="lg:col-span-6">
                <h3 className="font-serif text-2xl font-medium leading-snug text-stone-900 sm:text-3xl">
                  {activeTab.title}
                </h3>
                <p className="mt-4 max-w-lg text-base leading-relaxed text-stone-600">
                  {activeTab.desc}
                </p>
                <Link
                  href={activeTab.demoHref}
                  className="group mt-7 inline-flex items-center gap-1.5 text-sm font-semibold text-[#C85A32] hover:text-[#A94724]"
                >
                  Take a Look Inside
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>

              <div className="lg:col-span-6">
                <ul className="divide-y divide-stone-200/80 border-t border-b border-stone-200/80">
                  {activeTab.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-3.5 py-5 text-sm font-medium text-stone-800">
                      <Check className="h-4 w-4 shrink-0 text-[#C85A32]" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </section>

      {/* 3. FEATURES — OPEN 3x2 GRID */}
      <section id="features" className="warm-section-cream relative overflow-hidden border-t border-stone-200/70">
        <AmbientBackdrop variant="features" />
        <motion.div
          {...reveal}
          className="relative z-10 mx-auto max-w-[1200px] px-5 py-24 sm:px-6 lg:px-8 lg:py-32"
        >
          <div className="max-w-lg">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#C85A32] uppercase">
              Discover Features
            </p>
            <h2 className="mt-2.5 font-serif text-3xl font-medium tracking-tight text-stone-900 sm:text-4xl">
              Everything your restaurant needs. All in one place.
            </h2>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <div
                  key={cap.title}
                  className="warm-card group rounded-2xl border p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#C85A32]/40"
                >
                  <Icon className="h-5 w-5 text-stone-500 transition-colors duration-300 group-hover:text-[#C85A32]" />
                  <h3 className="mt-5 font-serif text-xl font-medium text-stone-900">
                    {cap.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600">
                    {cap.summary}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-stone-400 transition-all duration-300 group-hover:text-[#C85A32]">
                    Ready to use
                    <ArrowRight className="h-3 w-3 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>
      </section>

      {/* 4. HOW IT WORKS */}
      <section id="how-it-works" className="warm-section-ivory border-t border-stone-200/70">
        <motion.div
          {...reveal}
          className="mx-auto max-w-[1200px] px-5 py-24 sm:px-6 lg:px-8 lg:py-28"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-[#C85A32] uppercase">
                See How It Works
              </p>
              <h2 className="mt-2.5 font-serif text-3xl font-medium tracking-tight text-stone-900 sm:text-4xl">
                A better way to run your restaurant.
              </h2>
            </div>
            <Link
              href="/onboarding"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-stone-800 hover:text-[#C85A32]"
            >
              Start quick setup
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="mt-14 grid gap-10 border-t border-stone-200/80 pt-10 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s) => (
              <div key={s.num}>
                <span className="font-mono text-xs font-semibold text-[#C85A32]">
                  {s.num}
                </span>
                <h3 className="mt-3 font-serif text-xl font-medium text-stone-900">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* 5. SOLUTIONS */}
      <section id="solutions" className="warm-section-cream border-t border-stone-200/70">
        <motion.div
          {...reveal}
          className="mx-auto max-w-[1200px] px-5 py-24 sm:px-6 lg:px-8 lg:py-28"
        >
          <div className="max-w-lg">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#C85A32] uppercase">
              Made For Hospitality
            </p>
            <h2 className="mt-2.5 font-serif text-3xl font-medium tracking-tight text-stone-900 sm:text-4xl">
              Manage your restaurant—or multiple locations.
            </h2>
          </div>

          <div className="mt-12 grid gap-x-12 gap-y-2 border-t border-stone-200/80 md:grid-cols-2">
            {SOLUTIONS.map((sol) => {
              const Icon = sol.icon;
              return (
                <div
                  key={sol.title}
                  className="group flex items-start gap-4 border-b border-stone-200/80 py-7 transition-colors"
                >
                  <Icon className="mt-1 h-5 w-5 shrink-0 text-stone-500 transition-colors group-hover:text-[#C85A32]" />
                  <div>
                    <h3 className="font-serif text-xl font-medium text-stone-900 transition-colors group-hover:text-[#C85A32]">
                      {sol.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                      {sol.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </section>

      {/* 6. PLANS */}
      <section id="pricing" className="warm-section-ivory relative overflow-hidden border-t border-stone-200/70">
        <AmbientBackdrop variant="pricing" />
        <motion.div
          {...reveal}
          className="relative z-10 mx-auto max-w-[1200px] px-5 py-24 sm:px-6 lg:px-8 lg:py-32"
        >
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-[#C85A32] uppercase">
                View Plans
              </p>
              <h2 className="mt-2.5 font-serif text-3xl font-medium tracking-tight text-stone-900 sm:text-4xl">
                Simple plans that fit your space.
              </h2>
            </div>

            <div className="inline-flex w-fit items-center rounded-full border border-stone-200 bg-[#FAF9F6] p-1">
              {(["monthly", "annual"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setBilling(mode)}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition",
                    billing === mode
                      ? "bg-[#1C1917] text-white"
                      : "text-stone-600 hover:text-stone-900"
                  )}
                >
                  {mode}
                  {mode === "annual" && <span className="ml-1 opacity-75">−20%</span>}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {PRICING.map((plan) => {
              const price = billing === "annual" ? plan.annual : plan.monthly;
              return (
                <div
                  key={plan.id}
                  className={cn(
                    "warm-card flex flex-col justify-between rounded-2xl border p-8 transition-all duration-300 hover:-translate-y-1",
                    plan.recommended
                      ? "border-[#C85A32]/60 shadow-[0_20px_48px_-22px_rgba(200,90,50,0.28)]"
                      : "hover:border-stone-300"
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-2xl font-medium text-stone-900">
                        {plan.name}
                      </h3>
                      {plan.recommended && (
                        <span className="text-[11px] font-semibold tracking-wider text-[#C85A32] uppercase">
                          Most Chosen
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-stone-500">{plan.desc}</p>

                    <div className="mt-7 flex items-baseline gap-1.5">
                      <span className="font-serif text-4xl font-medium tabular-nums text-stone-900">
                        ${price}
                      </span>
                      <span className="text-xs text-stone-500">/ month</span>
                    </div>

                    <ul className="mt-7 space-y-3 border-t border-stone-200/80 pt-6">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-center gap-2.5 text-sm text-stone-700">
                          <Check className="h-4 w-4 shrink-0 text-[#C85A32]" />
                          {feat}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={`/onboarding?plan=${plan.id}`}
                    className={cn(
                      "group mt-8 inline-flex w-full items-center justify-center gap-1.5 rounded-full py-3 text-sm font-semibold transition-all duration-200",
                      plan.recommended
                        ? "bg-[#C85A32] text-white hover:bg-[#A94724]"
                        : "border border-stone-300 text-stone-900 hover:border-[#1C1917] hover:bg-[#1C1917] hover:text-white"
                    )}
                  >
                    Choose {plan.name}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </motion.div>
      </section>

      {/* 7. SAMPLE STORIES */}
      <section className="warm-section-cream border-t border-stone-200/70">
        <motion.div
          {...reveal}
          className="mx-auto max-w-[1200px] px-5 py-24 sm:px-6 lg:px-8 lg:py-28"
        >
          <div className="flex items-baseline justify-between gap-4">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#C85A32] uppercase">
              Kind Words
            </p>
            <span className="text-[11px] font-medium text-stone-500">
              Sample stories
            </span>
          </div>

          <div className="mt-8 grid gap-10 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <blockquote key={t.name} className="border-t border-stone-300/80 pt-6">
                <p className="font-serif text-lg leading-relaxed text-stone-800">
                  “{t.quote}”
                </p>
                <footer className="mt-5">
                  <p className="text-sm font-semibold text-stone-900">{t.name}</p>
                  <p className="text-xs text-stone-500">{t.role}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </motion.div>
      </section>

      {/* 8. FAQ */}
      <section id="faq" className="warm-section-ivory border-t border-stone-200/70">
        <motion.div
          {...reveal}
          className="mx-auto max-w-[820px] px-5 py-24 sm:px-6 lg:py-28"
        >
          <div className="text-center">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#C85A32] uppercase">
              Questions
            </p>
            <h2 className="mt-2.5 font-serif text-3xl font-medium tracking-tight text-stone-900 sm:text-4xl">
              Good to know before you start
            </h2>
          </div>

          <div className="mt-12 divide-y divide-stone-200/80 border-t border-b border-stone-200/80">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 py-6 text-left text-base font-medium text-stone-900 transition-colors hover:text-[#C85A32] focus:outline-none focus-visible:text-[#C85A32]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 shrink-0 text-stone-400 transition-transform duration-300",
                        isOpen && "rotate-180 text-[#C85A32]"
                      )}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="pb-6 text-sm leading-relaxed text-stone-600">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </motion.div>
      </section>

      {/* 9. CLOSING CTA */}
      <section className="warm-section-cream relative overflow-hidden border-t border-stone-200/70">
        <motion.div
          {...reveal}
          className="mx-auto max-w-[1200px] px-5 py-24 text-center sm:px-6 lg:px-8 lg:py-32"
        >
          <h2 className="mx-auto max-w-xl font-serif text-3xl font-medium tracking-tight text-stone-900 sm:text-5xl">
            Your restaurant, running beautifully.
          </h2>
          <p className="mx-auto mt-4 max-w-md text-base text-stone-600">
            Set up your own restaurant in minutes, or take a look around our sample venue first.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/onboarding"
              className="group inline-flex items-center gap-2 rounded-full bg-[#C85A32] px-7 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#A94724]"
            >
              Get Started
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/live-demo"
              className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-6 py-3.5 text-sm font-semibold text-stone-800 transition hover:border-[#C85A32]/60 hover:text-[#C85A32]"
            >
              Try the Demo
            </Link>
          </div>
        </motion.div>
      </section>

      {/* 10. FOOTER */}
      <footer className="warm-section-ivory relative overflow-hidden border-t border-stone-200/80">
        <AmbientBackdrop variant="footer" />
        <div className="relative z-10 mx-auto grid max-w-[1200px] gap-10 px-5 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div>
            <HeartOsLogo size="sm" />
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-stone-500">
              A simpler, warmer way to run restaurants, hotels, cafés, and every location you grow next.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-semibold tracking-wider text-stone-900 uppercase">Explore</h4>
            <ul className="mt-3.5 space-y-2.5 text-xs text-stone-600">
              <li><a href="#product" className="hover:text-[#C85A32]">Explore HEARTOS</a></li>
              <li><a href="#features" className="hover:text-[#C85A32]">Discover Features</a></li>
              <li><a href="#pricing" className="hover:text-[#C85A32]">View Plans</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold tracking-wider text-stone-900 uppercase">Preview</h4>
            <ul className="mt-3.5 space-y-2.5 text-xs text-stone-600">
              <li><Link href="/live-demo" className="hover:text-[#C85A32]">Try the Demo</Link></li>
              <li><Link href="/demo" className="hover:text-[#C85A32]">Side-by-Side Preview</Link></li>
              <li><a href="#faq" className="hover:text-[#C85A32]">Common Questions</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold tracking-wider text-stone-900 uppercase">Account</h4>
            <ul className="mt-3.5 space-y-2.5 text-xs text-stone-600">
              <li><Link href="/login" className="hover:text-[#C85A32]">Login</Link></li>
              <li><Link href="/onboarding" className="hover:text-[#C85A32]">Get Started</Link></li>
              <li className="pt-1 text-stone-400">© 2026 HEARTOS</li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
