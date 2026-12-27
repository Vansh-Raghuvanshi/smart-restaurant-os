"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChefHat,
  Check,
  Clock,
  LayoutDashboard,
  Smartphone,
  Tablet,
} from "lucide-react";
import { cn } from "@/lib/utils";

type ViewId = "guest" | "staff" | "kds" | "manager";

const VIEWS: Array<{
  id: ViewId;
  label: string;
  windowTitle: string;
  icon: typeof Smartphone;
}> = [
  { id: "guest", label: "Guest", windowTitle: "Guest QR Menu · Table 08", icon: Smartphone },
  { id: "staff", label: "Staff", windowTitle: "Floor Command · Evening Shift", icon: Tablet },
  { id: "kds", label: "Kitchen", windowTitle: "Kitchen Display · Live Pass", icon: ChefHat },
  { id: "manager", label: "Manager", windowTitle: "Executive Overview · All Branches", icon: LayoutDashboard },
];

export function HeroMockup() {
  const [active, setActive] = useState<ViewId>("guest");
  const current = VIEWS.find((v) => v.id === active) ?? VIEWS[0];

  return (
    <div className="mx-auto w-full max-w-[600px]">
      {/* Single calm, architectural product frame — zero competing floating cards */}
      <div className="group overflow-hidden rounded-[24px] border border-stone-200/90 bg-white shadow-[0_24px_70px_-24px_rgba(28,25,23,0.14)] transition-all duration-500 hover:border-stone-300 hover:shadow-[0_32px_85px_-24px_rgba(28,25,23,0.2)]">
        {/* Quiet Window Chrome */}
        <div className="flex items-center justify-between border-b border-stone-200/80 bg-[#FAF9F6] px-4 py-3">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-stone-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-stone-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-stone-300" />
          </div>
          <span className="font-mono text-[11px] font-medium text-stone-500">
            {current.windowTitle}
          </span>
          <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500" title="Live sync active" />
        </div>

        {/* Calm Viewport Canvas */}
        <div className="min-h-[310px] p-6 sm:p-7">
          <AnimatePresence mode="wait">
            {active === "guest" && (
              <motion.div
                key="guest"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-5"
              >
                <div className="flex items-end justify-between border-b border-stone-200/80 pb-4">
                  <div>
                    <p className="text-xs font-medium text-stone-500">Table 08 · 3 diners</p>
                    <p className="mt-0.5 font-serif text-2xl font-medium text-stone-900">
                      Evening Menu
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C85A32]">
                    <Clock className="h-3.5 w-3.5" />
                    06:14 remaining
                  </span>
                </div>

                <div className="divide-y divide-stone-100">
                  {[
                    { name: "Charred Sourdough Flatbread", meta: "Full · Shared cart", price: "$16" },
                    { name: "Herb-Glazed Seasonal Main", meta: "Medium spice · Kitchen cooking", price: "$28" },
                    { name: "Citrus Botanical Spritz", meta: "Bar pass · Ready", price: "$12" },
                  ].map((item) => (
                    <div key={item.name} className="flex items-center justify-between py-3.5">
                      <div>
                        <p className="text-sm font-semibold text-stone-900">{item.name}</p>
                        <p className="text-xs text-stone-500">{item.meta}</p>
                      </div>
                      <span className="font-mono text-sm font-semibold text-stone-800">
                        {item.price}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs font-medium text-stone-500">
                    Ordered → <span className="font-semibold text-stone-900">Cooking</span> → Ready
                  </span>
                  <span className="rounded-full bg-[#C85A32] px-4 py-1.5 text-xs font-semibold text-white">
                    Split &amp; Pay · $56
                  </span>
                </div>
              </motion.div>
            )}

            {active === "staff" && (
              <motion.div
                key="staff"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="-m-6 -my-7 min-h-[310px] bg-[#14171B] p-6 text-stone-100 sm:p-7"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <p className="text-sm font-semibold text-white">Floor Overview</p>
                  <span className="text-xs font-medium text-emerald-400">9 / 12 active</span>
                </div>

                <div className="mt-5 grid grid-cols-4 gap-2.5">
                  {[
                    { id: "T1", label: "Open", tone: "border-emerald-500/30 text-emerald-300" },
                    { id: "T2", label: "Order", tone: "border-sky-500/40 text-sky-300" },
                    { id: "T3", label: "Dining", tone: "border-white/15 text-stone-300" },
                    { id: "T4", label: "Bill", tone: "border-amber-400/45 text-amber-300" },
                    { id: "T5", label: "Dining", tone: "border-white/15 text-stone-300" },
                    { id: "T6", label: "Call", tone: "border-red-400/50 text-red-300" },
                    { id: "T7", label: "Dining", tone: "border-white/15 text-stone-300" },
                    { id: "T8", label: "Open", tone: "border-emerald-500/30 text-emerald-300" },
                  ].map((t) => (
                    <div
                      key={t.id}
                      className={cn(
                        "rounded-xl border bg-white/[0.03] py-3 text-center transition hover:bg-white/[0.07]",
                        t.tone
                      )}
                    >
                      <p className="font-mono text-xs font-bold">{t.id}</p>
                      <p className="mt-0.5 text-[10px] opacity-80">{t.label}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
                  <span className="text-stone-300">
                    New order awaiting verification · <strong className="text-white">T2</strong>
                  </span>
                  <span className="rounded-full bg-[#C85A32] px-3.5 py-1.5 font-semibold text-white">
                    Send to Kitchen
                  </span>
                </div>
              </motion.div>
            )}

            {active === "kds" && (
              <motion.div
                key="kds"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="-m-6 -my-7 min-h-[310px] bg-[#0D0F12] p-6 text-white sm:p-7"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <p className="text-sm font-semibold">Auto-Routed Station Tickets</p>
                  <span className="font-mono text-[11px] text-stone-400">FIFO Queue</span>
                </div>

                <div className="mt-5 divide-y divide-white/10">
                  {[
                    { table: "T6", dish: "2× Woodfire Mains", station: "Grill", time: "11:20", badge: "bg-red-500 text-white" },
                    { table: "T4", dish: "1× Slow-Simmered Curry", station: "Hot Pass", time: "06:45", badge: "bg-amber-400 text-amber-950" },
                    { table: "T2", dish: "2× Botanical Spritz", station: "Bar", time: "01:58", badge: "bg-emerald-500 text-emerald-950" },
                  ].map((ticket) => (
                    <div key={ticket.table} className="flex items-center justify-between py-3.5">
                      <div className="flex items-center gap-3.5">
                        <span className="font-mono text-base font-bold text-white">{ticket.table}</span>
                        <div>
                          <p className="text-sm font-semibold text-stone-100">{ticket.dish}</p>
                          <p className="text-[11px] text-stone-400">{ticket.station} station</p>
                        </div>
                      </div>
                      <span className={cn("rounded-lg px-2.5 py-1 font-mono text-xs font-bold", ticket.badge)}>
                        {ticket.time}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-stone-400">
                  <span className="inline-flex items-center gap-1.5 text-emerald-400">
                    <Check className="h-3.5 w-3.5" /> Color-coded SLA timers
                  </span>
                  <span>Undo enabled</span>
                </div>
              </motion.div>
            )}

            {active === "manager" && (
              <motion.div
                key="manager"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-6"
              >
                <div className="grid grid-cols-3 gap-4 border-b border-stone-200/80 pb-5">
                  <div>
                    <p className="text-xs text-stone-500">Nightly Sales</p>
                    <p className="mt-1 font-serif text-2xl font-medium tabular-nums text-stone-900">
                      $8,420
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-stone-500">Occupancy</p>
                    <p className="mt-1 font-serif text-2xl font-medium tabular-nums text-stone-900">
                      84%
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-stone-500">Avg Turn</p>
                    <p className="mt-1 font-serif text-2xl font-medium tabular-nums text-stone-900">
                      44 min
                    </p>
                  </div>
                </div>

                {/* Calm architectural revenue bars */}
                <div>
                  <div className="mb-3 flex items-center justify-between text-xs text-stone-500">
                    <span>Hourly service velocity</span>
                    <span className="font-semibold text-emerald-700">+14.2% vs last week</span>
                  </div>
                  <div className="flex h-28 items-end gap-2">
                    {[32, 48, 62, 86, 96, 74, 58, 82].map((h, i) => (
                      <motion.div
                        key={i}
                        initial={{ scaleY: 0 }}
                        animate={{ scaleY: 1 }}
                        transition={{ delay: i * 0.04, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                        style={{ height: `${h}%`, transformOrigin: "bottom" }}
                        className={cn(
                          "flex-1 rounded-t-md transition-colors",
                          i === 4 ? "bg-[#C85A32]" : "bg-stone-200 hover:bg-stone-300"
                        )}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Subtle Minimal Switcher Below the Frame */}
      <div className="mt-4 flex items-center justify-center gap-1" role="tablist" aria-label="Product previews">
        {VIEWS.map((view) => {
          const Icon = view.icon;
          const isActive = active === view.id;
          return (
            <button
              key={view.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActive(view.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all",
                isActive
                  ? "bg-stone-200/80 text-stone-900 font-semibold"
                  : "text-stone-500 hover:text-stone-900"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {view.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
