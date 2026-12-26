"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  Award,
  BarChart3,
  Clock,
  DollarSign,
  LayoutDashboard,
  MessageSquare,
  Plus,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  TrendingUp,
  Users,
  Utensils,
  X,
} from "lucide-react";
import { useRestaurant } from "@/context/RestaurantContext";
import { InterfaceSwitcher } from "@/components/shared/InterfaceSwitcher";
import { RestaurantLogo } from "@/components/shared/RestaurantLogo";
import {
  formatCurrency,
  formatElapsedMinutes,
  getTableStatusMeta,
} from "@/lib/format";
import type {
  MenuCategory,
  StaffMember,
  Station,
} from "@/types/restaurant";
import { cn } from "@/lib/utils";

type ManagerTab = "overview" | "menu" | "staff" | "orders" | "insights";

const PIE_COLORS = ["#C85A32", "#D98E2B", "#0EA5E9"];

export function ManagerDashboard() {
  const {
    state,
    now,
    hydrated,
    toggleMenuAvailability,
    updateMenuPrice,
    addMenuItem,
    deleteMenuItem,
    updateStaffStatus,
    addStaffMember,
  } = useRestaurant();

  const [tab, setTab] = useState<ManagerTab>("overview");
  const [addDishOpen, setAddDishOpen] = useState(false);
  const [addStaffOpen, setAddStaffOpen] = useState(false);
  const [orderFilter, setOrderFilter] = useState<"All" | "Active" | "Paid">("All");

  // Live Computed KPIs
  const nightlyRevenue =
    state.nightlyBaselineRevenue +
    state.payments.reduce((sum, p) => sum + p.total, 0);
  const openOrdersTotal = state.orders
    .filter((o) => o.status !== "Paid" && o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.total, 0);
  const activeTables = state.tables.filter((t) => t.status !== "Available").length;
  const occupancyPct = Math.round((activeTables / state.tables.length) * 100);
  const liveOrderCount = state.orders.filter(
    (o) => o.status !== "Paid" && o.status !== "Cancelled"
  ).length;
  const avgTurnaround = Math.round(
    state.turnaroundSamplesMins.reduce((a, b) => a + b, 0) /
      Math.max(1, state.turnaroundSamplesMins.length)
  );
  const avgRating =
    state.reviews.reduce((s, r) => s + r.rating, 0) /
    Math.max(1, state.reviews.length);

  // Station revenue mix from orders
  const stationMix = useMemo(() => {
    const totals: Record<Station, number> = { Tandoor: 0, Curry: 0, Drinks: 0 };
    state.orders.forEach((o) => {
      if (o.status === "Cancelled") return;
      o.items.forEach((i) => {
        totals[i.station] += i.unitPrice * i.quantity;
      });
    });
    return [
      { name: "Tandoor", value: totals.Tandoor || 1400 },
      { name: "Curry", value: totals.Curry || 1800 },
      { name: "Drinks & Desserts", value: totals.Drinks || 900 },
    ];
  }, [state.orders]);

  // Top dishes popularity
  const topDishes = useMemo(() => {
    const counts: Record<string, { name: string; qty: number; revenue: number }> = {};
    state.orders.forEach((o) => {
      if (o.status === "Cancelled") return;
      o.items.forEach((i) => {
        if (!counts[i.name]) counts[i.name] = { name: i.name, qty: 0, revenue: 0 };
        counts[i.name].qty += i.quantity;
        counts[i.name].revenue += i.unitPrice * i.quantity;
      });
    });
    return Object.values(counts)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6);
  }, [state.orders]);

  const filteredOrders = state.orders.filter((o) => {
    if (orderFilter === "Active") return o.status !== "Paid" && o.status !== "Cancelled";
    if (orderFilter === "Paid") return o.status === "Paid";
    return true;
  });

  const NAV: Array<{ id: ManagerTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "menu", label: "Menu Manager", icon: Utensils },
    { id: "staff", label: "Staff & Shifts", icon: Users },
    { id: "orders", label: "Orders & Reviews", icon: MessageSquare },
    { id: "insights", label: "Loyalty & Insights", icon: Award },
  ];

  return (
    <div className="min-h-screen bg-[#F5F5F4] text-stone-900">
      <InterfaceSwitcher theme="light" />

      <div className="mx-auto flex max-w-[1600px] flex-col lg:flex-row">
        {/* Desktop Executive Sidebar */}
        <aside className="border-b border-stone-200 bg-white lg:sticky lg:top-11 lg:h-[calc(100vh-2.75rem)] lg:w-64 lg:shrink-0 lg:border-r lg:border-b-0">
          <div className="flex flex-col justify-between p-5 lg:h-full">
            <div>
              <RestaurantLogo size="sm" showTagline />
              <div className="mt-6 flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
                {NAV.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id)}
                      className={cn(
                        "flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition",
                        active
                          ? "bg-[#1C1917] text-white shadow-sm"
                          : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 hidden rounded-2xl border border-[#C85A32]/20 bg-[#FAF9F6] p-4 lg:block">
              <p className="text-[10px] font-bold tracking-wider text-[#C85A32] uppercase">
                Live Check Pipeline
              </p>
              <p className="mt-1 font-serif text-2xl font-semibold tabular-nums text-stone-900">
                {formatCurrency(openOrdersTotal)}
              </p>
              <p className="mt-0.5 text-xs text-stone-500">
                Open across {liveOrderCount} live orders
              </p>
              <Link
                href="/staff"
                className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#C85A32] hover:underline"
              >
                Inspect Floor Tablet <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </aside>

        {/* Main Executive Content */}
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          {/* Header Row */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold tracking-[0.12em] text-[#C85A32] uppercase">
                Executive Command
              </p>
              <h1 className="font-serif text-3xl font-semibold tracking-tight text-stone-900">
                {NAV.find((n) => n.id === tab)?.label}
              </h1>
            </div>

            <div className="flex items-center gap-2">
              {tab === "menu" && (
                <button
                  type="button"
                  onClick={() => setAddDishOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#C85A32] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#A94724]"
                >
                  <Plus className="h-4 w-4" />
                  Add New Dish
                </button>
              )}
              {tab === "staff" && (
                <button
                  type="button"
                  onClick={() => setAddStaffOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#C85A32] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#A94724]"
                >
                  <Plus className="h-4 w-4" />
                  Add Team Member
                </button>
              )}
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                Live Sync Active
              </span>
            </div>
          </div>

          {/* 1. OVERVIEW */}
          {tab === "overview" && (
            <div className="space-y-6">
              {/* KPI Strip */}
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <KpiCard
                  label="Total Nightly Sales"
                  value={hydrated ? formatCurrency(nightlyRevenue) : "₹1,20,451"}
                  delta="+14.2% vs last Sat"
                  icon={DollarSign}
                  tone="terracotta"
                />
                <KpiCard
                  label="Occupancy Rate"
                  value={`${occupancyPct}%`}
                  delta={`${activeTables} of ${state.tables.length} tables active`}
                  icon={Users}
                  tone="emerald"
                />
                <KpiCard
                  label="Live Active Orders"
                  value={String(liveOrderCount)}
                  delta={`${formatCurrency(openOrdersTotal)} open pipeline`}
                  icon={ShoppingBag}
                  tone="sky"
                />
                <KpiCard
                  label="Avg Turnaround Time"
                  value={`${avgTurnaround} min`}
                  delta="Target under 50 min"
                  icon={Clock}
                  tone="amber"
                />
              </div>

              {/* Charts Row */}
              <div className="grid gap-6 xl:grid-cols-12">
                <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm xl:col-span-8">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h2 className="font-serif text-xl font-semibold text-stone-900">
                        Hourly Nightly Revenue
                      </h2>
                      <p className="text-xs text-stone-500">
                        Updates automatically when a guest settles their bill
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                      <TrendingUp className="h-3.5 w-3.5" /> Peak 8 PM
                    </span>
                  </div>
                  <div className="h-[260px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={state.hourlySales}>
                        <defs>
                          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#C85A32" stopOpacity={0.32} />
                            <stop offset="95%" stopColor="#C85A32" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" vertical={false} />
                        <XAxis
                          dataKey="hour"
                          tick={{ fontSize: 12, fill: "#78716C" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                          tick={{ fontSize: 12, fill: "#78716C" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          formatter={(val) => [formatCurrency(Number(val)), "Revenue"]}
                          contentStyle={{
                            borderRadius: 12,
                            border: "1px solid #E7E5E4",
                            fontSize: 12,
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="revenue"
                          stroke="#C85A32"
                          strokeWidth={2.5}
                          fill="url(#revGrad)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Station Revenue Mix Donut */}
                <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm xl:col-span-4">
                  <h2 className="font-serif text-xl font-semibold text-stone-900">
                    Sales by Kitchen Station
                  </h2>
                  <p className="text-xs text-stone-500">Live order routing mix</p>
                  <div className="h-[200px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={stationMix}
                          innerRadius={56}
                          outerRadius={82}
                          paddingAngle={4}
                          dataKey="value"
                        >
                          {stationMix.map((_, idx) => (
                            <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(val) => formatCurrency(Number(val))}
                          contentStyle={{ borderRadius: 12, fontSize: 12 }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-2 space-y-1.5">
                    {stationMix.map((entry, idx) => (
                      <div
                        key={entry.name}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="flex items-center gap-2 font-semibold text-stone-700">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                          />
                          {entry.name}
                        </span>
                        <span className="font-mono font-bold tabular-nums text-stone-900">
                          {formatCurrency(entry.value)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Live Floor Mini Overview + Weekly Bar */}
              <div className="grid gap-6 xl:grid-cols-12">
                <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm xl:col-span-7">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h2 className="font-serif text-xl font-semibold text-stone-900">
                        Live Floor Overview
                      </h2>
                      <p className="text-xs text-stone-500">
                        Synced instantaneously with Staff Tablet &amp; Guest Checkouts
                      </p>
                    </div>
                    <Link
                      href="/staff"
                      className="rounded-full border border-stone-200 px-3 py-1 text-xs font-semibold text-stone-700 hover:border-[#C85A32] hover:text-[#C85A32]"
                    >
                      Open Floor Map →
                    </Link>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                    {state.tables.map((t) => {
                      const meta = getTableStatusMeta(t.status);
                      return (
                        <div
                          key={t.id}
                          className="rounded-2xl border border-stone-200 bg-[#FAF9F6] p-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-serif text-base font-semibold text-stone-900">
                              {t.number}
                            </span>
                            <span className={cn("h-2.5 w-2.5 rounded-full", meta.dot)} />
                          </div>
                          <p className="text-[10px] text-stone-500">{t.zone}</p>
                          <span
                            className={cn(
                              "mt-2 inline-block rounded-full border px-2 py-0.5 text-[9px] font-bold",
                              meta.chipLight
                            )}
                          >
                            {t.status}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm xl:col-span-5">
                  <h2 className="font-serif text-xl font-semibold text-stone-900">
                    Weekly Revenue Trend
                  </h2>
                  <p className="text-xs text-stone-500">Mon – Sun gross restaurant sales</p>
                  <div className="mt-4 h-[230px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={state.weeklySales}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" vertical={false} />
                        <XAxis
                          dataKey="day"
                          tick={{ fontSize: 12, fill: "#78716C" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                          tick={{ fontSize: 11, fill: "#78716C" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          formatter={(val) => [formatCurrency(Number(val)), "Sales"]}
                          contentStyle={{ borderRadius: 12, fontSize: 12 }}
                        />
                        <Bar dataKey="revenue" fill="#1C1917" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. MENU MANAGER */}
          {tab === "menu" && (
            <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="border-b border-stone-200 bg-[#FAF9F6] text-[11px] font-bold tracking-wider text-stone-500 uppercase">
                    <tr>
                      <th className="px-5 py-3.5">Dish</th>
                      <th className="px-4 py-3.5">Category</th>
                      <th className="px-4 py-3.5">Station</th>
                      <th className="px-4 py-3.5">Full Price</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {state.menu.map((item) => (
                      <tr key={item.id} className="hover:bg-stone-50/70">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                              <Image
                                src={item.image}
                                alt={item.name}
                                fill
                                className="object-cover"
                              />
                            </div>
                            <div>
                              <p className="font-semibold text-stone-900">{item.name}</p>
                              <p className="text-[11px] text-stone-500">
                                {item.isVeg ? "Veg" : "Non-Veg"} • {item.prepTimeMins} min prep
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs font-medium text-stone-600">
                          {item.category}
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-bold text-stone-700">
                            {item.station}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-sm font-bold tabular-nums text-stone-900">
                              {formatCurrency(item.fullPrice)}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateMenuPrice(item.id, item.fullPrice + 20, item.halfPrice)}
                              className="rounded border border-stone-200 px-1.5 py-0.5 text-[10px] font-bold text-stone-500 hover:bg-stone-100"
                              title="Increase ₹20"
                            >
                              +20
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => toggleMenuAvailability(item.id)}
                            className={cn(
                              "rounded-full border px-3 py-1 text-[11px] font-bold transition",
                              item.available
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                : "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                            )}
                          >
                            {item.available ? "In Stock" : "Sold Out (86'd)"}
                          </button>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => deleteMenuItem(item.id)}
                            className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600"
                            aria-label={`Delete ${item.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. STAFF & SHIFTS */}
          {tab === "staff" && (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {state.staff.map((member) => {
                const activeTablesForMember = state.tables.filter(
                  (t) => t.assignedWaiterId === member.id && t.status !== "Available"
                ).length;

                return (
                  <div
                    key={member.id}
                    className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className="flex h-12 w-12 items-center justify-center rounded-2xl text-sm font-bold text-white shadow-sm"
                          style={{ backgroundColor: member.color }}
                        >
                          {member.initials}
                        </span>
                        <div>
                          <h3 className="font-semibold text-stone-900">{member.name}</h3>
                          <p className="text-xs text-stone-500">
                            {member.role} • {member.shift}
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {member.avgRating.toFixed(1)}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-xl bg-[#FAF9F6] p-2.5">
                        <p className="text-stone-400">Active Tables</p>
                        <p className="font-mono text-lg font-bold text-stone-900">
                          {activeTablesForMember}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#FAF9F6] p-2.5">
                        <p className="text-stone-400">Tables Tonight</p>
                        <p className="font-mono text-lg font-bold text-stone-900">
                          {member.tablesServed}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex gap-1.5">
                      {(["On Duty", "Break", "Off Duty"] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => updateStaffStatus(member.id, st)}
                          className={cn(
                            "flex-1 rounded-xl border py-1.5 text-[11px] font-bold transition",
                            member.status === st
                              ? st === "On Duty"
                                ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                                : st === "Break"
                                ? "border-amber-400 bg-amber-50 text-amber-700"
                                : "border-stone-400 bg-stone-200 text-stone-800"
                              : "border-stone-200 bg-white text-stone-500 hover:bg-stone-50"
                          )}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* 4. ORDERS & REVIEWS */}
          {tab === "orders" && (
            <div className="grid gap-6 xl:grid-cols-12">
              <div className="space-y-4 xl:col-span-7">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl font-semibold text-stone-900">
                    Order Ledger ({filteredOrders.length})
                  </h2>
                  <div className="flex gap-1 rounded-xl border border-stone-200 bg-white p-1">
                    {(["All", "Active", "Paid"] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setOrderFilter(f)}
                        className={cn(
                          "rounded-lg px-3 py-1 text-xs font-semibold",
                          orderFilter === f
                            ? "bg-[#1C1917] text-white"
                            : "text-stone-600 hover:bg-stone-100"
                        )}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[560px] text-left text-xs">
                      <thead className="border-b border-stone-200 bg-[#FAF9F6] text-[10px] font-bold tracking-wider text-stone-500 uppercase">
                        <tr>
                          <th className="px-4 py-3">Order</th>
                          <th className="px-4 py-3">Table</th>
                          <th className="px-4 py-3">Server</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3">Time</th>
                          <th className="px-4 py-3 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {filteredOrders.map((o) => (
                          <tr key={o.id} className="hover:bg-stone-50">
                            <td className="px-4 py-3 font-mono font-bold text-stone-900">
                              {o.orderNumber}
                            </td>
                            <td className="px-4 py-3 font-semibold">{o.tableNumber}</td>
                            <td className="px-4 py-3 text-stone-600">{o.waiterName}</td>
                            <td className="px-4 py-3">
                              <span
                                className={cn(
                                  "rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                                  o.status === "Paid"
                                    ? "bg-emerald-50 text-emerald-700"
                                    : o.status === "Pending"
                                    ? "bg-amber-50 text-amber-800"
                                    : o.status === "Cancelled"
                                    ? "bg-red-50 text-red-700"
                                    : "bg-sky-50 text-sky-700"
                                )}
                              >
                                {o.status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-stone-500 tabular-nums">
                              {hydrated ? formatElapsedMinutes(o.createdAt, now) : "..."}
                            </td>
                            <td className="px-4 py-3 text-right font-mono font-bold tabular-nums text-stone-900">
                              {formatCurrency(o.total)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div className="space-y-4 xl:col-span-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl font-semibold text-stone-900">
                    Guest Reviews
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 border border-amber-200">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {avgRating.toFixed(1)} avg ({state.reviews.length})
                  </span>
                </div>

                <div className="space-y-3">
                  {state.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-3xl border border-stone-200 bg-white p-4 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-stone-900">
                            {rev.guestName}{" "}
                            <span className="font-normal text-stone-400">
                              • Table {rev.tableNumber}
                            </span>
                          </p>
                          <div className="mt-0.5 flex items-center gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={cn(
                                  "h-3.5 w-3.5",
                                  i < rev.rating
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-stone-200"
                                )}
                              />
                            ))}
                          </div>
                        </div>
                        <span className="text-[10px] text-stone-400 tabular-nums">
                          {hydrated ? formatElapsedMinutes(rev.createdAt, now) : "recent"}
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-stone-600">
                        “{rev.comment}”
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {rev.tags.map((t) => (
                          <span
                            key={t}
                            className="rounded-full bg-[#FAF9F6] px-2.5 py-0.5 text-[10px] font-semibold text-stone-600 border border-stone-200"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 5. LOYALTY & INSIGHTS */}
          {tab === "insights" && (
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-3xl bg-gradient-to-br from-[#2B1F1A] to-[#C85A32] p-5 text-white shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white/80">
                      Active Loyalty Wallet
                    </span>
                    <Sparkles className="h-4 w-4 text-amber-300" />
                  </div>
                  <p className="mt-2 font-serif text-4xl font-semibold tabular-nums">
                    {state.loyalty.points.toLocaleString("en-IN")} pts
                  </p>
                  <p className="mt-1 text-xs text-white/80">
                    Tier: {state.loyalty.tier} • {state.loyalty.redeemedRewardIds.length} rewards redeemed
                  </p>
                </div>

                <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
                  <p className="text-xs font-bold tracking-wider text-stone-400 uppercase">
                    Repeat Guest Retention
                  </p>
                  <p className="mt-2 font-serif text-4xl font-semibold text-stone-900">
                    68%
                  </p>
                  <p className="mt-1 text-xs font-medium text-emerald-700">
                    +9% lift since QR Loyalty launch
                  </p>
                </div>

                <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
                  <p className="text-xs font-bold tracking-wider text-stone-400 uppercase">
                    Trivia Engagement Rate
                  </p>
                  <p className="mt-2 font-serif text-4xl font-semibold text-stone-900">
                    41%
                  </p>
                  <p className="mt-1 text-xs text-stone-500">
                    Guests playing during kitchen wait time
                  </p>
                </div>
              </div>

              <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-[#C85A32]" />
                  <h2 className="font-serif text-xl font-semibold text-stone-900">
                    Top Performing Dishes by Revenue
                  </h2>
                </div>
                <div className="space-y-3">
                  {topDishes.map((d, i) => {
                    const max = topDishes[0]?.revenue || 1;
                    return (
                      <div key={d.name} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-stone-800">
                            <span className="mr-2 font-mono text-stone-400">
                              #{i + 1}
                            </span>
                            {d.name}{" "}
                            <span className="text-stone-400">({d.qty} sold)</span>
                          </span>
                          <span className="font-mono font-bold tabular-nums text-stone-900">
                            {formatCurrency(d.revenue)}
                          </span>
                        </div>
                        <div className="h-2.5 overflow-hidden rounded-full bg-stone-100">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#C85A32] to-amber-500"
                            style={{ width: `${Math.max(12, Math.round((d.revenue / max) * 100))}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Add Dish Modal */}
      {addDishOpen && (
        <AddDishModal
          onClose={() => setAddDishOpen(false)}
          onSave={(payload) => {
            addMenuItem(payload);
            setAddDishOpen(false);
          }}
        />
      )}

      {/* Add Staff Modal */}
      {addStaffOpen && (
        <AddStaffModal
          onClose={() => setAddStaffOpen(false)}
          onSave={(payload) => {
            addStaffMember(payload);
            setAddStaffOpen(false);
          }}
        />
      )}
    </div>
  );
}

function KpiCard({
  label,
  value,
  delta,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  delta: string;
  icon: typeof DollarSign;
  tone: "terracotta" | "emerald" | "sky" | "amber";
}) {
  const toneClasses = {
    terracotta: "bg-[#C85A32]/10 text-[#C85A32]",
    emerald: "bg-emerald-50 text-emerald-700",
    sky: "bg-sky-50 text-sky-700",
    amber: "bg-amber-50 text-amber-700",
  }[tone];

  return (
    <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold tracking-wider text-stone-500 uppercase">
          {label}
        </p>
        <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl", toneClasses)}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-2 font-serif text-3xl font-semibold tabular-nums text-stone-900">
        {value}
      </p>
      <p className="mt-1 text-xs font-medium text-stone-500">{delta}</p>
    </div>
  );
}

function AddDishModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (item: Parameters<ReturnType<typeof useRestaurant>["addMenuItem"]>[0]) => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<MenuCategory>("Curries");
  const [station, setStation] = useState<Station>("Curry");
  const [fullPrice, setFullPrice] = useState(480);
  const [isVeg, setIsVeg] = useState(true);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-2xl font-semibold">Add Menu Dish</h3>
          <button type="button" onClick={onClose} className="rounded-full p-2 hover:bg-stone-100">
            <X className="h-4 w-4" />
          </button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            onSave({
              name: name.trim(),
              description: description.trim() || "Seasonal chef special prepared fresh to order.",
              category,
              station,
              image:
                station === "Tandoor"
                  ? "/images/paneer-tikka.jpg"
                  : station === "Drinks"
                  ? "/images/mango-highball.jpg"
                  : "/images/butter-chicken.jpg",
              fullPrice: Number(fullPrice) || 420,
              halfPrice: Math.round((Number(fullPrice) || 420) * 0.62),
              isVeg,
              spiceLevel: 1,
              allergens: ["Dairy"],
              prepTimeMins: 14,
              calories: 440,
              available: true,
              addons: [],
            });
          }}
          className="mt-4 space-y-3"
        >
          <input
            required
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Dish name (e.g., Smoked Malai Kofta)"
            className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C85A32]"
          />
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short appetizing description..."
            className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm outline-none focus:border-[#C85A32]"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as MenuCategory)}
              className="rounded-xl border border-stone-200 px-3 py-2 text-sm"
            >
              <option>Starters</option>
              <option>Tandoor</option>
              <option>Curries</option>
              <option>Biryani &amp; Breads</option>
              <option>Drinks</option>
              <option>Desserts</option>
            </select>
            <select
              value={station}
              onChange={(e) => setStation(e.target.value as Station)}
              className="rounded-xl border border-stone-200 px-3 py-2 text-sm"
            >
              <option>Tandoor</option>
              <option>Curry</option>
              <option>Drinks</option>
            </select>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="number"
              min={50}
              value={fullPrice}
              onChange={(e) => setFullPrice(Number(e.target.value))}
              className="w-32 rounded-xl border border-stone-200 px-3 py-2 font-mono text-sm"
            />
            <label className="flex items-center gap-2 text-xs font-semibold text-stone-700">
              <input
                type="checkbox"
                checked={isVeg}
                onChange={(e) => setIsVeg(e.target.checked)}
              />
              Vegetarian
            </label>
          </div>
          <button
            type="submit"
            className="mt-2 w-full rounded-xl bg-[#C85A32] py-3 text-sm font-bold text-white hover:bg-[#A94724]"
          >
            Publish to Guest QR Menu
          </button>
        </form>
      </div>
    </div>
  );
}

function AddStaffModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (member: Parameters<ReturnType<typeof useRestaurant>["addStaffMember"]>[0]) => void;
}) {
  const [name, setName] = useState("");
  const [role, setRole] = useState<StaffMember["role"]>("Waiter");
  const [shift, setShift] = useState<StaffMember["shift"]>("Evening");

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-2xl font-semibold">Add Team Member</h3>
          <button type="button" onClick={onClose} className="rounded-full p-2 hover:bg-stone-100">
            <X className="h-4 w-4" />
          </button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            const parts = name.trim().split(" ");
            const initials = parts
              .map((p) => p[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();
            onSave({
              name: name.trim(),
              role,
              initials,
              color: "#C85A32",
              phone: "+91 98450 22999",
              shift,
              status: "On Duty",
              assignedZones: ["Main Hall"],
            });
          }}
          className="mt-4 space-y-3"
        >
          <input
            required
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C85A32]"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as StaffMember["role"])}
            className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
          >
            <option>Waiter</option>
            <option>Senior Captain</option>
            <option>Chef</option>
            <option>Bartender</option>
          </select>
          <select
            value={shift}
            onChange={(e) => setShift(e.target.value as StaffMember["shift"])}
            className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
          >
            <option>Evening</option>
            <option>Morning</option>
            <option>Full Day</option>
          </select>
          <button
            type="submit"
            className="w-full rounded-xl bg-[#1C1917] py-3 text-sm font-bold text-white hover:bg-[#C85A32]"
          >
            Add to Shift Roster
          </button>
        </form>
      </div>
    </div>
  );
}
