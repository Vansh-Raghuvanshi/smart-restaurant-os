"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Info, X, BellRing } from "lucide-react";
import { useRestaurant } from "@/context/RestaurantContext";
import { cn } from "@/lib/utils";

export function ToastStack() {
  const { toasts, dismissToast } = useRestaurant();

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-20 z-[80] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2 sm:bottom-5"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const Icon =
            toast.tone === "success"
              ? CheckCircle2
              : toast.tone === "urgent"
              ? BellRing
              : toast.tone === "warning"
              ? AlertTriangle
              : Info;

          const toneStyles =
            toast.tone === "success"
              ? "border-emerald-500/30 bg-[#14201B]/95 text-emerald-50"
              : toast.tone === "urgent"
              ? "border-red-500/45 bg-[#241315]/95 text-red-50"
              : toast.tone === "warning"
              ? "border-amber-500/35 bg-[#231C11]/95 text-amber-50"
              : "border-stone-500/30 bg-[#18191C]/95 text-stone-100";

          const iconColor =
            toast.tone === "success"
              ? "text-emerald-400"
              : toast.tone === "urgent"
              ? "text-red-400"
              : toast.tone === "warning"
              ? "text-amber-400"
              : "text-sky-400";

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 30, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className={cn(
                "pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-2xl backdrop-blur-md",
                toneStyles
              )}
            >
              <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", iconColor)} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold leading-snug">{toast.title}</p>
                {toast.description && (
                  <p className="mt-0.5 text-xs text-white/70">{toast.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="rounded-lg p-1 text-white/50 transition hover:bg-white/10 hover:text-white"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
