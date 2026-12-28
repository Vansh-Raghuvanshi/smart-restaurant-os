import type { SpiceLevel, TableStatus } from "@/types/restaurant";

export function formatCurrency(amount: number): string {
  const rounded = Math.round(amount);
  return `₹${rounded.toLocaleString("en-IN")}`;
}

export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function formatElapsedMinutes(createdAt: number, now: number): string {
  const diffSec = Math.max(0, Math.floor((now - createdAt) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  return `${hours}h ${mins % 60}m ago`;
}

export function formatTimeClock(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function getSpiceLabel(level: SpiceLevel): string {
  switch (level) {
    case 0:
      return "Mild";
    case 1:
      return "Warm";
    case 2:
      return "Medium";
    case 3:
      return "Fiery";
  }
}

export function getTimerTone(elapsedMins: number): {
  label: string;
  bg: string;
  border: string;
  text: string;
  badge: string;
} {
  if (elapsedMins < 5) {
    return {
      label: "On Track",
      bg: "bg-emerald-50 dark:bg-emerald-500/12",
      border: "border-emerald-300 dark:border-emerald-500/50",
      text: "text-emerald-700 dark:text-emerald-400",
      badge: "bg-emerald-600 text-white dark:bg-emerald-500 dark:text-emerald-950",
    };
  }
  if (elapsedMins < 10) {
    return {
      label: "Aging",
      bg: "bg-amber-50 dark:bg-amber-500/12",
      border: "border-amber-300 dark:border-amber-500/60",
      text: "text-amber-800 dark:text-amber-400",
      badge: "bg-amber-500 text-white dark:bg-amber-400 dark:text-amber-950",
    };
  }
  return {
    label: "Urgent",
    bg: "bg-red-50 dark:bg-red-500/14",
    border: "border-red-300 dark:border-red-500/70",
    text: "text-red-700 dark:text-red-400",
    badge: "bg-red-600 text-white dark:bg-red-500 dark:text-white",
  };
}

export function getTableStatusMeta(status: TableStatus): {
  label: string;
  dot: string;
  chipDark: string;
  borderDark: string;
  bgDark: string;
  chipLight: string;
  chipAdaptive: string;
  borderAdaptive: string;
  bgAdaptive: string;
} {
  switch (status) {
    case "Available":
      return {
        label: "Available",
        dot: "bg-emerald-500 dark:bg-emerald-400",
        chipDark: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
        borderDark: "border-emerald-500/35 hover:border-emerald-400/70",
        bgDark: "bg-[#161B1A]",
        chipLight: "bg-emerald-50 text-emerald-700 border-emerald-200",
        chipAdaptive:
          "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
        borderAdaptive:
          "border-emerald-200 hover:border-emerald-400 dark:border-emerald-500/35 dark:hover:border-emerald-400/70",
        bgAdaptive: "bg-[#FBF9F5] dark:bg-[#161B1A]",
      };
    case "Ordering":
      return {
        label: "Ordering",
        dot: "bg-sky-500 dark:bg-sky-400",
        chipDark: "bg-sky-500/15 text-sky-300 border-sky-500/30",
        borderDark: "border-sky-500/45 hover:border-sky-400/80",
        bgDark: "bg-[#141A21]",
        chipLight: "bg-sky-50 text-sky-700 border-sky-200",
        chipAdaptive:
          "bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30",
        borderAdaptive:
          "border-sky-200 hover:border-sky-400 dark:border-sky-500/45 dark:hover:border-sky-400/80",
        bgAdaptive: "bg-[#FBF9F5] dark:bg-[#141A21]",
      };
    case "Eating":
      return {
        label: "Eating",
        dot: "bg-orange-500 dark:bg-orange-400",
        chipDark: "bg-orange-500/15 text-orange-300 border-orange-500/30",
        borderDark: "border-orange-500/40 hover:border-orange-400/80",
        bgDark: "bg-[#1E1915]",
        chipLight: "bg-orange-50 text-orange-700 border-orange-200",
        chipAdaptive:
          "bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/30",
        borderAdaptive:
          "border-orange-200 hover:border-orange-400 dark:border-orange-500/40 dark:hover:border-orange-400/80",
        bgAdaptive: "bg-[#FBF9F5] dark:bg-[#1E1915]",
      };
    case "Bill Requested":
      return {
        label: "Bill Requested",
        dot: "bg-amber-500 dark:bg-amber-400",
        chipDark: "bg-amber-500/20 text-amber-200 border-amber-400/45",
        borderDark: "border-amber-400/70 hover:border-amber-300",
        bgDark: "bg-[#221D12]",
        chipLight: "bg-amber-50 text-amber-700 border-amber-200",
        chipAdaptive:
          "bg-amber-50 text-amber-900 border-amber-300 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-400/45",
        borderAdaptive:
          "border-amber-300 hover:border-amber-500 dark:border-amber-400/70 dark:hover:border-amber-300",
        bgAdaptive: "bg-[#FBF7EE] dark:bg-[#221D12]",
      };
    case "Help Needed":
      return {
        label: "Help Needed",
        dot: "bg-red-500",
        chipDark: "bg-red-500/20 text-red-200 border-red-500/55",
        borderDark: "border-red-500/80 hover:border-red-400",
        bgDark: "bg-[#241517]",
        chipLight: "bg-red-50 text-red-700 border-red-200",
        chipAdaptive:
          "bg-red-50 text-red-800 border-red-200 dark:bg-red-500/20 dark:text-red-200 dark:border-red-500/55",
        borderAdaptive:
          "border-red-300 hover:border-red-500 dark:border-red-500/80 dark:hover:border-red-400",
        bgAdaptive: "bg-[#FDF4F3] dark:bg-[#241517]",
      };
  }
}

export function getLoyaltyTier(points: number): "Bronze" | "Gold" | "Ember Reserve" {
  if (points >= 1500) return "Ember Reserve";
  if (points >= 600) return "Gold";
  return "Bronze";
}
