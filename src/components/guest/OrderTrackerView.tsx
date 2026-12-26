"use client";

import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  Gamepad2,
  Receipt,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import { useRestaurant } from "@/context/RestaurantContext";
import { formatCurrency, formatDuration, formatElapsedMinutes } from "@/lib/format";
import { cn } from "@/lib/utils";

export function OrderTrackerView({
  tableId,
  onPlayTrivia,
  onOpenMenu,
  onOpenBill,
}: {
  tableId: string;
  onPlayTrivia: () => void;
  onOpenMenu: () => void;
  onOpenBill: () => void;
}) {
  const { state, now, hydrated } = useRestaurant();

  const tableOrders = state.orders.filter(
    (o) => o.tableId === tableId && o.status !== "Cancelled"
  );
  const liveOrders = tableOrders.filter((o) => o.status !== "Paid");

  if (liveOrders.length === 0) {
    return (
      <div className="rounded-[28px] border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FAF9F6] text-[#C85A32]">
          <UtensilsCrossed className="h-7 w-7" />
        </div>
        <h2 className="mt-4 font-serif text-2xl font-semibold text-stone-900">
          No active order yet
        </h2>
        <p className="mt-1.5 text-sm text-stone-500">
          Once you place an order, track Ordered → Cooking → Ready right here with a live kitchen countdown.
        </p>
        <button
          type="button"
          onClick={onOpenMenu}
          className="mt-6 rounded-full bg-[#C85A32] px-6 py-3 text-sm font-bold text-white"
        >
          Browse Menu
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-28">
      {liveOrders.map((order) => {
        const remainingMs = Math.max(0, order.estimatedReadyAt - now);
        const totalEstMs = Math.max(1, order.estimatedReadyAt - order.createdAt);
        const progressPct =
          order.status === "Ready" || order.status === "Served"
            ? 100
            : order.status === "Pending"
            ? 18
            : Math.min(92, Math.max(25, Math.round(((now - order.createdAt) / totalEstMs) * 100)));

        const steps = [
          {
            key: "Ordered",
            done: true,
            active: order.status === "Pending",
          },
          {
            key: "Cooking",
            done: ["Cooking", "Ready", "Served", "Paid"].includes(order.status),
            active: order.status === "Cooking" || order.status === "Verified",
          },
          {
            key: "Ready",
            done: ["Ready", "Served", "Paid"].includes(order.status),
            active: order.status === "Ready" || order.status === "Served",
          },
        ];

        const readyItems = order.items.filter((i) => i.status === "Ready").length;

        return (
          <div
            key={order.id}
            className="overflow-hidden rounded-[26px] border border-stone-200 bg-white shadow-sm"
          >
            {/* Header Countdown Banner */}
            <div className="bg-gradient-to-br from-[#1C1917] via-[#2B211C] to-[#7A351D] p-5 text-white">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold">
                    <Sparkles className="h-3 w-3 text-amber-300" />
                    {order.orderNumber} • Table {order.tableNumber}
                  </div>
                  <h2 className="mt-2 font-serif text-2xl font-semibold">
                    {order.status === "Pending"
                      ? "Awaiting staff confirmation"
                      : order.status === "Ready"
                      ? "Your order is ready!"
                      : order.status === "Served"
                      ? "Served — enjoy your meal"
                      : "Fresh on the flame"}
                  </h2>
                  <p className="mt-0.5 text-xs text-white/75">
                    Server: {order.waiterName} • Placed {hydrated ? formatElapsedMinutes(order.createdAt, now) : "just now"}
                  </p>
                </div>

                {/* Live Cooking Countdown Timer */}
                <div className="shrink-0 rounded-2xl border border-white/15 bg-black/30 px-3.5 py-2 text-center backdrop-blur-sm">
                  <div className="flex items-center justify-center gap-1 text-[10px] font-semibold tracking-wider text-amber-300 uppercase">
                    <Clock className="h-3 w-3" />
                    {order.status === "Ready" || order.status === "Served"
                      ? "Status"
                      : "Est. Ready"}
                  </div>
                  <p className="mt-0.5 font-mono text-xl font-bold tabular-nums">
                    {order.status === "Ready" || order.status === "Served"
                      ? "DONE"
                      : hydrated
                      ? formatDuration(remainingMs)
                      : "--:--"}
                  </p>
                </div>
              </div>

              {/* Ordered -> Cooking -> Ready Stepper */}
              <div className="mt-5">
                <div className="relative flex items-center justify-between">
                  <div className="absolute right-4 left-4 top-3.5 h-1 rounded-full bg-white/20">
                    <div
                      className="h-full rounded-full bg-amber-300 transition-all duration-700"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  {steps.map((step) => (
                    <div key={step.key} className="relative z-10 flex flex-col items-center gap-1.5">
                      <div
                        className={cn(
                          "flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold transition",
                          step.done
                            ? "border-amber-300 bg-amber-300 text-stone-950"
                            : "border-white/30 bg-[#1C1917] text-white/50"
                        )}
                      >
                        {step.done ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : step.key === "Cooking" ? (
                          <Flame className="h-4 w-4" />
                        ) : (
                          <ChefHat className="h-4 w-4" />
                        )}
                      </div>
                      <span
                        className={cn(
                          "text-xs font-semibold",
                          step.done ? "text-white" : "text-white/55"
                        )}
                      >
                        {step.key}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Station Progress & Dish List */}
            <div className="p-4">
              <div className="mb-3 flex items-center justify-between text-xs">
                <span className="font-bold text-stone-600">
                  Dish Status ({readyItems}/{order.items.length} ready)
                </span>
                <span className="font-semibold tabular-nums text-stone-900">
                  {formatCurrency(order.total)}
                </span>
              </div>

              <div className="space-y-2.5">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 rounded-2xl border border-stone-100 bg-[#FAF9F6] p-2.5"
                  >
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl">
                      <Image src={item.image} alt={item.name} fill className="object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-stone-900">
                        {item.quantity}× {item.name}
                      </p>
                      <p className="text-[11px] text-stone-500">
                        {item.station} • {item.portion} • Added by {item.addedBy}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold",
                        item.status === "Ready"
                          ? "bg-emerald-100 text-emerald-700"
                          : item.status === "Preparing"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-stone-200 text-stone-600"
                      )}
                    >
                      {item.status === "Ready"
                        ? "Ready"
                        : item.status === "Preparing"
                        ? "Cooking"
                        : "Queued"}
                    </span>
                  </div>
                ))}
              </div>

              {/* Helpful Cross-View Tip + Quick Actions */}
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onPlayTrivia}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-amber-50 px-3 py-2.5 text-xs font-bold text-amber-900 border border-amber-200 hover:bg-amber-100"
                >
                  <Gamepad2 className="h-3.5 w-3.5" />
                  Play Table Trivia
                </button>
                <button
                  type="button"
                  onClick={onOpenBill}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1C1917] px-3 py-2.5 text-xs font-bold text-white hover:bg-[#C85A32]"
                >
                  <Receipt className="h-3.5 w-3.5" />
                  View Bill &amp; Split
                </button>
              </div>
              {order.status === "Pending" && (
                <p className="mt-3 rounded-xl bg-sky-50 px-3 py-2 text-[11px] text-sky-800">
                  Tip: Open{" "}
                  <Link href="/staff" className="font-bold underline">
                    Staff Floor
                  </Link>{" "}
                  to verify &amp; send this order to the Kitchen Display live!
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
