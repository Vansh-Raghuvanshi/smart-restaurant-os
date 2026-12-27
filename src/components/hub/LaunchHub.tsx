"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowRight,
  ChefHat,
  CheckCircle2,
  Layers,
  LayoutDashboard,
  QrCode,
  Radio,
  Smartphone,
  Sparkles,
  Tablet,
  Users,
} from "lucide-react";
import { useRestaurant } from "@/context/RestaurantContext";
import { InterfaceSwitcher } from "@/components/shared/InterfaceSwitcher";
import { RestaurantLogo } from "@/components/shared/RestaurantLogo";
import { formatCurrency, getTableStatusMeta } from "@/lib/format";
import { cn } from "@/lib/utils";

export function LaunchHub() {
  const { state, hydrated } = useRestaurant();
  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "https://hearthos.local"
  );
  const [selectedTableId, setSelectedTableId] = useState("T4");

  const activeOrders = state.orders.filter(
    (o) => o.status !== "Paid" && o.status !== "Cancelled"
  );
  const pendingCount = state.orders.filter((o) => o.status === "Pending").length;
  const openCalls = state.waiterCalls.filter((c) => c.status !== "Resolved").length;
  const occupiedCount = state.tables.filter((t) => t.status !== "Available").length;
  const liveRevenue =
    state.nightlyBaselineRevenue +
    state.payments.reduce((sum, p) => sum + p.total, 0);

  const selectedTable =
    state.tables.find((t) => t.id === selectedTableId) ?? state.tables[3];
  const qrUrl = `${origin}/guest/${selectedTable.id}`;

  const WORKFLOW_STEPS = [
    { num: "01", title: "Scan QR Code", desc: "Guest enters table menu" },
    { num: "02", title: "Shared Table Cart", desc: "Customize & place order" },
    { num: "03", title: "Staff Verifies", desc: "Waiter approves & routes" },
    { num: "04", title: "Kitchen KDS", desc: "Tandoor, Curry & Drinks" },
    { num: "05", title: "Live Prep Tracking", desc: "Countdown & trivia play" },
    { num: "06", title: "Split, Pay & Review", desc: "Updates floor & analytics" },
  ];

  const INTERFACES = [
    {
      href: `/guest/${selectedTable.id}`,
      badge: "Mobile-First",
      title: "Guest QR Web App",
      desc: "Editorial food menu, spice/allergen tags, Half/Full sizing, shared table cart, live cooking timer, multiplayer trivia, split bill, UPI checkout & reviews.",
      icon: Smartphone,
      accent: "from-[#C85A32] to-[#E27D4E]",
      stat: `${state.menu.filter((m) => m.available).length} dishes live`,
      previewBg: "bg-[#FAF9F6] text-[#1C1917] border-stone-200",
    },
    {
      href: "/staff",
      badge: "Tablet Dark Mode",
      title: "Staff & Floor Dashboard",
      desc: "Incoming order verification, interactive restaurant floor map, real-time waiter call alerts, sound chimes, elapsed wait timers & table status controls.",
      icon: Tablet,
      accent: "from-sky-500 to-cyan-400",
      stat: `${pendingCount} pending · ${openCalls} calls`,
      previewBg: "bg-[#111315] text-white border-white/10",
    },
    {
      href: "/kds",
      badge: "High-Contrast Dark",
      title: "Kitchen Display (KDS)",
      desc: "Kanban columns for Tandoor, Curry, and Drinks with automatic station routing, color-coded prep timers (Green/Amber/Red), dish-level Ready & Undo.",
      icon: ChefHat,
      accent: "from-amber-500 to-orange-500",
      stat: `${activeOrders.filter((o) => o.status === "Cooking").length} tickets cooking`,
      previewBg: "bg-[#090A0C] text-white border-white/10",
    },
    {
      href: "/manager",
      badge: "Desktop Executive",
      title: "Manager Analytics",
      desc: "Revenue & nightly sales, occupancy rate, average turnaround time, Recharts analytics, live floor overview, menu & staff CRUD, reviews & loyalty.",
      icon: LayoutDashboard,
      accent: "from-emerald-500 to-teal-500",
      stat: hydrated ? `${formatCurrency(liveRevenue)} tonight` : "Live metrics",
      previewBg: "bg-white text-stone-900 border-stone-200",
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1C1917]">
      <InterfaceSwitcher theme="light" />

      {/* Explicit Demo Tenant Banner */}
      <div className="border-b border-amber-200 bg-amber-50/90 px-4 py-2.5 text-center text-xs font-medium text-amber-950">
        <span className="mr-2 inline-flex items-center rounded-full bg-amber-200/80 px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase">
          Live Sample Restaurant
        </span>
        You are exploring <strong>Kesar &amp; Ember</strong>, a sample demo workspace powered by HEARTOS.{" "}
        <Link href="/onboarding" className="font-bold text-[#A94724] underline underline-offset-2 hover:text-[#1C1917]">
          Create your own restaurant workspace →
        </Link>
      </div>

      {/* Editorial Hero Section */}
      <section className="relative overflow-hidden border-b border-stone-200/80">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-10 lg:py-16">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C85A32]/25 bg-[#C85A32]/8 px-3.5 py-1.5 text-xs font-semibold text-[#A94724]">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              Interactive Sample Workspace • Powered by HEARTOS
            </div>

            <div className="mt-5">
              <RestaurantLogo size="lg" showTagline />
            </div>

            <h1 className="mt-5 max-w-2xl font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-[#1C1917] sm:text-5xl lg:text-[3.4rem]">
              One live kitchen, floor &amp; dining room—{" "}
              <span className="text-[#C85A32]">perfectly in sync.</span>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg">
              Experience the full lifecycle of <strong className="font-semibold text-stone-900">Kesar &amp; Ember</strong> across four connected interfaces. Place an order on the Guest QR app, approve it on the Staff tablet, cook it on the KDS, and watch Manager analytics update live—even across separate browser tabs.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 rounded-full bg-[#1C1917] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-stone-900/15 transition hover:-translate-y-0.5 hover:bg-[#C85A32]"
              >
                <Layers className="h-4 w-4" />
                Open Live Sync Split-View
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={`/guest/${selectedTable.id}`}
                className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-3.5 text-sm font-semibold text-stone-800 shadow-sm transition hover:border-[#C85A32] hover:text-[#C85A32]"
              >
                <QrCode className="h-4 w-4" />
                Enter as Table {selectedTable.number}
              </Link>
            </div>

            {/* Live Quick Stats */}
            <div className="mt-8 grid max-w-xl grid-cols-3 gap-3 sm:gap-4">
              <div className="rounded-2xl border border-stone-200/90 bg-white p-3.5 shadow-sm">
                <p className="text-[11px] font-semibold tracking-wider text-stone-500 uppercase">
                  Occupancy
                </p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-stone-900">
                  {occupiedCount}/{state.tables.length}
                </p>
                <p className="text-xs text-emerald-600 font-medium">Tables active</p>
              </div>
              <div className="rounded-2xl border border-stone-200/90 bg-white p-3.5 shadow-sm">
                <p className="text-[11px] font-semibold tracking-wider text-stone-500 uppercase">
                  Live Orders
                </p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-stone-900">
                  {activeOrders.length}
                </p>
                <p className="text-xs text-[#C85A32] font-medium">
                  {pendingCount} to verify
                </p>
              </div>
              <div className="rounded-2xl border border-stone-200/90 bg-white p-3.5 shadow-sm">
                <p className="text-[11px] font-semibold tracking-wider text-stone-500 uppercase">
                  Tonight
                </p>
                <p className="mt-1 text-xl font-bold tabular-nums text-stone-900 sm:text-2xl">
                  {hydrated ? formatCurrency(liveRevenue) : "₹1,20,451"}
                </p>
                <p className="text-xs text-stone-500 font-medium">Gross sales</p>
              </div>
            </div>
          </div>

          {/* Right Hero Card: Restaurant Photo + Live QR Standee */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="relative overflow-hidden rounded-[28px] border border-stone-200 bg-white shadow-2xl shadow-stone-900/10"
            >
              <div className="relative h-56 w-full overflow-hidden sm:h-64">
                <Image
                  src="/images/restaurant-hero.jpg"
                  alt="Kesar & Ember dining room"
                  fill
                  className="object-cover"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                  Indiranagar Flagship
                </div>
                <div className="absolute right-4 bottom-4 left-4 flex items-end justify-between text-white">
                  <div>
                    <p className="font-serif text-xl font-semibold">Digital Table Standee</p>
                    <p className="text-xs text-white/80">
                      Scan or click to launch QR ordering
                    </p>
                  </div>
                  <span className="rounded-full bg-[#C85A32] px-3 py-1 text-xs font-bold">
                    {selectedTable.number}
                  </span>
                </div>
              </div>

              <div className="p-5 sm:p-6">
                <div className="flex flex-col items-center gap-5 sm:flex-row">
                  <div className="qr-plate shrink-0 rounded-2xl border-2 border-[#C85A32]/20 bg-[#FAF9F6] p-3 shadow-inner">
                    <QRCodeSVG
                      value={qrUrl}
                      size={124}
                      level="M"
                      fgColor="#1C1917"
                      bgColor="#FAF9F6"
                    />
                  </div>
                  <div className="min-w-0 flex-1 text-center sm:text-left">
                    <div className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold">
                      <span
                        className={cn(
                          "h-2 w-2 rounded-full",
                          getTableStatusMeta(selectedTable.status).dot
                        )}
                      />
                      {selectedTable.status}
                    </div>
                    <h2 className="mt-2 font-serif text-xl font-semibold text-stone-900">
                      {selectedTable.name} • {selectedTable.zone}
                    </h2>
                    <p className="mt-1 flex items-center justify-center gap-1.5 text-xs text-stone-500 sm:justify-start">
                      <Users className="h-3.5 w-3.5" />
                      Seats {selectedTable.capacity} • Active diners:{" "}
                      {selectedTable.diners.length}
                    </p>
                    <Link
                      href={`/guest/${selectedTable.id}`}
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#C85A32] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#A94724] sm:w-auto"
                    >
                      Launch {selectedTable.number} Menu
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Four Connected Interfaces */}
      <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
        <div className="mb-7 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold tracking-[0.14em] text-[#C85A32] uppercase">
              Four Connected Modules
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-stone-900">
              Launch any interface in real time
            </h2>
          </div>
          <p className="text-xs text-stone-500">
            Tip: Open Guest, Staff &amp; KDS in separate tabs to watch instant BroadcastChannel sync.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {INTERFACES.map((card, idx) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.href}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06 }}
              >
                <Link
                  href={card.href}
                  className={cn(
                    "group flex h-full flex-col justify-between rounded-[24px] border p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-xl",
                    card.previewBg
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className={cn(
                          "flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-md",
                          card.accent
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase",
                          card.previewBg.includes("bg-[#")
                            ? "bg-white/10 text-white/85"
                            : "bg-stone-100 text-stone-600"
                        )}
                      >
                        {card.badge}
                      </span>
                    </div>

                    <h3 className="mt-4 font-serif text-xl font-semibold tracking-tight">
                      {card.title}
                    </h3>
                    <p
                      className={cn(
                        "mt-2 text-sm leading-relaxed",
                        card.previewBg.includes("bg-[#")
                          ? "text-stone-400"
                          : "text-stone-600"
                      )}
                    >
                      {card.desc}
                    </p>
                  </div>

                  <div
                    className={cn(
                      "mt-6 flex items-center justify-between border-t pt-3.5 text-xs font-semibold",
                      card.previewBg.includes("bg-[#")
                        ? "border-white/10 text-stone-200"
                        : "border-stone-200 text-stone-800"
                    )}
                  >
                    <span className="tabular-nums">{card.stat}</span>
                    <span className="inline-flex items-center gap-1 transition-transform group-hover:translate-x-1">
                      Open <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Interactive Table QR Directory */}
      <section className="mx-auto max-w-[1440px] px-4 pb-12 sm:px-6 lg:px-10">
        <div className="rounded-[28px] border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold tracking-[0.14em] text-[#C85A32] uppercase">
                Unique Table QR Entry
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-stone-900 sm:text-3xl">
                Pick a table to preview QR or enter directly
              </h2>
            </div>
            <span className="text-xs text-stone-500">
              {state.tables.length} tables across Window, Main Hall, Terrace &amp; Bar Lounge
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {state.tables.map((t) => {
              const meta = getTableStatusMeta(t.status);
              const isSelected = t.id === selectedTableId;
              return (
                <div
                  key={t.id}
                  onClick={() => setSelectedTableId(t.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") setSelectedTableId(t.id);
                  }}
                  className={cn(
                    "cursor-pointer rounded-2xl border p-3.5 transition-all",
                    isSelected
                      ? "border-[#C85A32] bg-[#FAF9F6] ring-2 ring-[#C85A32]/20 shadow-md"
                      : "border-stone-200 bg-[#FAF9F6]/50 hover:border-stone-300 hover:bg-white"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-lg font-semibold text-stone-900">
                      {t.number}
                    </span>
                    <span className={cn("h-2.5 w-2.5 rounded-full", meta.dot)} />
                  </div>
                  <p className="mt-0.5 text-[11px] font-medium text-stone-500">
                    {t.zone} • {t.capacity} seats
                  </p>
                  <div className="mt-2.5 flex items-center justify-between">
                    <span
                      className={cn(
                        "rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                        meta.chipLight
                      )}
                    >
                      {t.status}
                    </span>
                    <Link
                      href={`/guest/${t.id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="text-[11px] font-semibold text-[#C85A32] hover:underline"
                    >
                      Open →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* End-to-End Operational Lifecycle Strip */}
      <section className="border-t border-stone-200/80 bg-[#F3EFE8]/70">
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
          <div className="mb-6 flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-[#C85A32] uppercase">
            <CheckCircle2 className="h-4 w-4" />
            End-to-End Lifecycle
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            {WORKFLOW_STEPS.map((step) => (
              <div
                key={step.num}
                className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-sm"
              >
                <span className="font-mono text-xs font-bold text-[#C85A32]">
                  {step.num}
                </span>
                <h3 className="mt-1.5 text-sm font-bold text-stone-900">{step.title}</h3>
                <p className="mt-0.5 text-xs text-stone-500">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
