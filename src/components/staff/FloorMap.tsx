"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Clock,
  ExternalLink,
  Users,
  UserCheck,
  X,
} from "lucide-react";
import { useRestaurant } from "@/context/RestaurantContext";
import {
  formatCurrency,
  formatElapsedMinutes,
  getTableStatusMeta,
} from "@/lib/format";
import type { FloorZone, TableStatus } from "@/types/restaurant";
import { cn } from "@/lib/utils";

const ALL_STATUSES: TableStatus[] = [
  "Available",
  "Ordering",
  "Eating",
  "Bill Requested",
  "Help Needed",
];

const ZONES: Array<"All" | FloorZone> = [
  "All",
  "Window",
  "Main Hall",
  "Terrace",
  "Bar Lounge",
];

export function FloorMap({ compact = false }: { compact?: boolean }) {
  const {
    state,
    now,
    hydrated,
    updateTableStatus,
    assignWaiterToTable,
  } = useRestaurant();
  const [zoneFilter, setZoneFilter] = useState<"All" | FloorZone>("All");
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);

  const visibleTables = state.tables.filter(
    (t) => zoneFilter === "All" || t.zone === zoneFilter
  );

  const selectedTable = state.tables.find((t) => t.id === selectedTableId);
  const selectedOrders = selectedTable
    ? state.orders.filter(
        (o) =>
          o.tableId === selectedTable.id &&
          o.status !== "Paid" &&
          o.status !== "Cancelled"
      )
    : [];
  const waiters = state.staff.filter(
    (s) => s.role === "Waiter" || s.role === "Senior Captain"
  );

  return (
    <div className="space-y-4">
      {/* Zone Filter + Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {ZONES.map((z) => (
            <button
              key={z}
              type="button"
              onClick={() => setZoneFilter(z)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-semibold transition",
                zoneFilter === z
                  ? "bg-[#C85A32] text-white"
                  : "bg-[#EAE2D6] text-[#524B44] hover:bg-[#E1D7C8] hover:text-[#24211E] dark:bg-white/6 dark:text-stone-400 dark:hover:bg-white/12 dark:hover:text-white"
              )}
            >
              {z}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#786F66] dark:text-stone-400">
          {ALL_STATUSES.map((st) => {
            const meta = getTableStatusMeta(st);
            return (
              <span key={st} className="inline-flex items-center gap-1.5">
                <span className={cn("h-2 w-2 rounded-full", meta.dot)} />
                {st}
              </span>
            );
          })}
        </div>
      </div>

      {/* Interactive Architectural Floor Grid */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div
          className={cn(
            "relative overflow-hidden rounded-3xl border border-[#E7DED2] bg-[#F0E9DF] p-4 sm:p-5 dark:border-white/10 dark:bg-[#0D0F12]",
            selectedTable && !compact ? "lg:col-span-8" : "lg:col-span-12"
          )}
        >
          {/* Subtle floor plan blueprint grid */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.45] dark:opacity-[0.06]"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(154,126,98,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(154,126,98,0.16) 1px, transparent 1px)",
              backgroundSize: "36px 36px",
            }}
          />

          <div
            className={cn(
              "relative grid gap-3 sm:gap-4",
              compact
                ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4"
                : "grid-cols-2 sm:grid-cols-3 xl:grid-cols-4"
            )}
          >
            {visibleTables.map((table) => {
              const meta = getTableStatusMeta(table.status);
              const waiter = state.staff.find((s) => s.id === table.assignedWaiterId);
              const tableCalls = state.waiterCalls.filter(
                (c) => c.tableId === table.id && c.status !== "Resolved"
              );
              const tableBill = state.orders
                .filter(
                  (o) =>
                    o.tableId === table.id &&
                    o.status !== "Paid" &&
                    o.status !== "Cancelled"
                )
                .reduce((s, o) => s + o.total, 0);
              const isSelected = selectedTableId === table.id;

              return (
                <button
                  key={table.id}
                  type="button"
                  onClick={() => setSelectedTableId(table.id)}
                  className={cn(
                    "group relative flex flex-col justify-between rounded-2xl border p-3.5 text-left shadow-sm transition-all",
                    meta.bgAdaptive,
                    meta.borderAdaptive,
                    table.status === "Help Needed" && "animate-pulse-ring",
                    table.status === "Bill Requested" && "animate-pulse-amber",
                    isSelected &&
                      "ring-2 ring-[#C85A32] ring-offset-2 ring-offset-[#F0E9DF] dark:ring-offset-[#0D0F12]"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-serif text-xl font-semibold text-[#24211E] dark:text-white">
                        {table.number}
                      </span>
                      <p className="text-[11px] font-medium text-[#786F66] dark:text-stone-400">
                        {table.zone}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold",
                          meta.chipAdaptive
                        )}
                      >
                        <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} />
                        {meta.label}
                      </span>
                      {tableCalls.length > 0 && (
                        <span className="rounded-full bg-red-500 px-1.5 py-0.5 text-[9px] font-bold text-white uppercase">
                          {tableCalls[0].type}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Seat Dots Visualizer */}
                  <div className="my-3 flex items-center gap-1">
                    {Array.from({ length: table.capacity }).map((_, i) => (
                      <span
                        key={i}
                        className={cn(
                          "h-2.5 flex-1 rounded-full transition",
                          i < table.currentGuests
                            ? "bg-[#C85A32]"
                            : "bg-[#E2D9CC] dark:bg-white/10"
                        )}
                      />
                    ))}
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-[#E7DED2] pt-2.5 text-[11px] dark:border-white/8">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span
                        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white"
                        style={{ backgroundColor: waiter?.color ?? "#64748B" }}
                      >
                        {waiter?.initials ?? "ST"}
                      </span>
                      <span className="truncate text-[#524B44] dark:text-stone-300">
                        {waiter?.name.split(" ")[0] ?? "Staff"}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono font-bold tabular-nums text-[#24211E] dark:text-stone-200">
                      {tableBill > 0
                        ? formatCurrency(tableBill)
                        : `${table.capacity} seats`}
                    </span>
                  </div>

                  {hydrated && table.seatedAt && (
                    <div className="mt-1.5 flex items-center gap-1 text-[10px] text-[#786F66] tabular-nums dark:text-stone-500">
                      <Clock className="h-3 w-3" />
                      Seated {formatElapsedMinutes(table.seatedAt, now)}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Table Inspector Panel */}
        {selectedTable && !compact && (
          <div className="flex flex-col rounded-3xl border border-[#E7DED2] bg-[#FBF9F5] p-5 text-[#24211E] shadow-sm lg:col-span-4 dark:border-white/10 dark:bg-[#191C20] dark:text-white">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] font-bold tracking-wider text-[#786F66] uppercase dark:text-stone-400">
                  {selectedTable.zone} • {selectedTable.capacity} Seats
                </p>
                <h3 className="font-serif text-2xl font-semibold">
                  {selectedTable.name} ({selectedTable.number})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTableId(null)}
                className="rounded-xl p-2 text-[#786F66] hover:bg-[#EAE2D6] hover:text-[#24211E] dark:text-stone-400 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex items-center justify-between rounded-2xl border border-[#E7DED2] bg-[#F3EDE3] px-3.5 py-2.5 text-xs dark:border-white/8 dark:bg-[#111315]">
              <span className="flex items-center gap-1.5 text-[#786F66] dark:text-stone-400">
                <Users className="h-3.5 w-3.5" />
                Active diners
              </span>
              <span className="font-semibold text-[#24211E] dark:text-white">
                {selectedTable.currentGuests > 0
                  ? `${selectedTable.currentGuests} (${selectedTable.diners.join(", ")})`
                  : "Empty"}
              </span>
            </div>

            {/* Table Status Switcher */}
            <div className="mt-4">
              <p className="text-[11px] font-bold tracking-wider text-[#786F66] uppercase dark:text-stone-400">
                Update Live Status
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {ALL_STATUSES.map((st) => {
                  const meta = getTableStatusMeta(st);
                  const active = selectedTable.status === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => updateTableStatus(selectedTable.id, st)}
                      className={cn(
                        "flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition",
                        active
                          ? meta.chipAdaptive
                          : "border-[#E7DED2] bg-[#F3EDE3]/70 text-[#524B44] hover:border-[#C85A32]/40 hover:text-[#24211E] dark:border-white/10 dark:bg-[#111315] dark:text-stone-400 dark:hover:border-white/25 dark:hover:text-white"
                      )}
                    >
                      <span className={cn("h-2 w-2 rounded-full", meta.dot)} />
                      {st}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Assigned Waiter */}
            <div className="mt-4">
              <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#786F66] uppercase dark:text-stone-400">
                <UserCheck className="h-3.5 w-3.5" />
                Assigned Waiter
              </p>
              <div className="mt-2 space-y-1.5">
                {waiters.map((w) => {
                  const active = selectedTable.assignedWaiterId === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => assignWaiterToTable(selectedTable.id, w.id)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition",
                        active
                          ? "border-[#C85A32]/60 bg-[#C85A32]/12 text-[#24211E] dark:bg-[#C85A32]/15 dark:text-white"
                          : "border-[#E7DED2] bg-[#F3EDE3]/60 text-[#524B44] hover:text-[#24211E] dark:border-white/8 dark:bg-[#111315] dark:text-stone-400 dark:hover:text-white"
                      )}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white"
                          style={{ backgroundColor: w.color }}
                        >
                          {w.initials}
                        </span>
                        <span className="font-semibold">{w.name}</span>
                      </span>
                      <span className="text-[10px] opacity-75">{w.role}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Orders at Table */}
            <div className="mt-4 flex-1 border-t border-[#E7DED2] pt-4 dark:border-white/10">
              <p className="text-[11px] font-bold tracking-wider text-[#786F66] uppercase dark:text-stone-400">
                Open Check ({selectedOrders.length})
              </p>
              {selectedOrders.length === 0 ? (
                <p className="mt-2 text-xs text-[#786F66] dark:text-stone-500">
                  No open orders on this table.
                </p>
              ) : (
                <div className="mt-2 space-y-2">
                  {selectedOrders.map((o) => (
                    <div
                      key={o.id}
                      className="rounded-xl border border-[#E7DED2] bg-[#F3EDE3] p-3 text-xs dark:border-white/8 dark:bg-[#111315]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-[#24211E] dark:text-white">
                          {o.orderNumber}
                        </span>
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900 dark:bg-white/10 dark:text-amber-300">
                          {o.status}
                        </span>
                      </div>
                      <p className="mt-1 text-[#524B44] dark:text-stone-400">
                        {o.items.length} dishes •{" "}
                        <span className="font-semibold text-[#24211E] tabular-nums dark:text-stone-200">
                          {formatCurrency(o.total)}
                        </span>
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Link
              href={`/guest/${selectedTable.id}`}
              className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#24211E] py-2.5 text-xs font-bold text-white transition hover:bg-[#C85A32] dark:bg-white/10 dark:hover:bg-[#C85A32]"
            >
              Open Guest Menu ({selectedTable.number})
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
