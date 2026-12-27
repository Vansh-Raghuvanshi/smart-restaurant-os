"use client";

import { cn } from "@/lib/utils";

interface HeartOsLogoProps {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function HeartOsLogo({
  variant = "dark",
  size = "md",
  className,
}: HeartOsLogoProps) {
  const box =
    size === "sm"
      ? "h-8 w-8 rounded-lg"
      : size === "lg"
      ? "h-11 w-11 rounded-2xl"
      : "h-9 w-9 rounded-xl";
  const text =
    size === "sm" ? "text-sm" : size === "lg" ? "text-xl" : "text-base";

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "relative flex shrink-0 items-center justify-center bg-[#1C1917] text-white shadow-sm",
          variant === "light" && "bg-[#C85A32]",
          box
        )}
      >
        {/* Geometric heart + node pulse icon representing connected restaurant OS */}
        <svg
          viewBox="0 0 24 24"
          className={size === "sm" ? "h-4 w-4" : "h-5 w-5"}
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 20.2C12 20.2 4.5 15.6 4.5 9.8C4.5 7.2 6.5 5.2 8.9 5.2C10.4 5.2 11.4 6 12 7C12.6 6 13.6 5.2 15.1 5.2C17.5 5.2 19.5 7.2 19.5 9.8C19.5 15.6 12 20.2 12 20.2Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="11.5" r="2" fill="#E06F44" className={variant === "light" ? "fill-white" : "fill-[#E06F44]"} />
        </svg>
      </span>
      <span
        className={cn(
          "font-sans font-extrabold tracking-[0.08em] uppercase",
          text,
          variant === "light" ? "text-white" : "text-[#1C1917]"
        )}
      >
        HEART<span className="text-[#C85A32]">OS</span>
      </span>
    </span>
  );
}
