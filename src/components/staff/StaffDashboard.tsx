"use client";

import { useState } from "react";
import {
  BellRing,
  Check,
  Clock,
  Droplets,
  HelpCircle,
  History,
  LayoutGrid,
  Receipt,
  UtensilsCrossed,
  Volume2,
  VolumeX,
  ClipboardCheck,
} from "lucide-react";
import { useRestaurant } from "@/context/RestaurantContext";
import { InterfaceSwitcher } from "@/components/shared/InterfaceSwitcher";
import { RestaurantLogo } from "@/components/shared/RestaurantLogo";
import { FloorMap } from "@/components/staff/FloorMap";
import { OrderVerification } from "@/components/staff/OrderVerification";
import { playAlertSound } from "@/lib/audio";
import {
  formatCurrency,
  formatElapsedMinutes,
  formatTimeClock,
} from "@/lib/format";
import { cn } from "@/lib/utils";

type StaffTab = "queue" | "floor" | "history";

export function StaffDashboard() {
  const {
    state,
    now,
    hydrated,
    acknowledgeCall,
    resolveCall,
    toggleSound,
  } = useRestaurant();
  const [tab, setTab] = useState<StaffTab>("queue");

  const pendingCount = state.orders.filter((o) => o.status === "Pending").length;
  const openCalls = state.waiterCalls.filter((c) => c.status !== "Resolved");
  const activeTables = state.tables.filter((t) => t.status !== "Available").length;
  const readyCount = state.orders.filter((o) => o.status === "Ready").length;

  const historyOrders = [...state.orders].sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div className="min-h-screen bg-[#111315] text-stone-100">
      <InterfaceSwitcher theme="dark" />

      {/* Top Command Header */}
      <header className="border-b border-white/8 bg-[#15181C]">
        <div className="mx-auto flex max-w-[1520px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-4">
            <RestaurantLogo variant="light" size="sm" />
            <div className="hidden h-7 w-px bg-white/10 sm:block" />
            <div className="hidden sm:block">
              <p className="text-sm font-bold text-white">Staff &amp; Floor Command</p>
              <p className="text-[11px] text-stone-400">
                Evening Service • {hydrated ? formatTimeClock(now) : "--:--"}
              </p>
            </div>
          </div>

          {/* Live Status Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="rounded-xl border border-white/10 bg-[#111315] px-3 py-1.5 text-xs">
              <span className="text-stone-400">Tables</span>{" "}
              <span className="ml-1 font-mono font-bold text-white tabular-nums">
                {activeTables}/{state.tables.length}
              </span>
            </div>
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs">
              <span className="text-amber-300">Pending</span>{" "}
              <span className="ml-1 font-mono font-bold text-amber-200 tabular-nums">
                {pendingCount}
              </span>
            </div>
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs">
              <span className="text-emerald-300">Ready</span>{" "}
              <span className="ml-1 font-mono font-bold text-emerald-200 tabular-nums">
                {readyCount}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                toggleSound();
                if (!state.soundEnabled) {
                  playAlertSound("new-order");
                }
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition",
                state.soundEnabled
                  ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                  : "border-white/10 bg-white/5 text-stone-400"
              )}
            >
              {state.soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              {state.soundEnabled ? "Sound On" : "Muted"}
            </button>
          </div>
        </div>
      </header>

      {/* Main Tablet Workspace Grid */}
      <div className="mx-auto grid max-w-[1520px] gap-6 px-4 py-6 sm:px-6 xl:grid-cols-12">
        {/* Left Main Area */}
        <div className="space-y-5 xl:col-span-9">
          {/* Tab Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-2xl border border-white/10 bg-[#191C20] p-1">
              {[
                {
                  id: "queue" as const,
                  label: "Order Verification",
                  icon: ClipboardCheck,
                  badge: pendingCount + readyCount,
                },
                {
                  id: "floor" as const,
                  label: "Interactive Floor Map",
                  icon: LayoutGrid,
                },
                {
                  id: "history" as const,
                  label: "Order History",
                  icon: History,
                },
              ].map((t) => {
                const Icon = t.icon;
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition",
                      active
                        ? "bg-[#C85A32] text-white shadow-sm"
                        : "text-stone-400 hover:text-white"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {t.label}
                    {t.badge !== undefined && t.badge > 0 && (
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                          active ? "bg-white/25 text-white" : "bg-amber-400 text-amber-950"
                        )}
                      >
                        {t.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {tab === "queue" && <OrderVerification />}
          {tab === "floor" && <FloorMap />}
          {tab === "history" && (
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#191C20]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-xs">
                  <thead className="border-b border-white/10 bg-[#15181C] text-[10px] font-bold tracking-wider text-stone-400 uppercase">
                    <tr>
                      <th className="px-4 py-3.5">Order</th>
                      <th className="px-4 py-3.5">Table</th>
                      <th className="px-4 py-3.5">Items</th>
                      <th className="px-4 py-3.5">Waiter</th>
                      <th className="px-4 py-3.5">Elapsed</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/6">
                    {historyOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-white/[0.03]">
                        <td className="px-4 py-3.5 font-mono font-bold text-white">
                          {o.orderNumber}
                        </td>
                        <td className="px-4 py-3.5 font-bold text-stone-200">
                          {o.tableNumber}
                        </td>
                        <td className="max-w-[240px] truncate px-4 py-3.5 text-stone-400">
                          {o.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}
                        </td>
                        <td className="px-4 py-3.5 text-stone-300">{o.waiterName}</td>
                        <td className="px-4 py-3.5 font-mono text-stone-400 tabular-nums">
                          {hydrated ? formatElapsedMinutes(o.createdAt, now) : "..."}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={cn(
                              "rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                              o.status === "Paid"
                                ? "bg-emerald-500/15 text-emerald-300"
                                : o.status === "Pending"
                                ? "bg-amber-500/20 text-amber-300"
                                : o.status === "Cancelled"
                                ? "bg-red-500/20 text-red-300"
                                : "bg-sky-500/15 text-sky-300"
                            )}
                          >
                            {o.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono font-bold tabular-nums text-white">
                          {formatCurrency(o.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Live Waiter Calls & Alerts Rail */}
        <aside className="xl:col-span-3">
          <div className="sticky top-16 rounded-3xl border border-white/10 bg-[#191C20] p-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-xs font-bold tracking-wider text-white uppercase">
                <BellRing
                  className={cn(
                    "h-4 w-4",
                    openCalls.length > 0 ? "animate-bounce text-red-400" : "text-stone-500"
                  )}
                />
                Service Requests ({openCalls.length})
              </h3>
              <button
                type="button"
                onClick={() => playAlertSound("waiter-call")}
                className="rounded-lg bg-white/8 px-2 py-1 text-[10px] font-semibold text-stone-300 hover:bg-white/15"
              >
                Test chime
              </button>
            </div>

            {openCalls.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-white/12 bg-[#111315] px-4 py-8 text-center">
                <Check className="mx-auto h-6 w-6 text-emerald-500" />
                <p className="mt-2 text-xs font-semibold text-stone-300">
                  Floor all caught up
                </p>
                <p className="mt-0.5 text-[11px] text-stone-500">
                  Guest water, napkin &amp; bill pings appear live here.
                </p>
              </div>
            ) : (
              <div className="mt-3 space-y-3">
                {openCalls.map((call) => {
                  const Icon =
                    call.type === "Water"
                      ? Droplets
                      : call.type === "Bill"
                      ? Receipt
                      : call.type === "Napkins"
                      ? UtensilsCrossed
                      : HelpCircle;
                  const waiter = state.staff.find((s) => s.id === call.assignedWaiterId);

                  return (
                    <div
                      key={call.id}
                      className={cn(
                        "rounded-2xl border p-3.5 transition",
                        call.status === "Open"
                          ? "border-red-500/45 bg-red-500/10"
                          : "border-amber-500/35 bg-amber-500/8"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-white">
                            <Icon className="h-4 w-4" />
                          </span>
                          <div>
                            <p className="text-sm font-bold text-white">
                              {call.tableNumber} • {call.type}
                            </p>
                            <p className="flex items-center gap-1 text-[10px] text-stone-400 tabular-nums">
                              <Clock className="h-3 w-3" />
                              {hydrated ? formatElapsedMinutes(call.createdAt, now) : "now"} •{" "}
                              {waiter?.name.split(" ")[0] ?? "Staff"}
                            </p>
                          </div>
                        </div>
                      </div>
                      {call.note && (
                        <p className="mt-2 rounded-lg bg-black/25 px-2.5 py-1.5 text-[11px] text-stone-200">
                          “{call.note}”
                        </p>
                      )}
                      <div className="mt-3 flex gap-2">
                        {call.status === "Open" && (
                          <button
                            type="button"
                            onClick={() => acknowledgeCall(call.id)}
                            className="flex-1 rounded-xl bg-white/10 py-1.5 text-[11px] font-bold text-white hover:bg-white/20"
                          >
                            On My Way
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => resolveCall(call.id)}
                          className="flex-1 rounded-xl bg-emerald-500 py-1.5 text-[11px] font-bold text-emerald-950 hover:bg-emerald-400"
                        >
                          Done
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Shift Roster Mini Summary */}
            <div className="mt-5 border-t border-white/10 pt-4">
              <p className="text-[10px] font-bold tracking-wider text-stone-400 uppercase">
                On-Duty Floor Team
              </p>
              <div className="mt-2.5 space-y-2">
                {state.staff
                  .filter((s) => s.role === "Waiter" || s.role === "Senior Captain")
                  .map((s) => {
                    const count = state.tables.filter(
                      (t) => t.assignedWaiterId === s.id && t.status !== "Available"
                    ).length;
                    return (
                      <div
                        key={s.id}
                        className="flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white"
                            style={{ backgroundColor: s.color }}
                          >
                            {s.initials}
                          </span>
                          <span className="font-medium text-stone-200">{s.name}</span>
                        </div>
                        <span className="font-mono text-[11px] text-stone-400">
                          {count} active
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
