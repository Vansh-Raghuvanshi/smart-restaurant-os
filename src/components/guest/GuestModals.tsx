"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  Check,
  Copy,
  Droplets,
  HelpCircle,
  Receipt,
  Sparkles,
  UtensilsCrossed,
  Wifi,
  X,
} from "lucide-react";
import { LOYALTY_REWARDS } from "@/data/seed";
import { useRestaurant } from "@/context/RestaurantContext";
import type { WaiterCallType } from "@/types/restaurant";
import { cn } from "@/lib/utils";

export function CallWaiterModal({
  open,
  tableId,
  onClose,
}: {
  open: boolean;
  tableId: string;
  onClose: () => void;
}) {
  const { callWaiter, state } = useRestaurant();
  const [selected, setSelected] = useState<WaiterCallType>("Water");
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);

  const table = state.tables.find((t) => t.id === tableId);
  const waiter = state.staff.find((s) => s.id === table?.assignedWaiterId);

  const options: Array<{ type: WaiterCallType; label: string; desc: string; icon: typeof Droplets }> = [
    { type: "Water", label: "Water", desc: "Still or sparkling refill", icon: Droplets },
    { type: "Napkins", label: "Napkins", desc: "Extra cutlery & wet wipes", icon: UtensilsCrossed },
    { type: "Bill", label: "Bring Bill", desc: "Printed check or card machine", icon: Receipt },
    { type: "Help", label: "Need Help", desc: "Allergies, seating or questions", icon: HelpCircle },
  ];

  const handleSend = () => {
    callWaiter(tableId, selected, note);
    setSent(true);
    window.setTimeout(() => {
      setSent(false);
      setNote("");
      onClose();
    }, 950);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-stone-950/50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            className="relative w-full max-w-md rounded-t-[28px] bg-[#FAF9F6] p-6 shadow-2xl sm:rounded-[28px]"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-serif text-2xl font-semibold text-stone-900">
                  Call Your Server
                </h3>
                <p className="mt-0.5 text-xs text-stone-500">
                  {waiter ? `${waiter.name} is assigned to Table ${tableId}` : `Notifies floor staff for ${tableId}`}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-2 text-stone-500 hover:bg-stone-200/70"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {sent ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <Check className="h-7 w-7" />
                </div>
                <p className="mt-3 font-serif text-xl font-semibold text-stone-900">
                  Request sent!
                </p>
                <p className="mt-1 text-sm text-stone-500">
                  {waiter?.name ?? "Our staff"} has been alerted for {selected}.
                </p>
              </div>
            ) : (
              <>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  {options.map((opt) => {
                    const Icon = opt.icon;
                    const active = selected === opt.type;
                    return (
                      <button
                        key={opt.type}
                        type="button"
                        onClick={() => setSelected(opt.type)}
                        className={cn(
                          "rounded-2xl border p-3.5 text-left transition-all",
                          active
                            ? "border-[#C85A32] bg-[#C85A32]/8 shadow-sm ring-1 ring-[#C85A32]/30"
                            : "border-stone-200 bg-white hover:border-stone-300"
                        )}
                      >
                        <Icon
                          className={cn(
                            "h-5 w-5",
                            active ? "text-[#C85A32]" : "text-stone-500"
                          )}
                        />
                        <p className="mt-2 text-sm font-bold text-stone-900">{opt.label}</p>
                        <p className="text-[11px] text-stone-500">{opt.desc}</p>
                      </button>
                    );
                  })}
                </div>

                <label className="mt-4 block">
                  <span className="text-xs font-semibold text-stone-600">
                    Quick note (optional)
                  </span>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="e.g., Warm water, extra spoon, high chair..."
                    className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none placeholder:text-stone-400 focus:border-[#C85A32]"
                  />
                </label>

                <button
                  type="button"
                  onClick={handleSend}
                  className="mt-5 w-full rounded-2xl bg-[#C85A32] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#C85A32]/20 transition hover:bg-[#A94724]"
                >
                  Send {selected} Request
                </button>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function WifiModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { state, pushToast } = useRestaurant();
  const [copied, setCopied] = useState<"name" | "pass" | null>(null);

  const copyText = async (text: string, field: "name" | "pass") => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback ignored
    }
    setCopied(field);
    pushToast({
      title: field === "pass" ? "WiFi password copied" : "Network name copied",
      description: text,
      tone: "success",
    });
    window.setTimeout(() => setCopied(null), 1600);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-stone-950/50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ y: 36, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 36, opacity: 0 }}
            className="relative w-full max-w-sm rounded-t-[28px] bg-[#FAF9F6] p-6 shadow-2xl sm:rounded-[28px]"
          >
            <div className="flex items-start justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#C85A32]/12 text-[#C85A32]">
                <Wifi className="h-5 w-5" />
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-2 text-stone-500 hover:bg-stone-200/70"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <h3 className="mt-3 font-serif text-2xl font-semibold text-stone-900">
              Complimentary Guest WiFi
            </h3>
            <p className="mt-1 text-xs text-stone-500">
              High-speed fiber across Main Hall, Terrace &amp; Bar Lounge.
            </p>

            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between rounded-2xl border border-stone-200 bg-white p-3.5">
                <div>
                  <p className="text-[10px] font-bold tracking-wider text-stone-400 uppercase">
                    Network Name
                  </p>
                  <p className="font-mono text-sm font-semibold text-stone-900">
                    {state.restaurant.wifiName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void copyText(state.restaurant.wifiName, "name")}
                  className="inline-flex items-center gap-1 rounded-xl bg-stone-100 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-200"
                >
                  {copied === "name" ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied === "name" ? "Copied" : "Copy"}
                </button>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-stone-200 bg-white p-3.5">
                <div>
                  <p className="text-[10px] font-bold tracking-wider text-stone-400 uppercase">
                    Password
                  </p>
                  <p className="font-mono text-sm font-semibold text-stone-900">
                    {state.restaurant.wifiPassword}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void copyText(state.restaurant.wifiPassword, "pass")}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#C85A32] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#A94724]"
                >
                  {copied === "pass" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied === "pass" ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function LoyaltyModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { state, redeemLoyaltyReward } = useRestaurant();
  const { loyalty } = state;
  const nextMilestone = loyalty.lifetimePoints >= 1500 ? 2500 : loyalty.lifetimePoints >= 600 ? 1500 : 600;
  const progress = Math.min(100, Math.round((loyalty.lifetimePoints / nextMilestone) * 100));

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-stone-950/50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            className="relative max-h-[88vh] w-full max-w-md overflow-y-auto rounded-t-[28px] bg-[#FAF9F6] p-6 shadow-2xl sm:rounded-[28px]"
          >
            <div className="flex items-start justify-between">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-800">
                <Award className="h-3.5 w-3.5" />
                {loyalty.tier} Member
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-2 text-stone-500 hover:bg-stone-200/70"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 rounded-3xl bg-gradient-to-br from-[#2B1F1A] via-[#3D271E] to-[#C85A32] p-5 text-white shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-white/75">Ember Points Wallet</span>
                <Sparkles className="h-4 w-4 text-amber-300" />
              </div>
              <p className="mt-1 font-serif text-4xl font-semibold tabular-nums">
                {loyalty.points.toLocaleString("en-IN")}{" "}
                <span className="text-base font-normal text-white/80">pts</span>
              </p>
              <div className="mt-4">
                <div className="flex justify-between text-[11px] text-white/80">
                  <span>{loyalty.memberName}</span>
                  <span>
                    {loyalty.lifetimePoints}/{nextMilestone} lifetime
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full rounded-full bg-amber-300 transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </div>

            <h4 className="mt-5 text-xs font-bold tracking-wider text-stone-500 uppercase">
              Redeem Rewards
            </h4>
            <div className="mt-2.5 space-y-2.5">
              {LOYALTY_REWARDS.map((rew) => {
                const redeemed = loyalty.redeemedRewardIds.includes(rew.id);
                const canAfford = loyalty.points >= rew.cost;
                return (
                  <div
                    key={rew.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-3.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-stone-900">{rew.title}</p>
                      <p className="text-xs text-stone-500">{rew.description}</p>
                      <p className="mt-1 text-[11px] font-semibold text-[#C85A32]">
                        {rew.cost} pts
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={redeemed || !canAfford}
                      onClick={() => redeemLoyaltyReward(rew.id, rew.cost, rew.title)}
                      className={cn(
                        "shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition",
                        redeemed
                          ? "bg-emerald-50 text-emerald-700"
                          : canAfford
                          ? "bg-[#1C1917] text-white hover:bg-[#C85A32]"
                          : "cursor-not-allowed bg-stone-100 text-stone-400"
                      )}
                    >
                      {redeemed ? "Unlocked" : "Redeem"}
                    </button>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
