"use client";

import {
  CheckCircle2,
  ChefHat,
  Clock,
  Send,
  UtensilsCrossed,
  XCircle,
} from "lucide-react";
import { useRestaurant } from "@/context/RestaurantContext";
import { formatCurrency, formatElapsedMinutes, formatTimeClock } from "@/lib/format";
import { cn } from "@/lib/utils";

export function OrderVerification() {
  const {
    state,
    now,
    hydrated,
    verifyAndSendOrder,
    cancelOrder,
    markOrderServed,
  } = useRestaurant();

  const pendingOrders = state.orders.filter((o) => o.status === "Pending");
  const readyOrders = state.orders.filter((o) => o.status === "Ready");
  const cookingOrders = state.orders.filter(
    (o) => o.status === "Cooking" || o.status === "Verified"
  );

  return (
    <div className="space-y-6">
      {/* Ready to Serve Banner (from KDS) */}
      {readyOrders.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-emerald-400 uppercase">
            <UtensilsCrossed className="h-4 w-4" />
            Ready at Pass — Deliver to Table ({readyOrders.length})
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {readyOrders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-serif text-xl font-semibold text-white">
                      {order.tableNumber}
                    </span>
                    <span className="font-mono text-xs text-emerald-300">
                      {order.orderNumber}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-emerald-100/80">
                    {order.items.map((i) => `${i.quantity}× ${i.name}`).join(" • ")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => markOrderServed(order.id)}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-emerald-950 transition hover:bg-emerald-400"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Mark Served
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pending Verification Queue */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-xs font-bold tracking-wider text-amber-400 uppercase">
            <Clock className="h-4 w-4" />
            Awaiting Staff Verification ({pendingOrders.length})
          </h3>
          <span className="text-[11px] text-stone-500">
            Verify items before routing to Tandoor, Curry &amp; Drinks
          </span>
        </div>

        {pendingOrders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-[#16191D] p-8 text-center">
            <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-500/80" />
            <p className="mt-2 text-sm font-semibold text-stone-200">
              All guest orders verified
            </p>
            <p className="mt-0.5 text-xs text-stone-500">
              New QR orders from guests will chime here instantly.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {pendingOrders.map((order) => (
              <div
                key={order.id}
                className="flex flex-col justify-between rounded-3xl border border-amber-400/40 bg-[#191C20] p-5 shadow-lg"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-lg bg-amber-400 px-2.5 py-0.5 font-serif text-lg font-bold text-amber-950">
                          {order.tableNumber}
                        </span>
                        <span className="font-mono text-xs font-bold text-stone-300">
                          {order.orderNumber}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-stone-400">
                        Waiter: {order.waiterName} • Waiting{" "}
                        <span className="font-semibold text-amber-300 tabular-nums">
                          {hydrated ? formatElapsedMinutes(order.createdAt, now) : "just now"}
                        </span>
                      </p>
                    </div>
                    <span className="font-mono text-base font-bold tabular-nums text-white">
                      {formatCurrency(order.total)}
                    </span>
                  </div>

                  {/* Line items with station pills */}
                  <div className="mt-4 space-y-2 rounded-2xl border border-white/8 bg-[#111315] p-3">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0 flex-1">
                          <span className="font-bold text-white">
                            {item.quantity}× {item.name}
                          </span>
                          <span className="ml-1.5 text-stone-500">
                            ({item.portion} • {item.addedBy})
                          </span>
                          {item.notes && (
                            <p className="text-[11px] italic text-amber-300/90">
                              “{item.notes}”
                            </p>
                          )}
                        </div>
                        <span
                          className={cn(
                            "shrink-0 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase",
                            item.station === "Tandoor"
                              ? "bg-orange-500/20 text-orange-300"
                              : item.station === "Curry"
                              ? "bg-amber-500/20 text-amber-300"
                              : "bg-sky-500/20 text-sky-300"
                          )}
                        >
                          {item.station}
                        </span>
                      </div>
                    ))}
                  </div>

                  {order.specialInstructions && (
                    <p className="mt-3 rounded-xl border border-sky-500/30 bg-sky-500/10 px-3 py-2 text-xs text-sky-200">
                      Note: {order.specialInstructions}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => cancelOrder(order.id)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-xs font-bold text-stone-300 transition hover:bg-red-500/20 hover:text-red-300"
                  >
                    <XCircle className="h-4 w-4" />
                    Decline
                  </button>
                  <button
                    type="button"
                    onClick={() => verifyAndSendOrder(order.id)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#C85A32] px-4 py-3 text-xs font-bold text-white shadow-md transition hover:bg-[#D96B3D]"
                  >
                    <Send className="h-4 w-4" />
                    Accept &amp; Send to Kitchen
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Currently In Kitchen */}
      <div className="space-y-3">
        <h3 className="flex items-center gap-2 text-xs font-bold tracking-wider text-stone-400 uppercase">
          <ChefHat className="h-4 w-4" />
          Actively Preparing in Kitchen ({cookingOrders.length})
        </h3>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {cookingOrders.map((order) => {
            const doneCount = order.items.filter((i) => i.status === "Ready").length;
            return (
              <div
                key={order.id}
                className="rounded-2xl border border-white/10 bg-[#191C20] p-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-serif text-lg font-semibold text-white">
                      {order.tableNumber}
                    </span>
                    <span className="font-mono text-[11px] text-stone-400">
                      {order.orderNumber}
                    </span>
                  </div>
                  <span className="font-mono text-xs text-stone-400 tabular-nums">
                    {hydrated ? formatElapsedMinutes(order.createdAt, now) : "..."}
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all"
                    style={{
                      width: `${Math.round((doneCount / Math.max(1, order.items.length)) * 100)}%`,
                    }}
                  />
                </div>
                <p className="mt-2 text-xs text-stone-400">
                  {doneCount}/{order.items.length} dishes ready • {order.waiterName}
                </p>
                <p className="mt-1 text-[11px] text-stone-500">
                  Sent {formatTimeClock(order.verifiedAt ?? order.createdAt)}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
