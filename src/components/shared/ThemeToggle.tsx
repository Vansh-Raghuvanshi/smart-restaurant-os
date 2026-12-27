"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "@/context/ThemeContext";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  className?: string;
  compact?: boolean;
  forceDarkSurface?: boolean;
}

export function ThemeToggle({
  className,
  compact = false,
  forceDarkSurface = false,
}: ThemeToggleProps) {
  const { theme, mounted, toggleTheme } = useTheme();
  const [hovered, setHovered] = useState(false);
  const btnRef = useRef<HTMLButtonElement | null>(null);

  const isDark = mounted ? theme === "dark" : false;
  const label = isDark ? "Switch to Day Mode" : "Switch to Night Mode";

  const handleClick = () => {
    const rect = btnRef.current?.getBoundingClientRect();
    if (rect) {
      toggleTheme({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
    } else {
      toggleTheme();
    }
  };

  return (
    <div
      className={cn("relative inline-flex items-center", className)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <motion.button
        ref={btnRef}
        type="button"
        onClick={handleClick}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        aria-label={label}
        aria-pressed={isDark}
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.92 }}
        className={cn(
          "theme-toggle-btn group relative flex items-center justify-center overflow-hidden rounded-full border transition-all duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C85A32]/60",
          compact ? "h-8 w-8" : "h-9 w-9",
          forceDarkSurface || isDark
            ? "border-white/15 bg-[#1C2027] text-amber-100 shadow-[0_0_18px_rgba(196,210,255,0.14)] hover:border-amber-200/35 hover:shadow-[0_0_24px_rgba(196,210,255,0.28)]"
            : "border-stone-200/90 bg-white text-amber-600 shadow-[0_2px_12px_rgba(217,119,6,0.14)] hover:border-amber-300/80 hover:shadow-[0_4px_20px_rgba(217,119,6,0.28)]"
        )}
      >
        {/* Inner subtle ambient aura */}
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 rounded-full transition-opacity duration-500",
            isDark
              ? "bg-[radial-gradient(circle_at_35%_30%,rgba(224,231,255,0.22),transparent_70%)] opacity-100"
              : "bg-[radial-gradient(circle_at_50%_50%,rgba(251,191,36,0.26),transparent_68%)] opacity-100"
          )}
        />

        <AnimatePresence mode="wait" initial={false}>
          {isDark ? (
            <motion.span
              key="moon"
              initial={{ opacity: 0, rotate: -70, scale: 0.55 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 70, scale: 0.55 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex h-full w-full items-center justify-center"
            >
              {/* Crescent Moon + 3 Sparkling Stars SVG */}
              <svg
                viewBox="0 0 24 24"
                className={cn(
                  "transition-transform duration-500 group-hover:rotate-[-12deg]",
                  compact ? "h-4 w-4" : "h-[18px] w-[18px]"
                )}
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M20.2 14.3A8.2 8.2 0 0 1 9.7 3.8a.4.4 0 0 0-.5-.5A9 9 0 1 0 20.7 14.8a.4.4 0 0 0-.5-.5Z"
                  fill="#E8EDF9"
                  stroke="#CBD5F5"
                  strokeWidth="0.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle className="twinkle-star-1" cx="16.8" cy="6.2" r="1.15" fill="#FDE68A" />
                <circle className="twinkle-star-2" cx="20.2" cy="9.2" r="0.85" fill="#E0E7FF" />
                <circle className="twinkle-star-3" cx="14.2" cy="3.6" r="0.7" fill="#FEF3C7" />
              </svg>
            </motion.span>
          ) : (
            <motion.span
              key="sun"
              initial={{ opacity: 0, rotate: 70, scale: 0.55 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: -70, scale: 0.55 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex h-full w-full items-center justify-center"
            >
              {/* Glowing Sun SVG */}
              <svg
                viewBox="0 0 24 24"
                className={cn(
                  "transition-transform duration-500 group-hover:rotate-45",
                  compact ? "h-4 w-4" : "h-[18px] w-[18px]"
                )}
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="4.2"
                  fill="#E58B2E"
                  stroke="#C85A32"
                  strokeWidth="1.2"
                />
                <g stroke="#D97706" strokeWidth="1.8" strokeLinecap="round">
                  <line x1="12" y1="2.8" x2="12" y2="5" />
                  <line x1="12" y1="19" x2="12" y2="21.2" />
                  <line x1="2.8" y1="12" x2="5" y2="12" />
                  <line x1="19" y1="12" x2="21.2" y2="12" />
                  <line x1="5.5" y1="5.5" x2="7.1" y2="7.1" />
                  <line x1="16.9" y1="16.9" x2="18.5" y2="18.5" />
                  <line x1="18.5" y1="5.5" x2="16.9" y2="7.1" />
                  <line x1="7.1" y1="16.9" x2="5.5" y2="18.5" />
                </g>
              </svg>
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Elegant Hover Tooltip */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 2, scale: 0.96 }}
            transition={{ duration: 0.16 }}
            role="tooltip"
            className="pointer-events-none absolute top-full right-0 z-[90] mt-2 whitespace-nowrap rounded-lg border border-white/10 bg-[#1C1917] px-2.5 py-1 text-[11px] font-semibold text-stone-100 shadow-lg"
          >
            {label}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
