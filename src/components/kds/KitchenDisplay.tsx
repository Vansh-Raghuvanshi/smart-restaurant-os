"use client";

import { useState } from "react";
import {
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  RotateCcw,
  Soup,
  Undo2,
  Volume2,
  VolumeX,
  Wine,
} from "lucide-react";
import { useRestaurant } from "@/context/RestaurantContext";
import { InterfaceSwitcher } from "@/components/shared/InterfaceSwitcher";
import {
  formatDuration,
  formatTimeClock,
  getSpiceLabel,
  getTimerTone,
} from "@/lib/format";
import type { Station } from "@/types/restaurant";
import { cn } from "@/lib/utils";

const STATIONS: Array<{
  id: Station;
  title: string;
  subtitle: string;
  icon: typeof Flame;
  accentText: string;
  accentDot: string;
}> = [
  {
    id: "Tandoor",
    title: "Tandoor Station",
    subtitle: "Kebabs, Tikka, Prawns & Naans",
    icon: Flame,
    accentText: "text-orange-400",
    accentDot: "bg-orange-500",
  },
  {
    id: "Curry",
    title: "Curry & Dum Pass",
    subtitle: "Makhanis, Dals & Handi Biryanis",
    icon: Soup,
    accentText: "text-amber-400",
    accentDot: "bg-amber-400",
  },
  {
    id: "Drinks",
    title: "Bar & Dessert Pass",
    subtitle: "Cocktails, Lassi & Plated Sweets",
    icon: Wine,
    accentText: "text-sky-400",
    accentDot: "bg-sky-400",
  },
];

export function KitchenDisplay() {
  const {
    state,
    now,
    hydrated,
    toggleOrderItemReady,
    markStationOrderReady,
    undoLastKdsAction,
    toggleSound,
  } = useRestaurant();
  const [showCompleted, setShowCompleted] = useState(false);

  // Orders that have reached the kitchen
  const kitchenOrders = state.orders
    .filter((o) =>
      ["Verified", "Cooking", "Ready", ...(showCompleted ? ["Served"] : [])].includes(
        o.status
      )
    )
    .sort((a, b) => a.createdAt - b.createdAt); // oldest first (FIFO priority)

  // All-day dish summary for line cooks
  const allDayCounts = kitchenOrders.reduce<Record<string, number>>((acc, ord) => {
    ord.items.forEach((item) => {
      if (item.status !== "Ready") {
        acc[item.name] = (acc[item.name] ?? 0) + item.quantity;
      }
    });
    return acc;
  }, {});
  const topAllDay = Object.entries(allDayCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  return (
    <div className="min-h-screen bg-[#090A0C] text-white">
      <InterfaceSwitcher theme="dark" />

      {/* High-Contrast KDS Top Header */}
      <header className="border-b border-white/10 bg-[#0D0F13]">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-stone-950">
              <ChefHat className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-white">
                KDS • Kitchen Command
              </h1>
              <p className="font-mono text-[11px] text-stone-400">
                {hydrated ? formatTimeClock(now) : "--:--"} • Auto-routed FIFO tickets
              </p>
            </div>
          </div>

          {/* Timer Legend */}
          <div className="hidden items-center gap-4 rounded-xl border border-white/10 bg-black/50 px-4 py-2 text-[11px] font-bold xl:flex">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              0–5 min
            </span>
            <span className="flex items-center gap-1.5 text-amber-400">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              5–10 min
            </span>
            <span className="flex items-center gap-1.5 text-red-400">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
              10+ min
            </span>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={state.undoStack.length === 0}
              onClick={undoLastKdsAction}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Undo2 className="h-4 w-4" />
              Undo
              {state.undoStack.length > 0 && (
                <span className="rounded bg-white/15 px-1.5 font-mono text-[10px]">
                  {state.undoStack.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowCompleted((s) => !s)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition",
                showCompleted
                  ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                  : "border-white/15 bg-white/5 text-stone-300 hover:bg-white/10"
              )}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {showCompleted ? "Showing Served" : "Show Served"}
            </button>

            <button
              type="button"
              onClick={toggleSound}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold",
                state.soundEnabled
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                  : "border-white/15 bg-white/5 text-stone-400"
              )}
              aria-label="Toggle kitchen audio"
            >
              {state.soundEnabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* All-Day Production Summary Bar */}
        {topAllDay.length > 0 && (
          <div className="border-t border-white/8 bg-[#090A0C] px-4 py-2 sm:px-6">
            <div className="no-scrollbar mx-auto flex max-w-[1600px] items-center gap-2 overflow-x-auto">
              <span className="shrink-0 text-[10px] font-extrabold tracking-widest text-amber-400 uppercase">
                All-Day Active:
              </span>
              {topAllDay.map(([name, qty]) => (
                <span
                  key={name}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/12 bg-white/5 px-2.5 py-1 text-xs font-semibold text-stone-200"
                >
                  <span className="rounded bg-white/15 px-1.5 font-mono font-bold text-amber-300">
                    {qty}×
                  </span>
                  {name}
                </span>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* 3-Column Station Kanban Board */}
      <main className="mx-auto grid max-w-[1600px] gap-4 px-4 py-5 sm:px-6 lg:grid-cols-3">
        {STATIONS.map((station) => {
          const Icon = station.icon;
          // Tickets that have at least 1 dish routed to this station
          const stationTickets = kitchenOrders
            .map((order) => ({
              order,
              items: order.items.filter((i) => i.station === station.id),
            }))
            .filter(({ items }) => items.length > 0)
            .filter(({ items }) => showCompleted || items.some((i) => i.status !== "Ready"));

          const pendingDishCount = stationTickets.reduce(
            (sum, t) => sum + t.items.filter((i) => i.status !== "Ready").length,
            0
          );

          return (
            <section
              key={station.id}
              className="flex flex-col rounded-3xl border border-white/10 bg-[#111318] p-3.5 sm:p-4"
            >
              {/* Column Header */}
              <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-xl bg-white/8",
                      station.accentText
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-base font-extrabold tracking-tight text-white">
                      {station.title}
                    </h2>
                    <p className="text-[11px] text-stone-400">{station.subtitle}</p>
                  </div>
                </div>
                <span className="rounded-xl border border-white/15 bg-black/50 px-3 py-1 font-mono text-sm font-extrabold tabular-nums text-white">
                  {pendingDishCount}
                </span>
              </div>

              {/* Ticket Cards */}
              {stationTickets.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#0B0C10] px-4 py-14 text-center">
                  <CheckCircle2 className="h-8 w-8 text-emerald-500/70" />
                  <p className="mt-2 text-sm font-bold text-stone-300">
                    Station clear
                  </p>
                  <p className="mt-0.5 text-xs text-stone-500">
                    No active tickets waiting on {station.id}.
                  </p>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {stationTickets.map(({ order, items }) => {
                    const startRef = order.verifiedAt ?? order.createdAt;
                    const elapsedMs = Math.max(0, now - startRef);
                    const elapsedMins = elapsedMs / 60000;
                    const tone = getTimerTone(elapsedMins);
                    const allStationReady = items.every((i) => i.status === "Ready");

                    return (
                      <div
                        key={`${station.id}-${order.id}`}
                        className={cn(
                          "overflow-hidden rounded-2xl border-2 bg-[#161920] shadow-xl transition-all",
                          allStationReady
                            ? "border-emerald-500/40 opacity-75"
                            : tone.border
                        )}
                      >
                        {/* Ticket Header Strip */}
                        <div
                          className={cn(
                            "flex items-center justify-between px-4 py-3",
                            allStationReady ? "bg-emerald-500/15" : tone.bg
                          )}
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="text-2xl font-black tracking-tight text-white">
                              {order.tableNumber}
                            </span>
                            <div>
                              <p className="font-mono text-xs font-bold text-stone-300">
                                {order.orderNumber}
                              </p>
                              <p className="text-[10px] font-semibold text-stone-400">
                                {order.waiterName}
                              </p>
                            </div>
                          </div>

                          <div
                            className={cn(
                              "flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-mono text-base font-black tabular-nums",
                              allStationReady
                                ? "bg-emerald-500 text-emerald-950"
                                : tone.badge
                            )}
                          >
                            <Clock className="h-4 w-4" />
                            {allStationReady
                              ? "READY"
                              : hydrated
                              ? formatDuration(elapsedMs)
                              : "--:--"}
                          </div>
                        </div>

                        {/* Station Dish Items */}
                        <div className="divide-y divide-white/8 px-3 py-2">
                          {items.map((item) => {
                            const isReady = item.status === "Ready";
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => toggleOrderItemReady(order.id, item.id)}
                                className={cn(
                                  "flex w-full items-start justify-between gap-3 rounded-xl px-2 py-3 text-left transition hover:bg-white/[0.04]",
                                  isReady && "opacity-55"
                                )}
                              >
                                <div className="flex items-start gap-3">
                                  <span
                                    className={cn(
                                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono text-lg font-black",
                                      isReady
                                        ? "bg-emerald-500/20 text-emerald-400"
                                        : "bg-white/10 text-white"
                                    )}
                                  >
                                    {item.quantity}×
                                  </span>
                                  <div>
                                    <p
                                      className={cn(
                                        "text-base font-extrabold leading-snug",
                                        isReady
                                          ? "text-emerald-300 line-through"
                                          : "text-white"
                                      )}
                                    >
                                      {item.name}
                                    </p>
                                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                                      <span className="rounded bg-white/10 px-1.5 py-0.5 text-stone-200">
                                        {item.portion}
                                      </span>
                                      <span
                                        className={cn(
                                          "rounded px-1.5 py-0.5",
                                          item.spicePreference >= 2
                                            ? "bg-red-500/25 text-red-300"
                                            : "bg-white/8 text-stone-400"
                                        )}
                                      >
                                        {getSpiceLabel(item.spicePreference)}
                                      </span>
                                    </div>
                                    {item.addons.length > 0 && (
                                      <p className="mt-1 text-xs font-semibold text-amber-300">
                                        + {item.addons.map((a) => a.label).join(", ")}
                                      </p>
                                    )}
                                    {item.notes && (
                                      <p className="mt-1 rounded bg-amber-500/15 px-2 py-0.5 text-xs font-bold text-amber-200">
                                        NOTE: {item.notes}
                                      </p>
                                    )}
                                  </div>
                                </div>

                                <span
                                  className={cn(
                                    "mt-1 shrink-0 rounded-xl border px-2.5 py-1.5 text-[11px] font-black uppercase",
                                    isReady
                                      ? "border-emerald-400 bg-emerald-500 text-emerald-950"
                                      : "border-white/25 bg-white/5 text-white hover:border-emerald-400"
                                  )}
                                >
                                  {isReady ? "Done ✓" : "Mark Ready"}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Bump Whole Station Ticket */}
                        {!allStationReady && items.length > 1 && (
                          <div className="border-t border-white/8 bg-black/25 p-2.5">
                            <button
                              type="button"
                              onClick={() => markStationOrderReady(order.id, station.id)}
                              className="w-full rounded-xl bg-white/10 py-2.5 text-xs font-extrabold tracking-wider text-white uppercase transition hover:bg-emerald-500 hover:text-emerald-950"
                            >
                              Bump All {station.id} Items Ready ({items.length})
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </main>
    </div>
  );
}
