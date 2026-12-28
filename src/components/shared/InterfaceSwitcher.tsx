"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  ChefHat,
  LayoutDashboard,
  Layers,
  QrCode,
  RotateCcw,
  Smartphone,
  Tablet,
} from "lucide-react";
import { useRestaurant } from "@/context/RestaurantContext";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/live-demo", label: "Demo", icon: QrCode, match: (p: string) => p.startsWith("/live-demo") },
  {
    href: "/guest/T4",
    label: "Guest Menu",
    icon: Smartphone,
    match: (p: string) => p.startsWith("/guest"),
  },
  {
    href: "/staff",
    label: "Team & Floor",
    icon: Tablet,
    match: (p: string) => p.startsWith("/staff"),
  },
  {
    href: "/kds",
    label: "Kitchen Screen",
    icon: ChefHat,
    match: (p: string) => p.startsWith("/kds"),
  },
  {
    href: "/manager",
    label: "Owner View",
    icon: LayoutDashboard,
    match: (p: string) => p.startsWith("/manager"),
  },
  {
    href: "/demo",
    label: "Side-by-Side",
    icon: Layers,
    match: (p: string) => p.startsWith("/demo"),
  },
];

/**
 * Global Demo Interface Switcher.
 * Always follows the centralized ThemeContext (via Tailwind dark: variant + CSS tokens)
 * so Light/Dark mode stays 100% consistent across every operational screen.
 */
export function InterfaceSwitcher({
  compact = false,
}: {
  /** @deprecated Theme is now controlled globally by ThemeContext. */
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

  return (
    <div className="sticky top-0 z-50 w-full border-b border-[#E7DED2] bg-[#F5F1E9]/92 text-[#24211E] backdrop-blur-xl dark:border-white/10 dark:bg-[#0D0F12]/92 dark:text-stone-200">
      <div
        className={cn(
          "mx-auto flex items-center justify-between gap-2 px-3 sm:px-5",
          compact ? "h-10" : "h-11",
          "max-w-[1600px]"
        )}
      >
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold tracking-[0.08em] text-[#24211E] uppercase transition hover:bg-[#EAE2D6] dark:text-stone-200 dark:hover:bg-white/10 dark:hover:text-white"
            title="Back to HEARTOS homepage"
          >
            <ArrowLeft className="h-3 w-3" />
            HEART<span className="text-[#C85A32]">OS</span>
          </Link>
          <span className="hidden items-center gap-1.5 rounded-full bg-amber-100/90 px-2 py-0.5 text-[10px] font-semibold text-amber-900 md:inline-flex dark:bg-amber-500/15 dark:text-amber-300">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            Demo Sandbox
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
                    ? "bg-[#C85A32] text-white shadow-sm"
                    : "text-[#524B44] hover:bg-[#EAE2D6] hover:text-[#24211E] dark:text-stone-400 dark:hover:bg-white/10 dark:hover:text-white"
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

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle compact />
          <button
            type="button"
            onClick={resetDemoState}
            title="Reset sample restaurant state"
            className="hidden shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium text-[#524B44] transition hover:bg-[#EAE2D6] hover:text-[#24211E] sm:inline-flex dark:text-stone-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <RotateCcw className="h-3 w-3" />
            <span className="hidden lg:inline">Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
}
