"use client";

import { cn } from "@/lib/utils";

interface RestaurantLogoProps {
  variant?: "light" | "dark" | "adaptive";
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  className?: string;
}

export function RestaurantLogo({
  variant = "adaptive",
  size = "md",
  showTagline = false,
  className,
}: RestaurantLogoProps) {
  const iconBox =
    size === "sm" ? "h-8 w-8 rounded-lg" : size === "lg" ? "h-12 w-12 rounded-2xl" : "h-9 w-9 rounded-xl";
  const textSize =
    size === "sm" ? "text-sm" : size === "lg" ? "text-2xl" : "text-base";

  return (
    <div className={cn("inline-flex items-center gap-2.5", className)}>
      <div
        className={cn(
          "relative flex shrink-0 items-center justify-center bg-gradient-to-br from-[#D96B3D] to-[#A94220] text-white shadow-sm",
          iconBox
        )}
      >
        <svg
          viewBox="0 0 24 24"
          className={size === "sm" ? "h-4 w-4" : size === "lg" ? "h-6 w-6" : "h-5 w-5"}
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 2.5C12 2.5 16.5 7 16.5 12C16.5 15.04 14.49 17.5 12 17.5C9.51 17.5 7.5 15.04 7.5 12C7.5 9.8 8.7 7.9 9.7 6.7C9.7 6.7 9.9 9.1 11.4 9.5C11.4 7.2 12 2.5 12 2.5Z"
            fill="currentColor"
          />
          <path
            d="M5.5 20.5H18.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.88"
          />
        </svg>
      </div>
      <div className="leading-tight">
        <div
          className={cn(
            "font-serif font-semibold tracking-tight",
            textSize,
            variant === "light"
              ? "text-white"
              : variant === "dark"
              ? "text-[#24211E] dark:text-[#F3F1ED]"
              : "text-[#24211E] dark:text-[#F3F1ED]"
          )}
        >
          Kesar <span className="text-[#C85A32]">&amp;</span> Ember
        </div>
        {showTagline && (
          <div
            className={cn(
              "text-[11px] font-medium tracking-wide uppercase",
              variant === "light"
                ? "text-stone-400"
                : "text-stone-500 dark:text-stone-400"
            )}
          >
            Modern Indian Kitchen &amp; Bar
          </div>
        )}
      </div>
    </div>
  );
}
