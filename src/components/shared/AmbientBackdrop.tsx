import { cn } from "@/lib/utils";

type BackdropVariant = "hero" | "product" | "features" | "pricing" | "footer";

interface AmbientBackdropProps {
  variant: BackdropVariant;
  className?: string;
}

/**
 * Refined, non-interactive pure-CSS architectural background layer.
 * Crafted to be clearly visible yet effortlessly calm in both Light Mode
 * (warm bronze, sand, muted terracotta) and Dark Mode (warm amber, copper, champagne).
 */
export function AmbientBackdrop({ variant, className }: AmbientBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "ambient-layer pointer-events-none absolute inset-0 z-0 overflow-hidden select-none",
        className
      )}
    >
      {variant === "hero" && (
        <>
          {/* Soft ambient light pools */}
          <span className="amb-orb amb-orb-a -top-20 -left-16 h-[420px] w-[420px]" />
          <span className="amb-orb amb-orb-b top-[14%] right-[2%] h-[360px] w-[360px]" />
          <span className="amb-orb amb-orb-c -bottom-24 left-[32%] h-[300px] w-[420px]" />

          {/* Architectural sweeping contour lines */}
          <svg
            viewBox="0 0 900 500"
            fill="none"
            className="amb-curve absolute -bottom-10 -left-16 h-[340px] w-[680px]"
          >
            <path
              d="M-30 390 C 160 210, 390 430, 650 185 S 840 90, 940 70"
              stroke="var(--amb-line)"
              strokeWidth="1.35"
              strokeLinecap="round"
            />
            <path
              d="M-20 430 C 180 265, 420 460, 690 230 S 860 130, 950 115"
              stroke="var(--amb-line-accent)"
              strokeWidth="1.15"
              strokeLinecap="round"
            />
            <path
              d="M10 470 C 220 320, 460 495, 740 280"
              stroke="var(--amb-line-soft)"
              strokeWidth="0.9"
              strokeDasharray="4 6"
              strokeLinecap="round"
            />
          </svg>

          {/* Subtle hollow floating rings */}
          <span className="amb-ring amb-ring-a top-[12%] left-[5%] h-14 w-14" />
          <span className="amb-ring amb-ring-b bottom-[14%] left-[44%] h-20 w-20" />
          <span className="amb-ring amb-ring-c top-[10%] right-[4%] h-10 w-10" />

          {/* Balanced drifting particles & warm glowing dots */}
          <span className="amb-dot amb-drift-1 top-[18%] left-[12%] h-2 w-2" />
          <span className="amb-dot amb-dot-warm amb-drift-2 top-[70%] left-[6%] h-2.5 w-2.5" />
          <span className="amb-dot amb-dot-soft amb-drift-3 top-[14%] left-[43%] h-1.5 w-1.5" />
          <span className="amb-dot amb-dot-warm amb-drift-4 bottom-[20%] left-[38%] h-2 w-2" />
          <span className="amb-dot amb-drift-2 top-[24%] right-[3%] h-2 w-2" />
          <span className="amb-dot amb-dot-soft amb-drift-1 bottom-[12%] right-[6%] h-1.5 w-1.5" />

          {/* Delicate 4-point sparkles */}
          <span className="amb-sparkle amb-spark-1 top-[26%] left-[40%]" />
          <span className="amb-sparkle amb-spark-2 top-[80%] left-[22%]" />
          <span className="amb-sparkle amb-spark-3 top-[12%] right-[14%]" />
        </>
      )}

      {variant === "product" && (
        <>
          <span className="amb-orb amb-orb-c top-[6%] -right-24 h-[380px] w-[380px]" />
          <span className="amb-orb amb-orb-b -bottom-16 -left-20 h-[280px] w-[280px]" />

          <svg
            viewBox="0 0 640 320"
            fill="none"
            className="amb-curve absolute top-0 -right-8 h-[250px] w-[520px]"
          >
            <path
              d="M20 270 C 200 60, 410 260, 630 40"
              stroke="var(--amb-line)"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
            <path
              d="M60 300 C 240 110, 450 285, 650 85"
              stroke="var(--amb-line-accent)"
              strokeWidth="1"
              strokeDasharray="3 6"
              strokeLinecap="round"
            />
          </svg>

          <span className="amb-ring amb-ring-a bottom-[16%] left-[3%] h-16 w-16" />
          <span className="amb-ring amb-ring-c top-[20%] right-[8%] h-9 w-9" />

          <span className="amb-dot amb-dot-warm amb-drift-2 top-[22%] left-[4%] h-2 w-2" />
          <span className="amb-dot amb-drift-3 bottom-[22%] left-[12%] h-1.5 w-1.5" />
          <span className="amb-dot amb-dot-soft amb-drift-4 bottom-[18%] right-[5%] h-2.5 w-2.5" />
          <span className="amb-sparkle amb-spark-2 top-[62%] left-[6%]" />
          <span className="amb-sparkle amb-spark-1 top-[16%] right-[18%]" />
        </>
      )}

      {variant === "features" && (
        <>
          <span className="amb-orb amb-orb-a -bottom-12 -left-24 h-[380px] w-[380px]" />
          <span className="amb-orb amb-orb-b top-[8%] right-[-4%] h-[300px] w-[300px]" />

          <svg
            viewBox="0 0 560 360"
            fill="none"
            className="amb-curve absolute -top-6 -left-8 h-[280px] w-[460px]"
          >
            <path
              d="M-10 50 C 160 190, 310 60, 540 280"
              stroke="var(--amb-line)"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            <path
              d="M-20 95 C 145 230, 300 105, 520 320"
              stroke="var(--amb-line-accent)"
              strokeWidth="1"
              strokeLinecap="round"
            />
          </svg>

          <span className="amb-ring amb-ring-b top-[14%] right-[4%] h-16 w-16" />
          <span className="amb-ring amb-ring-c bottom-[12%] left-[3%] h-12 w-12" />

          <span className="amb-dot amb-drift-1 top-[14%] right-[12%] h-2 w-2" />
          <span className="amb-dot amb-dot-warm amb-drift-3 bottom-[16%] left-[7%] h-2.5 w-2.5" />
          <span className="amb-dot amb-dot-soft amb-drift-4 top-[52%] right-[2.5%] h-2 w-2" />
          <span className="amb-dot amb-dot-warm amb-drift-2 top-[28%] left-[2.5%] h-1.5 w-1.5" />
          <span className="amb-sparkle amb-spark-1 bottom-[24%] right-[8%]" />
          <span className="amb-sparkle amb-spark-3 top-[10%] left-[22%]" />
        </>
      )}

      {variant === "pricing" && (
        <>
          <span className="amb-orb amb-orb-b top-[10%] -left-20 h-[360px] w-[360px]" />
          <span className="amb-orb amb-orb-c bottom-[2%] -right-20 h-[340px] w-[340px]" />

          <svg
            viewBox="0 0 640 280"
            fill="none"
            className="amb-curve absolute bottom-0 left-0 h-[210px] w-[480px]"
          >
            <path
              d="M-10 230 C 180 60, 380 250, 620 60"
              stroke="var(--amb-line)"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            <path
              d="M10 265 C 210 100, 400 285, 640 105"
              stroke="var(--amb-line-accent)"
              strokeWidth="0.95"
              strokeDasharray="4 6"
              strokeLinecap="round"
            />
          </svg>

          <span className="amb-ring amb-ring-a top-[18%] right-[4%] h-14 w-14" />
          <span className="amb-ring amb-ring-b bottom-[14%] left-[4%] h-11 w-11" />

          <span className="amb-dot amb-dot-warm amb-drift-1 top-[16%] right-[10%] h-2 w-2" />
          <span className="amb-dot amb-dot-soft amb-drift-3 bottom-[20%] left-[9%] h-2.5 w-2.5" />
          <span className="amb-dot amb-drift-2 top-[56%] left-[2.5%] h-1.5 w-1.5" />
          <span className="amb-sparkle amb-spark-2 top-[15%] left-[6%]" />
          <span className="amb-sparkle amb-spark-1 bottom-[16%] right-[11%]" />
        </>
      )}

      {variant === "footer" && (
        <>
          <span className="amb-orb amb-orb-b -bottom-24 right-[8%] h-[260px] w-[340px]" />
          <span className="amb-orb amb-orb-a -top-16 left-[4%] h-[200px] w-[260px]" />

          <svg
            viewBox="0 0 560 160"
            fill="none"
            className="amb-curve absolute top-0 left-0 h-[130px] w-[420px]"
          >
            <path
              d="M-10 110 C 140 20, 320 140, 550 30"
              stroke="var(--amb-line)"
              strokeWidth="1.15"
              strokeLinecap="round"
            />
            <path
              d="M20 140 C 180 55, 350 160, 560 65"
              stroke="var(--amb-line-accent)"
              strokeWidth="0.9"
              strokeLinecap="round"
            />
          </svg>

          <span className="amb-ring amb-ring-c bottom-[18%] right-[6%] h-10 w-10" />
          <span className="amb-dot amb-dot-soft amb-drift-2 top-[26%] right-[13%] h-2 w-2" />
          <span className="amb-dot amb-dot-warm amb-drift-4 bottom-[26%] left-[7%] h-2 w-2" />
          <span className="amb-sparkle amb-spark-3 top-[38%] right-[22%]" />
        </>
      )}
    </div>
  );
}
