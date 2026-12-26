"use client";

import Link from "next/link";
import {
  CheckCircle2,
  ChefHat,
  Clock,
  ExternalLink,
  Send,
  Smartphone,
  Tablet,
} from "lucide-react";
import { useRestaurant } from "@/context/RestaurantContext";
import { InterfaceSwitcher } from "@/components/shared/InterfaceSwitcher";
import { GuestApp } from "@/components/guest/GuestApp";
import { formatCurrency, formatDuration, getTimerTone } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function LiveSyncDemoPage() {
  const {
    state,
    now,
    hydrated,
    verifyAndSendOrder,
    toggleOrderItemReady,
    resolveCall,
  } = useRestaurant();

  const pendingOrders = state.orders.filter((o) => o.status === "Pending");
  const cookingOrders = state.orders.filter(
    (o) => o.status === "Cooking" || o.status === "Verified"
  );
  const openCalls = state.waiterCalls.filter((c) => c.status !== "Resolved");
  const nightlyRevenue =
    state.nightlyBaselineRevenue +
    state.payments.reduce((s, p) => s + p.total, 0);

  return (
    <div className="min-h-screen bg-[#0D0F12] text-white">
      <InterfaceSwitcher theme="dark" />

      <div className="mx-auto max-w-[1600px] px-4 py-5 sm:px-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold tracking-[0.14em] text-[#E27D4E] uppercase">
              Interactive Live Sync Sandbox
            </p>
            <h1 className="font-serif text-2xl font-semibold text-white sm:text-3xl">
              Watch Guest → Staff → Kitchen → Revenue update in real time
            </h1>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#15181C] px-4 py-2 text-xs">
            <span className="text-stone-400">Tonight Revenue:</span>
            <span className="font-mono text-base font-bold text-emerald-400 tabular-nums">
              {hydrated ? formatCurrency(nightlyRevenue) : "₹1,20,451"}
            </span>
          </div>
        </div>

        <div className="grid gap-5 xl:grid-cols-12">
          {/* Left: Embedded Mobile Guest Phone Frame */}
          <div className="xl:col-span-5">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-bold text-stone-300">
                <Smartphone className="h-4 w-4 text-[#E27D4E]" />
                Guest QR Web App (Table T4)
              </span>
              <Link
                href="/guest/T4"
                className="inline-flex items-center gap-1 text-stone-400 hover:text-white"
              >
                Full screen <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
            <div className="h-[740px] overflow-hidden rounded-[32px] border-[6px] border-stone-800 bg-[#FAF9F6] shadow-2xl">
              <GuestApp tableId="T4" embedded />
            </div>
          </div>

          {/* Right: Live Staff + KDS Side-by-Side Monitors */}
          <div className="flex flex-col gap-5 xl:col-span-7">
            {/* Staff Mini Command */}
            <div className="rounded-3xl border border-white/10 bg-[#15181C] p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-bold text-white">
                  <Tablet className="h-4 w-4 text-sky-400" />
                  Staff Verification &amp; Calls
                </span>
                <Link
                  href="/staff"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-sky-400 hover:underline"
                >
                  Open full Staff Tablet <ExternalLink className="h-3 w-3" />
                </Link>
              </div>

              {openCalls.length > 0 && (
                <div className="mb-3 flex flex-wrap gap-2">
                  {openCalls.map((call) => (
                    <div
                      key={call.id}
                      className="flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-xs"
                    >
                      <span className="font-bold text-red-200">
                        {call.tableNumber}: {call.type}
                      </span>
                      <button
                        type="button"
                        onClick={() => resolveCall(call.id)}
                        className="rounded-lg bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-emerald-950"
                      >
                        Resolve
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {pendingOrders.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/10 bg-[#111315] p-5 text-center text-xs text-stone-400">
                  Place an order on the left phone frame—it chimes here instantly!
                </div>
              ) : (
                <div className="grid gap-3 md:grid-cols-2">
                  {pendingOrders.map((o) => (
                    <div
                      key={o.id}
                      className="rounded-2xl border border-amber-400/40 bg-[#111315] p-3.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-serif text-lg font-semibold text-white">
                          {o.tableNumber} • {o.orderNumber}
                        </span>
                        <span className="font-mono text-xs font-bold text-amber-300">
                          {formatCurrency(o.total)}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-stone-400">
                        {o.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}
                      </p>
                      <button
                        type="button"
                        onClick={() => verifyAndSendOrder(o.id)}
                        className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#C85A32] py-2 text-xs font-bold text-white hover:bg-[#D96B3D]"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Accept &amp; Send to Kitchen
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Live KDS Mini Monitor */}
            <div className="flex-1 rounded-3xl border border-white/10 bg-[#090A0C] p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-bold text-white">
                  <ChefHat className="h-4 w-4 text-amber-400" />
                  Kitchen Display Tickets (Click any dish to mark Ready)
                </span>
                <Link
                  href="/kds"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400 hover:underline"
                >
                  Open full KDS <ExternalLink className="h-3 w-3" />
                </Link>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {cookingOrders.map((order) => {
                  const elapsedMs = Math.max(0, now - (order.verifiedAt ?? order.createdAt));
                  const tone = getTimerTone(elapsedMs / 60000);
                  return (
                    <div
                      key={order.id}
                      className={cn("rounded-2xl border-2 bg-[#131519] p-3.5", tone.border)}
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <span className="font-serif text-lg font-bold text-white">
                          {order.tableNumber} • {order.orderNumber}
                        </span>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-lg px-2 py-0.5 font-mono text-xs font-bold",
                            tone.badge
                          )}
                        >
                          <Clock className="h-3 w-3" />
                          {hydrated ? formatDuration(elapsedMs) : "--:--"}
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {order.items.map((item) => {
                          const ready = item.status === "Ready";
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => toggleOrderItemReady(order.id, item.id)}
                              className={cn(
                                "flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition",
                                ready
                                  ? "bg-emerald-500/15 text-emerald-300 line-through"
                                  : "bg-white/6 text-white hover:bg-white/12"
                              )}
                            >
                              <span>
                                <strong>{item.quantity}×</strong> {item.name}{" "}
                                <span className="text-[10px] opacity-60">({item.station})</span>
                              </span>
                              {ready ? (
                                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                              ) : (
                                <span className="rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-bold">
                                  Ready
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
