"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  Bell,
  ChefHat,
  CheckCircle2,
  Clock,
  CreditCard,
  Flame,
  QrCode,
  Radio,
  Smartphone,
  Tablet,
} from "lucide-react";
import { cn } from "@/lib/utils";

type FocusId = "guest" | "staff" | "kds" | "manager";

export function HeroMockup() {
  const [focused, setFocused] = useState<FocusId>("guest");

  return (
    <div className="relative mx-auto w-full max-w-[600px]">
      {/* Subtle architectural grid backdrop */}
      <div
        className="pointer-events-none absolute -inset-4 rounded-[36px] opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(28,25,23,0.08) 1px, transparent 0)",
          backgroundSize: "20px 20px",
        }}
      />

      {/* Top Real-Time Sync Status Pill */}
      <div className="relative mb-3 flex items-center justify-between px-1">
        <div className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-3 py-1 text-[11px] font-semibold text-stone-700 shadow-sm">
          <Radio className="h-3.5 w-3.5 animate-pulse text-emerald-600" />
          Live Platform Sync
        </div>
        <div className="flex items-center gap-1 rounded-full border border-stone-200 bg-white/90 p-1 shadow-sm">
          {(
            [
              { id: "guest", label: "Guest" },
              { id: "staff", label: "Staff" },
              { id: "kds", label: "KDS" },
              { id: "manager", label: "Manager" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFocused(item.id)}
              className={cn(
                "rounded-full px-2.5 py-0.5 text-[10px] font-bold transition",
                focused === item.id
                  ? "bg-[#1C1917] text-white"
                  : "text-stone-500 hover:text-stone-900"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2x2 Connected Interface Mosaic */}
      <div className="relative grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {/* 1. Guest Mobile App Preview */}
        <motion.div
          layout
          onClick={() => setFocused("guest")}
          className={cn(
            "cursor-pointer rounded-[24px] border bg-white p-4 shadow-lg shadow-stone-900/6 transition-all",
            focused === "guest"
              ? "border-[#C85A32] ring-2 ring-[#C85A32]/20"
              : "border-stone-200/90 hover:border-stone-300"
          )}
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#C85A32]">
              <Smartphone className="h-3.5 w-3.5" />
              Guest QR App
            </span>
            <span className="rounded-full bg-stone-100 px-2 py-0.5 font-mono text-[10px] font-bold text-stone-700">
              Table 08
            </span>
          </div>

          <div className="mt-3 rounded-2xl bg-[#FAF9F6] p-3 border border-stone-100">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                <QrCode className="h-3 w-3" /> QR Session Active
              </span>
              <span className="text-[10px] font-semibold text-stone-500">3 diners</span>
            </div>
            <div className="mt-2.5 space-y-2">
              <div className="flex items-center justify-between rounded-xl bg-white px-2.5 py-2 border border-stone-100">
                <div className="flex items-center gap-2">
                  <span className="h-6 w-6 rounded-lg bg-[#C85A32]/15 flex items-center justify-center">
                    <Flame className="h-3.5 w-3.5 text-[#C85A32]" />
                  </span>
                  <div className="leading-tight">
                    <p className="text-[11px] font-bold text-stone-900">Charred Flatbread</p>
                    <p className="text-[9px] text-stone-400">Full · Medium spice</p>
                  </div>
                </div>
                <span className="font-mono text-[11px] font-bold text-stone-800">$16</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-white px-2.5 py-2 border border-stone-100">
                <div className="flex items-center gap-2">
                  <span className="h-6 w-6 rounded-lg bg-amber-100 flex items-center justify-center">
                    <CreditCard className="h-3.5 w-3.5 text-amber-700" />
                  </span>
                  <div className="leading-tight">
                    <p className="text-[11px] font-bold text-stone-900">Split 3 ways · Tip 10%</p>
                    <p className="text-[9px] text-emerald-600 font-semibold">Instant digital receipt</p>
                  </div>
                </div>
                <span className="font-mono text-[11px] font-bold text-emerald-700">Paid</span>
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between text-[10px]">
            <span className="font-semibold text-stone-500">Order Status</span>
            <span className="inline-flex items-center gap-1 font-bold text-[#C85A32]">
              <Clock className="h-3 w-3" /> Cooking • 06:14
            </span>
          </div>
        </motion.div>

        {/* 2. Staff Floor Tablet Preview */}
        <motion.div
          layout
          onClick={() => setFocused("staff")}
          className={cn(
            "cursor-pointer rounded-[24px] border bg-[#111315] p-4 text-white shadow-xl transition-all",
            focused === "staff"
              ? "border-[#C85A32] ring-2 ring-[#C85A32]/30"
              : "border-white/10 hover:border-white/25"
          )}
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-sky-400">
              <Tablet className="h-3.5 w-3.5" />
              Staff Floor Map
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-red-500/20 px-2 py-0.5 text-[10px] font-bold text-red-300">
              <Bell className="h-2.5 w-2.5" /> 1 Call
            </span>
          </div>

          {/* Mini Floor Tiles */}
          <div className="mt-3 grid grid-cols-3 gap-1.5">
            {[
              { id: "T1", tone: "bg-emerald-500/15 border-emerald-500/40 text-emerald-300" },
              { id: "T2", tone: "bg-sky-500/15 border-sky-500/45 text-sky-300" },
              { id: "T3", tone: "bg-orange-500/15 border-orange-500/40 text-orange-300" },
              { id: "T4", tone: "bg-amber-500/20 border-amber-400/50 text-amber-200" },
              { id: "T5", tone: "bg-emerald-500/15 border-emerald-500/40 text-emerald-300" },
              { id: "T6", tone: "bg-red-500/20 border-red-500/55 text-red-200" },
            ].map((t) => (
              <div
                key={t.id}
                className={cn(
                  "flex flex-col items-center justify-center rounded-xl border py-2.5 font-mono text-[11px] font-bold",
                  t.tone
                )}
              >
                {t.id}
              </div>
            ))}
          </div>

          <div className="mt-3 flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-2.5 py-2 text-[10px]">
            <span className="font-semibold text-stone-300">Pending Order • T2</span>
            <span className="rounded-md bg-[#C85A32] px-2 py-0.5 font-bold text-white">
              Verify →
            </span>
          </div>
        </motion.div>

        {/* 3. Kitchen Display System Preview */}
        <motion.div
          layout
          onClick={() => setFocused("kds")}
          className={cn(
            "cursor-pointer rounded-[24px] border bg-[#090A0C] p-4 text-white shadow-xl transition-all",
            focused === "kds"
              ? "border-amber-400 ring-2 ring-amber-400/25"
              : "border-white/10 hover:border-white/25"
          )}
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-400">
              <ChefHat className="h-3.5 w-3.5" />
              Kitchen KDS
            </span>
            <span className="text-[10px] font-semibold text-stone-400">3 Stations</span>
          </div>

          <div className="mt-3 space-y-2">
            {[
              { table: "T6", item: "2× Woodfire Mains", time: "11:20", badge: "bg-red-500 text-white" },
              { table: "T4", item: "1× Signature Curry", time: "06:45", badge: "bg-amber-400 text-amber-950" },
              { table: "T2", item: "2× Craft Mocktails", time: "01:58", badge: "bg-emerald-500 text-emerald-950" },
            ].map((ticket) => (
              <div
                key={ticket.table}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-[#131519] px-2.5 py-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono text-xs font-black text-white">{ticket.table}</span>
                  <span className="truncate text-[10px] font-semibold text-stone-300">
                    {ticket.item}
                  </span>
                </div>
                <span className={cn("shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[9px] font-black", ticket.badge)}>
                  {ticket.time}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-3 flex items-center justify-between text-[10px] text-stone-400">
            <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
              <CheckCircle2 className="h-3 w-3" /> Auto-routed FIFO
            </span>
            <span>Undo Ready</span>
          </div>
        </motion.div>

        {/* 4. Manager Executive Analytics Preview */}
        <motion.div
          layout
          onClick={() => setFocused("manager")}
          className={cn(
            "cursor-pointer rounded-[24px] border bg-white p-4 shadow-lg shadow-stone-900/6 transition-all",
            focused === "manager"
              ? "border-emerald-500 ring-2 ring-emerald-500/20"
              : "border-stone-200/90 hover:border-stone-300"
          )}
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
              <BarChart3 className="h-3.5 w-3.5" />
              Manager Suite
            </span>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
              +14.2%
            </span>
          </div>

          <div className="mt-2.5 flex items-baseline justify-between">
            <div>
              <p className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider">
                Tonight Revenue
              </p>
              <p className="font-serif text-2xl font-semibold tabular-nums text-stone-900">
                $8,420
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-semibold text-stone-400">Occupancy</p>
              <p className="font-mono text-sm font-bold text-stone-900">84%</p>
            </div>
          </div>

          {/* Minimalist CSS Bar Sparkline */}
          <div className="mt-3 flex h-14 items-end gap-1.5">
            {[38, 52, 68, 92, 78, 64, 86, 98].map((h, idx) => (
              <div
                key={idx}
                className={cn(
                  "flex-1 rounded-t-md transition-all",
                  idx === 7 ? "bg-[#C85A32]" : "bg-stone-200"
                )}
                style={{ height: `${h}%` }}
              />
            ))}
          </div>

          <div className="mt-2 flex items-center justify-between text-[10px] text-stone-500">
            <span>Avg turn: 44 min</span>
            <span className="font-semibold text-stone-800">4.9★ guest rating</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
