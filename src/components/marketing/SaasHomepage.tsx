"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Building2,
  Check,
  ChefHat,
  Coffee,
  CreditCard,
  Gamepad2,
  LayoutDashboard,
  Layers,
  Lock,
  Menu,
  Play,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Store,
  Tablet,
  Users,
  Utensils,
  X,
} from "lucide-react";
import { HeartOsLogo } from "@/components/shared/HeartOsLogo";
import { HeroMockup } from "@/components/marketing/HeroMockup";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "#product", label: "Product" },
  { href: "#features", label: "Features" },
  { href: "#solutions", label: "Solutions" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "#pricing", label: "Pricing" },
];

const INTERFACE_TABS = [
  {
    id: "guest",
    label: "Guest QR App",
    icon: Smartphone,
    headline: "Zero-app ordering guests genuinely enjoy using.",
    desc: "Every table gets a unique QR code that launches your branded digital menu with dietary badges, Half/Full customization, shared table carts, live prep countdowns, trivia games, and instant bill splitting.",
    points: [
      "Unique QR-based table entry with custom restaurant branding",
      "Shared table cart so every diner orders into one live ticket",
      "Cooking countdown timer & Ordered → Cooking → Ready tracking",
      "Tip selection, UPI/Card checkout, digital receipts & 5-star reviews",
    ],
    demoHref: "/guest/T4",
    accent: "bg-[#FAF9F6] border-stone-200 text-stone-900",
    chip: "Mobile-First Dining",
  },
  {
    id: "staff",
    label: "Staff & Floor",
    icon: Tablet,
    headline: "A calm, dark-mode floor command center for busy services.",
    desc: "Servers verify incoming QR orders before firing to the kitchen, track live table states across zones, respond instantly to water/napkin/bill calls with chime alerts, and view elapsed wait times at a glance.",
    points: [
      "Interactive floor map with Available, Ordering, Eating & Alert states",
      "Order verification workflow prevents accidental kitchen fires",
      "Real-time service requests with acknowledge & resolve actions",
      "Synthesized audio alerts tuned for loud dining rooms",
    ],
    demoHref: "/staff",
    accent: "bg-[#111315] border-white/10 text-white",
    chip: "Tablet Command Center",
  },
  {
    id: "kds",
    label: "Kitchen KDS",
    icon: ChefHat,
    headline: "High-contrast Kanban routing engineered for the pass.",
    desc: "Verified orders automatically split into station-specific tickets across grill, oven, curry, bar, or cold pass. Color-coded timers keep chefs ahead of aging tickets with one-tap dish readiness and instant Undo.",
    points: [
      "Automatic multi-station ticket routing with FIFO ordering",
      "Green (0–5m), Amber (5–10m), and Red (10+m) live timers",
      "Mark individual dishes ready or bump an entire station",
      "All-day production summary bar & accidental-tap Undo stack",
    ],
    demoHref: "/kds",
    accent: "bg-[#090A0C] border-white/10 text-white",
    chip: "Pure Dark KDS",
  },
  {
    id: "manager",
    label: "Manager Suite",
    icon: LayoutDashboard,
    headline: "Real-time revenue, floor velocity & multi-branch oversight.",
    desc: "Give owners and GMs instant clarity across every table, shift, menu item, and guest review. Track occupancy, turnaround times, top dishes, and loyalty performance from a single executive workspace.",
    points: [
      "Live nightly sales, occupancy %, and table turnaround analytics",
      "Instant menu price edits & 86/out-of-stock syncing to QR menus",
      "Staff shift roster, assigned zones, and service ratings",
      "Isolated multi-branch workspaces under one SaaS account",
    ],
    demoHref: "/manager",
    accent: "bg-white border-stone-200 text-stone-900",
    chip: "Executive Analytics",
  },
];

const FEATURES = [
  {
    icon: QrCode,
    title: "QR Ordering & Digital Menus",
    desc: "Generate unique table QR codes per branch with live pricing, allergen tags, spice levels, and instant out-of-stock syncing.",
  },
  {
    icon: ChefHat,
    title: "Smart Kitchen Management",
    desc: "Route dishes automatically to Tandoor, Curry, Bar, or custom stations with color-coded SLA timers and one-tap Undo.",
  },
  {
    icon: Tablet,
    title: "Real-Time Staff Coordination",
    desc: "Unify floor verification, table status maps, assigned servers, and water/bill/help pings with audio chimes.",
  },
  {
    icon: BarChart3,
    title: "Revenue Analytics & Tracking",
    desc: "Monitor hourly sales, weekly covers, occupancy rates, average turnaround time, and station revenue mix live.",
  },
  {
    icon: Gamepad2,
    title: "Loyalty & Multiplayer Games",
    desc: "Turn wait times into delight with built-in table trivia, points wallets, tier milestones, and redeemable rewards.",
  },
  {
    icon: CreditCard,
    title: "Online Payments & Split Billing",
    desc: "Support equal or custom diner splits, preset tips (5%, 10%, 15%), UPI, cards, wallets, and instant digital receipts.",
  },
];

const SOLUTIONS = [
  {
    icon: Utensils,
    title: "Independent Restaurants",
    desc: "Replace clunky POS add-ons and paper tickets with one cohesive system built around table turns and guest delight.",
  },
  {
    icon: Building2,
    title: "Hotels & Resorts",
    desc: "Manage dining rooms, poolside lounges, and rooftop bars as isolated outlets with unified executive reporting.",
  },
  {
    icon: Coffee,
    title: "Cafés & Bakeries",
    desc: "Speed up peak morning lines with frictionless QR ordering, modifiers, loyalty points, and effortless checkout.",
  },
  {
    icon: Store,
    title: "Multi-Branch Chains",
    desc: "Roll out standardized menus, brand themes, and KPI dashboards across every location with strict workspace isolation.",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Create Your Workspace",
    desc: "Sign up, add your business profile, brand accent color, currency, and tax settings in under two minutes.",
  },
  {
    num: "02",
    title: "Configure Floor & Menu",
    desc: "Add branches, dining zones, table counts, menu categories, kitchen stations, and your shift team.",
  },
  {
    num: "03",
    title: "Print Unique Table QRs",
    desc: "HEARTOS generates a dedicated QR code for every table, ready for standees, tents, or bar coasters.",
  },
  {
    num: "04",
    title: "Run Every Screen in Sync",
    desc: "Launch Guest QR ordering, Staff tablets, Kitchen displays, and Manager analytics—connected in real time.",
  },
];

const PRICING = [
  {
    id: "starter" as const,
    name: "Starter",
    tagline: "For cafés & single-venue dining rooms",
    monthly: 49,
    annual: 39,
    features: [
      "1 branch · up to 15 tables",
      "Branded QR menus & table ordering",
      "Staff verification & basic floor map",
      "Digital receipts, tips & split billing",
      "Standard email support",
    ],
    highlighted: false,
  },
  {
    id: "growth" as const,
    name: "Growth",
    tagline: "For high-volume restaurants & bars",
    monthly: 129,
    annual: 99,
    features: [
      "Up to 3 branches · unlimited tables",
      "Multi-station Kitchen Display (KDS)",
      "Audio alerts, waiter calls & floor zones",
      "Loyalty rewards & multiplayer table trivia",
      "Revenue analytics, reviews & CSV export",
    ],
    highlighted: true,
  },
  {
    id: "enterprise" as const,
    name: "Enterprise",
    tagline: "For hotel groups & hospitality chains",
    monthly: 299,
    annual: 249,
    features: [
      "Unlimited branches & isolated workspaces",
      "Custom domain, white-label guest UI",
      "Cross-branch executive benchmarking",
      "Dedicated onboarding & SLA uptime",
      "Custom POS / ERP & payment webhooks",
    ],
    highlighted: false,
  },
];

const SAMPLE_TESTIMONIALS = [
  {
    quote:
      "Cutting out the manual paper run to our kitchen shaved 11 minutes off Friday night ticket times. Guests love splitting the bill before flagging down a server.",
    name: "Elena Morales",
    role: "Managing Partner · Sample Fine-Casual Group",
    rating: 5,
  },
  {
    quote:
      "Having our lobby café, rooftop bar, and main dining room run on isolated HEARTOS workspaces with one manager view transformed how we staff weekends.",
    name: "Daniel Okafor",
    role: "F&B Director · Sample Boutique Hotel",
    rating: 5,
  },
  {
    quote:
      "Onboarding our 18 tables, printing unique QR standees, and training our shift captains took a single afternoon. It looks and feels like software built for hospitality.",
    name: "Priya Krishnan",
    role: "Founder · Sample Artisan Kitchen",
    rating: 5,
  },
];

export function SaasHomepage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeInterface, setActiveInterface] = useState("guest");
  const [billing, setBilling] = useState<"monthly" | "annual">("annual");

  const currentTab =
    INTERFACE_TABS.find((t) => t.id === activeInterface) ?? INTERFACE_TABS[0];

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1C1917]">
      {/* Sticky SaaS Navbar */}
      <header className="sticky top-0 z-50 border-b border-stone-200/80 bg-[#FAF9F6]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="shrink-0">
            <HeartOsLogo size="md" />
          </Link>

          <nav className="hidden items-center gap-7 lg:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-stone-600 transition hover:text-[#1C1917]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 sm:flex">
            <ThemeToggle />
            <Link
              href="/login"
              className="rounded-full px-4 py-2 text-sm font-semibold text-stone-700 transition hover:bg-stone-200/60 hover:text-stone-900"
            >
              Login
            </Link>
            <Link
              href="/onboarding"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1917] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#C85A32]"
            >
              Get Started
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle compact className="sm:hidden" />
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-700"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-stone-200 bg-white px-4 py-4 shadow-lg lg:hidden">
            <div className="flex flex-col gap-2">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100"
                >
                  {link.label}
                </a>
              ))}
              <div className="mt-2 flex gap-2 border-t border-stone-100 pt-3">
                <Link
                  href="/login"
                  className="flex-1 rounded-xl border border-stone-300 py-2.5 text-center text-sm font-semibold text-stone-800"
                >
                  Login
                </Link>
                <Link
                  href="/onboarding"
                  className="flex-1 rounded-xl bg-[#C85A32] py-2.5 text-center text-sm font-semibold text-white"
                >
                  Get Started
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-stone-200/80">
        <div className="mx-auto grid max-w-[1360px] items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C85A32]/25 bg-[#C85A32]/8 px-3.5 py-1.5 text-xs font-semibold text-[#A94724]">
              <Sparkles className="h-3.5 w-3.5" />
              Multi-Tenant Hospitality Operating Platform
            </div>

            <h1 className="mt-6 font-serif text-4xl font-semibold leading-[1.06] tracking-tight text-[#1C1917] sm:text-5xl lg:text-[3.65rem]">
              Your Entire Restaurant.{" "}
              <span className="text-[#C85A32]">
                One Intelligent Operating System.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg">
              From the first QR scan to the final payment, manage your restaurant
              operations, kitchen, staff and customer experience through one
              connected platform.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/onboarding"
                className="inline-flex items-center gap-2 rounded-full bg-[#1C1917] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-stone-900/15 transition hover:-translate-y-0.5 hover:bg-[#C85A32]"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/live-demo"
                className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-6 py-3.5 text-sm font-semibold text-stone-800 shadow-sm transition hover:border-[#C85A32] hover:text-[#C85A32]"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                Explore Live Demo
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-stone-500">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Isolated multi-tenant workspaces
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                No hardware lock-in
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Live in under 10 minutes
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HeroMockup />
          </div>
        </div>
      </section>

      {/* Hospitality Categories Strip */}
      <section className="border-b border-stone-200/70 bg-white/70">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-6 lg:px-8">
          <p className="text-xs font-bold tracking-[0.12em] text-stone-400 uppercase">
            Built for modern hospitality
          </p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-sm font-semibold text-stone-600">
            <span>Independent Restaurants</span>
            <span>Boutique Hotels</span>
            <span>Specialty Cafés</span>
            <span>Bars &amp; Lounges</span>
            <span>Multi-Branch Chains</span>
          </div>
        </div>
      </section>

      {/* Four Connected Interfaces Showcase */}
      <section id="product" className="mx-auto max-w-[1360px] px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-[0.14em] text-[#C85A32] uppercase">
            The Product
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
            Four connected interfaces. One source of truth.
          </h2>
          <p className="mt-3 text-base text-stone-600">
            Every action taken on a guest&apos;s phone flows instantly to your floor
            team, kitchen stations, and executive dashboards.
          </p>
        </div>

        {/* Selector Tabs */}
        <div className="mt-8 flex flex-wrap gap-2">
          {INTERFACE_TABS.map((t) => {
            const Icon = t.icon;
            const active = activeInterface === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveInterface(t.id)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition",
                  active
                    ? "border-[#1C1917] bg-[#1C1917] text-white shadow-sm"
                    : "border-stone-200 bg-white text-stone-600 hover:border-stone-300 hover:text-stone-900"
                )}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Active Interface Panel */}
        <motion.div
          key={currentTab.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mt-6 grid gap-8 overflow-hidden rounded-[32px] border border-stone-200 bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-12 lg:items-center"
        >
          <div className="lg:col-span-6">
            <span className="inline-flex items-center rounded-full bg-[#C85A32]/10 px-3 py-1 text-[11px] font-bold tracking-wider text-[#A94724] uppercase">
              {currentTab.chip}
            </span>
            <h3 className="mt-4 font-serif text-2xl font-semibold leading-tight text-stone-900 sm:text-3xl">
              {currentTab.headline}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
              {currentTab.desc}
            </p>
            <ul className="mt-6 space-y-2.5">
              {currentTab.points.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5 text-sm text-stone-700">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <Check className="h-3 w-3" />
                  </span>
                  {pt}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href={currentTab.demoHref}
                className="inline-flex items-center gap-2 rounded-full bg-[#C85A32] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#A94724]"
              >
                Try in Live Demo
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/onboarding"
                className="inline-flex items-center gap-2 rounded-full border border-stone-300 px-5 py-2.5 text-sm font-semibold text-stone-800 hover:border-stone-900"
              >
                Configure Yours
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div
              className={cn(
                "rounded-[28px] border p-6 shadow-xl",
                currentTab.accent
              )}
            >
              {currentTab.id === "guest" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                    <span className="font-serif text-lg font-semibold">Your Brand Menu</span>
                    <span className="rounded-full bg-[#C85A32]/12 px-2.5 py-0.5 font-mono text-xs font-bold text-[#A94724]">
                      Table 12
                    </span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-stone-200 bg-white p-3.5">
                      <span className="text-[10px] font-bold text-emerald-700 uppercase">Vegetarian</span>
                      <p className="mt-1 text-sm font-bold">Roasted Heirloom Flatbread</p>
                      <p className="mt-0.5 text-xs text-stone-500">Half / Full · Custom spice</p>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="font-mono text-sm font-bold">$16.00</span>
                        <span className="rounded-lg bg-[#C85A32] px-2.5 py-1 text-[10px] font-bold text-white">+ Add</span>
                      </div>
                    </div>
                    <div className="rounded-2xl border border-stone-200 bg-white p-3.5">
                      <span className="text-[10px] font-bold text-[#C85A32] uppercase">Chef Special</span>
                      <p className="mt-1 text-sm font-bold">Smoked Herb Glazed Main</p>
                      <p className="mt-0.5 text-xs text-stone-500">Allergens tagged · 14m prep</p>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="font-mono text-sm font-bold">$24.00</span>
                        <span className="rounded-lg bg-[#C85A32] px-2.5 py-1 text-[10px] font-bold text-white">+ Add</span>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[#1C1917] p-4 text-white">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-amber-300 font-bold">Ordered → Cooking → Ready</span>
                      <span className="font-mono font-bold">08:42</span>
                    </div>
                    <div className="mt-2 h-1.5 rounded-full bg-white/15">
                      <div className="h-full w-2/3 rounded-full bg-amber-300" />
                    </div>
                  </div>
                </div>
              )}

              {currentTab.id === "staff" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="text-sm font-bold">Evening Floor Command</span>
                    <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                      10/12 Active
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {["T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8"].map((t, i) => (
                      <div
                        key={t}
                        className={cn(
                          "rounded-xl border p-2.5 text-center font-mono text-xs font-bold",
                          i === 5
                            ? "border-red-500/60 bg-red-500/15 text-red-200"
                            : i === 3
                            ? "border-amber-400/60 bg-amber-500/15 text-amber-200"
                            : i % 3 === 0
                            ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-300"
                            : "border-sky-500/40 bg-sky-500/12 text-sky-300"
                        )}
                      >
                        {t}
                      </div>
                    ))}
                  </div>
                  <div className="rounded-2xl border border-amber-400/40 bg-[#191C20] p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-300">New Guest Order · Table 04</span>
                      <span className="font-mono text-xs">$68.50</span>
                    </div>
                    <p className="mt-1 text-xs text-stone-400">3 items auto-tagged for Grill, Pass &amp; Bar</p>
                    <div className="mt-3 rounded-xl bg-[#C85A32] py-2 text-center text-xs font-bold text-white">
                      Accept &amp; Send to Kitchen
                    </div>
                  </div>
                </div>
              )}

              {currentTab.id === "kds" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="text-sm font-extrabold">Station Routing Board</span>
                    <span className="font-mono text-[11px] text-amber-300">FIFO Priority</span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {[
                      { station: "Oven / Grill", time: "02:14", badge: "bg-emerald-500 text-emerald-950", items: ["2× Flatbread", "1× Skewers"] },
                      { station: "Hot Pass", time: "07:38", badge: "bg-amber-400 text-amber-950", items: ["1× House Stew", "1× Pilaf"] },
                      { station: "Bar & Cold", time: "11:05", badge: "bg-red-500 text-white", items: ["2× Spritz", "1× Sorbet"] },
                    ].map((col) => (
                      <div key={col.station} className="rounded-2xl border border-white/10 bg-[#131519] p-3">
                        <p className="text-[10px] font-bold tracking-wider text-stone-400 uppercase">{col.station}</p>
                        <span className={cn("mt-2 inline-block rounded-md px-2 py-0.5 font-mono text-xs font-black", col.badge)}>
                          {col.time}
                        </span>
                        <div className="mt-3 space-y-1.5 text-xs font-semibold text-white">
                          {col.items.map((it) => (
                            <p key={it}>{it}</p>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {currentTab.id === "manager" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { label: "Gross Sales", value: "$42.8k" },
                      { label: "Occupancy", value: "86%" },
                      { label: "Avg Turn", value: "44m" },
                    ].map((kpi) => (
                      <div key={kpi.label} className="rounded-2xl border border-stone-200 bg-[#FAF9F6] p-3">
                        <p className="text-[10px] font-bold text-stone-400 uppercase">{kpi.label}</p>
                        <p className="mt-1 font-serif text-xl font-semibold text-stone-900">{kpi.value}</p>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-2xl border border-stone-200 bg-[#FAF9F6] p-4">
                    <p className="text-xs font-bold text-stone-700">Multi-Branch Snapshot</p>
                    <div className="mt-3 space-y-2.5 text-xs">
                      {[
                        { branch: "Downtown Flagship", pct: 92, rev: "$18.4k" },
                        { branch: "Waterfront Patio", pct: 78, rev: "$14.1k" },
                        { branch: "Westside Café", pct: 64, rev: "$10.3k" },
                      ].map((b) => (
                        <div key={b.branch}>
                          <div className="flex justify-between font-semibold text-stone-700">
                            <span>{b.branch}</span>
                            <span className="font-mono">{b.rev}</span>
                          </div>
                          <div className="mt-1 h-2 rounded-full bg-stone-200">
                            <div className="h-full rounded-full bg-[#C85A32]" style={{ width: `${b.pct}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </section>

      {/* Capabilities / Features Grid */}
      <section id="features" className="border-y border-stone-200/80 bg-white">
        <div className="mx-auto max-w-[1360px] px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.14em] text-[#C85A32] uppercase">
              Platform Capabilities
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
              Everything modern dining teams need—without five separate vendors.
            </h2>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-[24px] border border-stone-200 bg-[#FAF9F6] p-6 transition hover:-translate-y-0.5 hover:border-[#C85A32]/40 hover:shadow-md"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#C85A32] border border-stone-200 shadow-sm">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-serif text-xl font-semibold text-stone-900">
                    {f.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Solutions & Multi-Tenant Architecture */}
      <section id="solutions" className="mx-auto max-w-[1360px] px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="text-xs font-bold tracking-[0.14em] text-[#C85A32] uppercase">
              Solutions
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
              True multi-tenant isolation for every brand you operate.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-stone-600 sm:text-base">
              Whether you run a single neighborhood bistro or forty hotel outlets,
              HEARTOS provisions every business with its own isolated workspace,
              custom branding, menu catalog, floor layout, staff roster, table QR
              codes, and financial analytics.
            </p>
            <div className="mt-6 space-y-2.5 text-sm font-semibold text-stone-800">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-[#C85A32]" />
                Strict tenant workspace &amp; data isolation
              </div>
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#C85A32]" />
                Unlimited branches, zones, and custom stations
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#C85A32]" />
                Role-tailored views for guests, staff, chefs &amp; managers
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {SOLUTIONS.map((sol) => {
              const Icon = sol.icon;
              return (
                <div
                  key={sol.title}
                  className="rounded-[24px] border border-stone-200 bg-white p-6 shadow-sm"
                >
                  <Icon className="h-6 w-6 text-[#C85A32]" />
                  <h3 className="mt-3 font-serif text-xl font-semibold text-stone-900">
                    {sol.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600">
                    {sol.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-y border-stone-200/80 bg-[#F3EFE8]/70">
        <div className="mx-auto max-w-[1360px] px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.14em] text-[#C85A32] uppercase">
              How It Works
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
              From signup to live QR service in four simple steps.
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s) => (
              <div
                key={s.num}
                className="rounded-[24px] border border-stone-200/90 bg-white p-6 shadow-sm"
              >
                <span className="font-mono text-xs font-bold text-[#C85A32]">
                  STEP {s.num}
                </span>
                <h3 className="mt-2.5 font-serif text-xl font-semibold text-stone-900">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{s.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <Link
              href="/onboarding"
              className="inline-flex items-center gap-2 rounded-full bg-[#1C1917] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#C85A32]"
            >
              Launch the Onboarding Wizard
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="mx-auto max-w-[1360px] px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold tracking-[0.14em] text-[#C85A32] uppercase">
              Pricing
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
              Transparent plans that scale with your tables.
            </h2>
          </div>

          <div className="inline-flex items-center rounded-full border border-stone-200 bg-white p-1 shadow-sm">
            {(["monthly", "annual"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setBilling(mode)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-bold capitalize transition",
                  billing === mode
                    ? "bg-[#1C1917] text-white"
                    : "text-stone-600 hover:text-stone-900"
                )}
              >
                {mode} {mode === "annual" && <span className="ml-1 text-emerald-400">−20%</span>}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {PRICING.map((plan) => {
            const price = billing === "annual" ? plan.annual : plan.monthly;
            return (
              <div
                key={plan.id}
                className={cn(
                  "flex flex-col justify-between rounded-[28px] border p-7 shadow-sm transition",
                  plan.highlighted
                    ? "border-[#1C1917] bg-[#1C1917] text-white shadow-xl"
                    : "border-stone-200 bg-white text-stone-900"
                )}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-2xl font-semibold">{plan.name}</h3>
                    {plan.highlighted && (
                      <span className="rounded-full bg-[#C85A32] px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase text-white">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <p
                    className={cn(
                      "mt-1 text-xs",
                      plan.highlighted ? "text-stone-400" : "text-stone-500"
                    )}
                  >
                    {plan.tagline}
                  </p>

                  <div className="mt-6 flex items-baseline gap-1">
                    <span className="font-serif text-4xl font-semibold tabular-nums">
                      ${price}
                    </span>
                    <span
                      className={cn(
                        "text-xs",
                        plan.highlighted ? "text-stone-400" : "text-stone-500"
                      )}
                    >
                      / month {billing === "annual" ? "billed annually" : ""}
                    </span>
                  </div>

                  <ul className="mt-6 space-y-2.5">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm">
                        <Check
                          className={cn(
                            "mt-0.5 h-4 w-4 shrink-0",
                            plan.highlighted ? "text-[#E06F44]" : "text-emerald-600"
                          )}
                        />
                        <span className={plan.highlighted ? "text-stone-200" : "text-stone-700"}>
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={`/onboarding?plan=${plan.id}`}
                  className={cn(
                    "mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold transition",
                    plan.highlighted
                      ? "bg-[#C85A32] text-white hover:bg-[#D96B3D]"
                      : "bg-[#FAF9F6] text-stone-900 border border-stone-300 hover:bg-[#1C1917] hover:text-white"
                  )}
                >
                  Start with {plan.name}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* Sample / Demo Testimonials */}
      <section className="border-t border-stone-200/80 bg-white">
        <div className="mx-auto max-w-[1360px] px-4 py-20 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold tracking-[0.14em] text-[#C85A32] uppercase">
                Hospitality Stories
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-stone-900">
                Trusted workflows for fast-moving teams.
              </h2>
            </div>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-800">
              <Users className="h-3.5 w-3.5" />
              Sample / Demo Testimonials
            </span>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {SAMPLE_TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="flex flex-col justify-between rounded-[24px] border border-stone-200 bg-[#FAF9F6] p-6"
              >
                <div>
                  <div className="flex gap-0.5">
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-4 w-4 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-stone-700">
                    “{t.quote}”
                  </p>
                </div>
                <div className="mt-6 border-t border-stone-200 pt-4">
                  <p className="text-sm font-bold text-stone-900">{t.name}</p>
                  <p className="text-xs text-stone-500">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final Get Started CTA */}
      <section className="mx-auto max-w-[1360px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[32px] bg-[#1C1917] px-6 py-14 text-center text-white shadow-2xl sm:px-12">
          <p className="text-xs font-bold tracking-[0.16em] text-[#E06F44] uppercase">
            Ready to modernize every table?
          </p>
          <h2 className="mx-auto mt-3 max-w-2xl font-serif text-3xl font-semibold leading-tight sm:text-5xl">
            Launch your restaurant operating system today.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm text-stone-400 sm:text-base">
            Set up your isolated restaurant workspace, generate unique table QR
            codes, and unify your floor, kitchen, and analytics in minutes.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/onboarding"
              className="inline-flex items-center gap-2 rounded-full bg-[#C85A32] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#D96B3D]"
            >
              Get Started Free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/live-demo"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/15"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Explore Live Demo
            </Link>
          </div>
        </div>
      </section>

      {/* Clean SaaS Footer */}
      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto grid max-w-[1360px] gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div>
            <HeartOsLogo size="sm" />
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-stone-500">
              Multi-tenant restaurant operating software connecting guest QR
              dining, floor operations, kitchen displays, and executive analytics.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-bold tracking-wider text-stone-900 uppercase">
              Product
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-stone-600">
              <li><a href="#product" className="hover:text-[#C85A32]">Connected Interfaces</a></li>
              <li><a href="#features" className="hover:text-[#C85A32]">Capabilities</a></li>
              <li><a href="#pricing" className="hover:text-[#C85A32]">Pricing Plans</a></li>
              <li><Link href="/onboarding" className="hover:text-[#C85A32]">Create Workspace</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-bold tracking-wider text-stone-900 uppercase">
              Interactive Demo
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-stone-600">
              <li><Link href="/live-demo" className="hover:text-[#C85A32]">Explore Live Demo Hub</Link></li>
              <li><Link href="/demo" className="hover:text-[#C85A32]">Split-Screen Live Sync</Link></li>
              <li><Link href="/guest/T4" className="hover:text-[#C85A32]">Sample Guest App</Link></li>
              <li><Link href="/kds" className="hover:text-[#C85A32]">Sample Kitchen KDS</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-bold tracking-wider text-stone-900 uppercase">
              Account
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-stone-600">
              <li><Link href="/login" className="hover:text-[#C85A32]">Owner Login</Link></li>
              <li><Link href="/onboarding" className="hover:text-[#C85A32]">Get Started</Link></li>
              <li className="text-stone-400">© 2026 HEARTOS Software</li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
