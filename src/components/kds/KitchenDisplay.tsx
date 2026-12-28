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
}> = [
  {
    id: "Tandoor",
    title: "Tandoor Station",
    subtitle: "Kebabs, Tikka, Prawns & Naans",
    icon: Flame,
    accentText: "text-[#C85A32] dark:text-orange-400",
  },
  {
    id: "Curry",
    title: "Curry & Dum Pass",
    subtitle: "Makhanis, Dals & Handi Biryanis",
    icon: Soup,
    accentText: "text-amber-700 dark:text-amber-400",
  },
  {
    id: "Drinks",
    title: "Bar & Dessert Pass",
    subtitle: "Cocktails, Lassi & Plated Sweets",
    icon: Wine,
    accentText: "text-sky-700 dark:text-sky-400",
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

  const kitchenOrders = state.orders
    .filter((o) =>
      ["Verified", "Cooking", "Ready", ...(showCompleted ? ["Served"] : [])].includes(
        o.status
      )
    )
    .sort((a, b) => a.createdAt - b.createdAt);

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
    <div className="min-h-screen bg-[#F5F1E9] text-[#24211E] dark:bg-[#090A0C] dark:text-white">
      <InterfaceSwitcher />

      {/* Kitchen Command Header */}
      <header className="border-b border-[#E7DED2] bg-[#FBF9F5] dark:border-white/10 dark:bg-[#0D0F13]">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C85A32] text-white dark:bg-amber-400 dark:text-stone-950">
              <ChefHat className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-[#24211E] dark:text-white">
                Kitchen Screen
              </h1>
              <p className="font-mono text-[11px] text-[#786F66] dark:text-stone-400">
                {hydrated ? formatTimeClock(now) : "--:--"} • Auto-routed FIFO tickets
              </p>
            </div>
          </div>

          {/* Timer Legend */}
          <div className="hidden items-center gap-4 rounded-xl border border-[#E7DED2] bg-[#F3EDE3] px-4 py-2 text-[11px] font-bold xl:flex dark:border-white/10 dark:bg-black/50">
            <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
              0–5 min
            </span>
            <span className="flex items-center gap-1.5 text-amber-800 dark:text-amber-400">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500 dark:bg-amber-400" />
              5–10 min
            </span>
            <span className="flex items-center gap-1.5 text-red-700 dark:text-red-400">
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D9CEC0] bg-[#F3EDE3] px-3.5 py-2 text-xs font-bold text-[#24211E] transition hover:bg-[#EAE2D6] disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:bg-white/8 dark:text-white dark:hover:bg-white/15"
            >
              <Undo2 className="h-4 w-4" />
              Undo
              {state.undoStack.length > 0 && (
                <span className="rounded bg-[#DFD5C5] px-1.5 font-mono text-[10px] dark:bg-white/15">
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
                  ? "border-emerald-400 bg-emerald-50 text-emerald-800 dark:border-emerald-400/50 dark:bg-emerald-500/20 dark:text-emerald-200"
                  : "border-[#D9CEC0] bg-[#FBF9F5] text-[#524B44] hover:bg-[#F3EDE3] dark:border-white/15 dark:bg-white/5 dark:text-stone-300 dark:hover:bg-white/10"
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
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300"
                  : "border-[#D9CEC0] bg-[#F3EDE3] text-[#786F66] dark:border-white/15 dark:bg-white/5 dark:text-stone-400"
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
          <div className="border-t border-[#E7DED2] bg-[#F0E9DF] px-4 py-2 sm:px-6 dark:border-white/8 dark:bg-[#090A0C]">
            <div className="no-scrollbar mx-auto flex max-w-[1600px] items-center gap-2 overflow-x-auto">
              <span className="shrink-0 text-[10px] font-extrabold tracking-widest text-[#C85A32] uppercase dark:text-amber-400">
                All-Day Active:
              </span>
              {topAllDay.map(([name, qty]) => (
                <span
                  key={name}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#E7DED2] bg-[#FBF9F5] px-2.5 py-1 text-xs font-semibold text-[#24211E] dark:border-white/12 dark:bg-white/5 dark:text-stone-200"
                >
                  <span className="rounded bg-[#EAE2D6] px-1.5 font-mono font-bold text-[#A94724] dark:bg-white/15 dark:text-amber-300">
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
              className="flex flex-col rounded-3xl border border-[#E7DED2] bg-[#EFE8DD] p-3.5 sm:p-4 dark:border-white/10 dark:bg-[#111318]"
            >
              {/* Column Header */}
              <div className="mb-4 flex items-center justify-between border-b border-[#DFD5C5] pb-3 dark:border-white/10">
                <div className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-xl bg-[#FBF9F5] shadow-sm dark:bg-white/8",
                      station.accentText
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-base font-extrabold tracking-tight text-[#24211E] dark:text-white">
                      {station.title}
                    </h2>
                    <p className="text-[11px] text-[#786F66] dark:text-stone-400">
                      {station.subtitle}
                    </p>
                  </div>
                </div>
                <span className="rounded-xl border border-[#DFD5C5] bg-[#FBF9F5] px-3 py-1 font-mono text-sm font-extrabold tabular-nums text-[#24211E] dark:border-white/15 dark:bg-black/50 dark:text-white">
                  {pendingDishCount}
                </span>
              </div>

              {/* Ticket Cards */}
              {stationTickets.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[#D9CEC0] bg-[#F7F3EC] px-4 py-14 text-center dark:border-white/10 dark:bg-[#0B0C10]">
                  <CheckCircle2 className="h-8 w-8 text-emerald-600 dark:text-emerald-500/70" />
                  <p className="mt-2 text-sm font-bold text-[#24211E] dark:text-stone-300">
                    Station clear
                  </p>
                  <p className="mt-0.5 text-xs text-[#786F66] dark:text-stone-500">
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
                          "overflow-hidden rounded-2xl border-2 bg-[#FBF9F5] shadow-md transition-all dark:bg-[#161920] dark:shadow-xl",
                          allStationReady
                            ? "border-emerald-300 opacity-80 dark:border-emerald-500/40 dark:opacity-75"
                            : tone.border
                        )}
                      >
                        {/* Ticket Header Strip */}
                        <div
                          className={cn(
                            "flex items-center justify-between px-4 py-3",
                            allStationReady
                              ? "bg-emerald-50 dark:bg-emerald-500/15"
                              : tone.bg
                          )}
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="text-2xl font-black tracking-tight text-[#24211E] dark:text-white">
                              {order.tableNumber}
                            </span>
                            <div>
                              <p className="font-mono text-xs font-bold text-[#524B44] dark:text-stone-300">
                                {order.orderNumber}
                              </p>
                              <p className="text-[10px] font-semibold text-[#786F66] dark:text-stone-400">
                                {order.waiterName}
                              </p>
                            </div>
                          </div>

                          <div
                            className={cn(
                              "flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-mono text-base font-black tabular-nums",
                              allStationReady
                                ? "bg-emerald-600 text-white dark:bg-emerald-500 dark:text-emerald-950"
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
                        <div className="divide-y divide-[#E7DED2] px-3 py-2 dark:divide-white/8">
                          {items.map((item) => {
                            const isReady = item.status === "Ready";
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => toggleOrderItemReady(order.id, item.id)}
                                className={cn(
                                  "flex w-full items-start justify-between gap-3 rounded-xl px-2 py-3 text-left transition hover:bg-[#F3EDE3] dark:hover:bg-white/[0.04]",
                                  isReady && "opacity-60"
                                )}
                              >
                                <div className="flex items-start gap-3">
                                  <span
                                    className={cn(
                                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono text-lg font-black",
                                      isReady
                                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400"
                                        : "bg-[#EAE2D6] text-[#24211E] dark:bg-white/10 dark:text-white"
                                    )}
                                  >
                                    {item.quantity}×
                                  </span>
                                  <div>
                                    <p
                                      className={cn(
                                        "text-base font-extrabold leading-snug",
                                        isReady
                                          ? "text-emerald-700 line-through dark:text-emerald-300"
                                          : "text-[#24211E] dark:text-white"
                                      )}
                                    >
                                      {item.name}
                                    </p>
                                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                                      <span className="rounded bg-[#EAE2D6] px-1.5 py-0.5 text-[#524B44] dark:bg-white/10 dark:text-stone-200">
                                        {item.portion}
                                      </span>
                                      <span
                                        className={cn(
                                          "rounded px-1.5 py-0.5",
                                          item.spicePreference >= 2
                                            ? "bg-red-100 text-red-700 dark:bg-red-500/25 dark:text-red-300"
                                            : "bg-[#F0E9DF] text-[#786F66] dark:bg-white/8 dark:text-stone-400"
                                        )}
                                      >
                                        {getSpiceLabel(item.spicePreference)}
                                      </span>
                                    </div>
                                    {item.addons.length > 0 && (
                                      <p className="mt-1 text-xs font-semibold text-amber-800 dark:text-amber-300">
                                        + {item.addons.map((a) => a.label).join(", ")}
                                      </p>
                                    )}
                                    {item.notes && (
                                      <p className="mt-1 rounded bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900 dark:bg-amber-500/15 dark:text-amber-200">
                                        NOTE: {item.notes}
                                      </p>
                                    )}
                                  </div>
                                </div>

                                <span
                                  className={cn(
                                    "mt-1 shrink-0 rounded-xl border px-2.5 py-1.5 text-[11px] font-black uppercase",
                                    isReady
                                      ? "border-emerald-500 bg-emerald-600 text-white dark:border-emerald-400 dark:bg-emerald-500 dark:text-emerald-950"
                                      : "border-[#D9CEC0] bg-[#F3EDE3] text-[#24211E] hover:border-emerald-500 dark:border-white/25 dark:bg-white/5 dark:text-white dark:hover:border-emerald-400"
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
                          <div className="border-t border-[#E7DED2] bg-[#F3EDE3] p-2.5 dark:border-white/8 dark:bg-black/25">
                            <button
                              type="button"
                              onClick={() => markStationOrderReady(order.id, station.id)}
                              className="w-full rounded-xl bg-[#24211E] py-2.5 text-xs font-extrabold tracking-wider text-white uppercase transition hover:bg-emerald-600 dark:bg-white/10 dark:hover:bg-emerald-500 dark:hover:text-emerald-950"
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
