"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChefHat,
  LayoutDashboard,
  Layers,
  QrCode,
  RotateCcw,
  Smartphone,
  Tablet,
} from "lucide-react";
import { useRestaurant } from "@/context/RestaurantContext";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "QR Hub", icon: QrCode, match: (p: string) => p === "/" },
  {
    href: "/guest/T4",
    label: "Guest App",
    icon: Smartphone,
    match: (p: string) => p.startsWith("/guest"),
  },
  {
    href: "/staff",
    label: "Staff Floor",
    icon: Tablet,
    match: (p: string) => p.startsWith("/staff"),
  },
  {
    href: "/kds",
    label: "Kitchen KDS",
    icon: ChefHat,
    match: (p: string) => p.startsWith("/kds"),
  },
  {
    href: "/manager",
    label: "Manager",
    icon: LayoutDashboard,
    match: (p: string) => p.startsWith("/manager"),
  },
  {
    href: "/demo",
    label: "Live Sync",
    icon: Layers,
    match: (p: string) => p.startsWith("/demo"),
  },
];

export function InterfaceSwitcher({
  theme = "dark",
  compact = false,
}: {
  theme?: "light" | "dark";
  compact?: boolean;
}) {
  const pathname = usePathname() || "/";
  const { state, resetDemoState } = useRestaurant();

  const pendingOrders = state.orders.filter((o) => o.status === "Pending").length;
  const openCalls = state.waiterCalls.filter((c) => c.status !== "Resolved").length;
  const activeKitchen = state.orders.filter(
    (o) =>
      (o.status === "Cooking" || o.status === "Verified") &&
      o.items.some((i) => i.status !== "Ready")
  ).length;

  const isDark = theme === "dark";

  return (
    <div
      className={cn(
        "sticky top-0 z-50 w-full border-b backdrop-blur-xl transition-colors",
        isDark
          ? "border-white/8 bg-[#0C0E10]/90 text-stone-200"
          : "border-stone-200/80 bg-[#FAF9F6]/90 text-stone-800"
      )}
    >
      <div
        className={cn(
          "mx-auto flex items-center justify-between gap-2 px-3 sm:px-5",
          compact ? "h-10" : "h-11",
          "max-w-[1600px]"
        )}
      >
        <div className="flex shrink-0 items-center gap-2">
          <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
          <span
            className={cn(
              "text-[11px] font-bold tracking-[0.14em] uppercase",
              isDark ? "text-stone-300" : "text-stone-600"
            )}
          >
            HearthOS
          </span>
          <span
            className={cn(
              "hidden rounded-full px-2 py-0.5 text-[10px] font-semibold md:inline-flex",
              isDark
                ? "bg-white/6 text-stone-400"
                : "bg-stone-200/70 text-stone-600"
            )}
          >
            Live Sync
          </span>
        </div>

        <nav className="no-scrollbar flex items-center gap-1 overflow-x-auto py-1">
          {NAV_ITEMS.map((item) => {
            const active = item.match(pathname);
            const Icon = item.icon;
            const badge =
              item.href === "/staff"
                ? pendingOrders + openCalls
                : item.href === "/kds"
                ? activeKitchen
                : 0;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all sm:px-3",
                  active
                    ? isDark
                      ? "bg-[#C85A32] text-white shadow-sm"
                      : "bg-[#1C1917] text-white shadow-sm"
                    : isDark
                    ? "text-stone-400 hover:bg-white/8 hover:text-white"
                    : "text-stone-600 hover:bg-stone-200/70 hover:text-stone-900"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
                {badge > 0 && (
                  <span
                    className={cn(
                      "inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold tabular-nums",
                      active
                        ? "bg-white/25 text-white"
                        : item.href === "/staff" && openCalls > 0
                        ? "bg-red-500 text-white"
                        : "bg-amber-400 text-amber-950"
                    )}
                  >
                    {badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={resetDemoState}
          title="Reset demo state"
          className={cn(
            "hidden shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition sm:inline-flex",
            isDark
              ? "text-stone-400 hover:bg-white/8 hover:text-white"
              : "text-stone-500 hover:bg-stone-200/70 hover:text-stone-900"
          )}
        >
          <RotateCcw className="h-3 w-3" />
          <span className="hidden lg:inline">Reset</span>
        </button>
      </div>
    </div>
  );
}
