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
    <div className="min-h-screen bg-[#F5F1E9] text-[#24211E] dark:bg-[#111315] dark:text-stone-100">
      <InterfaceSwitcher />

      {/* Top Command Header */}
      <header className="border-b border-[#E7DED2] bg-[#FBF9F5] dark:border-white/8 dark:bg-[#15181C]">
        <div className="mx-auto flex max-w-[1520px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-4">
            <RestaurantLogo variant="adaptive" size="sm" />
            <div className="hidden h-7 w-px bg-[#E7DED2] sm:block dark:bg-white/10" />
            <div className="hidden sm:block">
              <p className="text-sm font-bold text-[#24211E] dark:text-white">
                Team &amp; Floor Command
              </p>
              <p className="text-[11px] text-[#786F66] dark:text-stone-400">
                Evening Service • {hydrated ? formatTimeClock(now) : "--:--"}
              </p>
            </div>
          </div>

          {/* Live Status Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="rounded-xl border border-[#E7DED2] bg-[#F3EDE3] px-3 py-1.5 text-xs dark:border-white/10 dark:bg-[#111315]">
              <span className="text-[#786F66] dark:text-stone-400">Tables</span>{" "}
              <span className="ml-1 font-mono font-bold text-[#24211E] tabular-nums dark:text-white">
                {activeTables}/{state.tables.length}
              </span>
            </div>
            <div className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs dark:border-amber-500/30 dark:bg-amber-500/10">
              <span className="text-amber-800 dark:text-amber-300">Pending</span>{" "}
              <span className="ml-1 font-mono font-bold text-amber-900 tabular-nums dark:text-amber-200">
                {pendingCount}
              </span>
            </div>
            <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs dark:border-emerald-500/30 dark:bg-emerald-500/10">
              <span className="text-emerald-800 dark:text-emerald-300">Ready</span>{" "}
              <span className="ml-1 font-mono font-bold text-emerald-900 tabular-nums dark:text-emerald-200">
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
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300"
                  : "border-[#E7DED2] bg-[#F3EDE3] text-[#786F66] dark:border-white/10 dark:bg-white/5 dark:text-stone-400"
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
            <div className="inline-flex rounded-2xl border border-[#E7DED2] bg-[#FBF9F5] p-1 shadow-sm dark:border-white/10 dark:bg-[#191C20]">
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
                        : "text-[#524B44] hover:text-[#24211E] dark:text-stone-400 dark:hover:text-white"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {t.label}
                    {t.badge !== undefined && t.badge > 0 && (
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                          active
                            ? "bg-white/25 text-white"
                            : "bg-amber-400 text-amber-950"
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
            <div className="overflow-hidden rounded-3xl border border-[#E7DED2] bg-[#FBF9F5] shadow-sm dark:border-white/10 dark:bg-[#191C20]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-xs">
                  <thead className="border-b border-[#E7DED2] bg-[#F0E9DF] text-[10px] font-bold tracking-wider text-[#786F66] uppercase dark:border-white/10 dark:bg-[#15181C] dark:text-stone-400">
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
                  <tbody className="divide-y divide-[#E7DED2]/80 dark:divide-white/6">
                    {historyOrders.map((o) => (
                      <tr
                        key={o.id}
                        className="hover:bg-[#F3EDE3]/60 dark:hover:bg-white/[0.03]"
                      >
                        <td className="px-4 py-3.5 font-mono font-bold text-[#24211E] dark:text-white">
                          {o.orderNumber}
                        </td>
                        <td className="px-4 py-3.5 font-bold text-[#24211E] dark:text-stone-200">
                          {o.tableNumber}
                        </td>
                        <td className="max-w-[240px] truncate px-4 py-3.5 text-[#524B44] dark:text-stone-400">
                          {o.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}
                        </td>
                        <td className="px-4 py-3.5 text-[#524B44] dark:text-stone-300">
                          {o.waiterName}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[#786F66] tabular-nums dark:text-stone-400">
                          {hydrated ? formatElapsedMinutes(o.createdAt, now) : "..."}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={cn(
                              "rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                              o.status === "Paid"
                                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                                : o.status === "Pending"
                                ? "bg-amber-50 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                                : o.status === "Cancelled"
                                ? "bg-red-50 text-red-700 dark:bg-red-500/20 dark:text-red-300"
                                : "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300"
                            )}
                          >
                            {o.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono font-bold tabular-nums text-[#24211E] dark:text-white">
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
          <div className="sticky top-16 rounded-3xl border border-[#E7DED2] bg-[#FBF9F5] p-4 shadow-sm dark:border-white/10 dark:bg-[#191C20] dark:shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#24211E] uppercase dark:text-white">
                <BellRing
                  className={cn(
                    "h-4 w-4",
                    openCalls.length > 0
                      ? "animate-bounce text-red-500 dark:text-red-400"
                      : "text-[#786F66] dark:text-stone-500"
                  )}
                />
                Service Requests ({openCalls.length})
              </h3>
              <button
                type="button"
                onClick={() => playAlertSound("waiter-call")}
                className="rounded-lg bg-[#EAE2D6] px-2 py-1 text-[10px] font-semibold text-[#524B44] hover:bg-[#DFD5C5] dark:bg-white/8 dark:text-stone-300 dark:hover:bg-white/15"
              >
                Test chime
              </button>
            </div>

            {openCalls.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-[#D9CEC0] bg-[#F3EDE3]/60 px-4 py-8 text-center dark:border-white/12 dark:bg-[#111315]">
                <Check className="mx-auto h-6 w-6 text-emerald-600 dark:text-emerald-500" />
                <p className="mt-2 text-xs font-semibold text-[#24211E] dark:text-stone-300">
                  Floor all caught up
                </p>
                <p className="mt-0.5 text-[11px] text-[#786F66] dark:text-stone-500">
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
                          ? "border-red-300 bg-red-50 dark:border-red-500/45 dark:bg-red-500/10"
                          : "border-amber-300 bg-amber-50 dark:border-amber-500/35 dark:bg-amber-500/8"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/80 text-[#24211E] dark:bg-white/10 dark:text-white">
                            <Icon className="h-4 w-4" />
                          </span>
                          <div>
                            <p className="text-sm font-bold text-[#24211E] dark:text-white">
                              {call.tableNumber} • {call.type}
                            </p>
                            <p className="flex items-center gap-1 text-[10px] text-[#786F66] tabular-nums dark:text-stone-400">
                              <Clock className="h-3 w-3" />
                              {hydrated ? formatElapsedMinutes(call.createdAt, now) : "now"} •{" "}
                              {waiter?.name.split(" ")[0] ?? "Staff"}
                            </p>
                          </div>
                        </div>
                      </div>
                      {call.note && (
                        <p className="mt-2 rounded-lg bg-white/70 px-2.5 py-1.5 text-[11px] text-[#524B44] dark:bg-black/25 dark:text-stone-200">
                          “{call.note}”
                        </p>
                      )}
                      <div className="mt-3 flex gap-2">
                        {call.status === "Open" && (
                          <button
                            type="button"
                            onClick={() => acknowledgeCall(call.id)}
                            className="flex-1 rounded-xl bg-white/90 py-1.5 text-[11px] font-bold text-[#24211E] border border-[#E7DED2] hover:bg-white dark:border-transparent dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
                          >
                            On My Way
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => resolveCall(call.id)}
                          className="flex-1 rounded-xl bg-emerald-600 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-500 dark:bg-emerald-500 dark:text-emerald-950 dark:hover:bg-emerald-400"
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
            <div className="mt-5 border-t border-[#E7DED2] pt-4 dark:border-white/10">
              <p className="text-[10px] font-bold tracking-wider text-[#786F66] uppercase dark:text-stone-400">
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
                          <span className="font-medium text-[#24211E] dark:text-stone-200">
                            {s.name}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] text-[#786F66] dark:text-stone-400">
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
