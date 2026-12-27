"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Radio } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

export function HeroCollage() {
  return (
    <div className="relative mx-auto w-full max-w-[600px] py-4 sm:py-6">
      {/* Subtle warm ambient light behind the editorial collage */}
      <div
        aria-hidden="true"
        className="hero-ambient-orb-1 pointer-events-none absolute -top-6 -right-8 h-[360px] w-[360px] rounded-full blur-[65px]"
      />
      <div
        aria-hidden="true"
        className="hero-ambient-orb-2 pointer-events-none absolute bottom-4 left-4 h-[280px] w-[280px] rounded-full blur-[70px]"
      />

      {/* Asymmetric Editorial Photographic Composition */}
      <div className="relative grid grid-cols-12 items-start gap-3.5 sm:gap-4">
        {/* Dominant Left Photograph — Luxurious Modern Restaurant Interior */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.75, ease: EASE }}
          className="col-span-7 sm:col-span-7"
        >
          <div className="group relative aspect-[4/5] w-full overflow-hidden rounded-[24px] border border-[#E7DED2]/80 shadow-[0_28px_70px_-24px_rgba(36,33,30,0.34)]">
            <Image
              src="/images/restaurant-hero.jpg"
              alt="Modern restaurant dining room with warm pendant lighting"
              fill
              priority
              sizes="(max-width: 768px) 60vw, 340px"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            {/* Soft dark edge vignette so image blends naturally into Night Mode */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/10" />
          </div>

          {/* Subtle Overlapping Bottom Accent — Arranged Dining Table Close-up */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.24, ease: EASE }}
            className="hero-float-slow relative z-10 -mt-14 ml-auto mr-3 w-[68%] sm:-mt-16 sm:mr-4 sm:w-[62%]"
          >
            <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-[#E7DED2]/80 shadow-[0_20px_50px_-18px_rgba(36,33,30,0.38)]">
              <Image
                src="/images/hero-table.jpg"
                alt="Fine dining table setting with linen, brass cutlery, and candlelight"
                fill
                sizes="(max-width: 768px) 42vw, 220px"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
            </div>
          </motion.div>
        </motion.div>

        {/* Right Asymmetrical Stack — Gourmet Dish + Chef in Kitchen */}
        <div className="col-span-5 flex flex-col gap-3.5 pt-6 sm:col-span-5 sm:gap-4 sm:pt-10">
          {/* Gourmet Plated Indian Dish */}
          <motion.div
            initial={{ opacity: 0, y: 22, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.12, ease: EASE }}
            className="hero-float-reverse"
          >
            <div className="group relative aspect-square w-full overflow-hidden rounded-[22px] border border-[#E7DED2]/80 shadow-[0_22px_55px_-20px_rgba(36,33,30,0.34)]">
              <Image
                src="/images/butter-chicken.jpg"
                alt="Plated gourmet dish finished with warm spice gravy"
                fill
                priority
                sizes="(max-width: 768px) 40vw, 240px"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
            </div>
          </motion.div>

          {/* Head Chef Plating in Modern Kitchen */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.2, ease: EASE }}
          >
            <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-[20px] border border-[#E7DED2]/80 shadow-[0_22px_55px_-20px_rgba(36,33,30,0.34)]">
              <Image
                src="/images/hero-chef.jpg"
                alt="Head chef plating a dish in a modern open kitchen"
                fill
                sizes="(max-width: 768px) 40vw, 240px"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
            </div>
          </motion.div>
        </div>

        {/* Single Minimal Floating Status Pill — "Kitchen Live · Orders Synced" */}
        <motion.div
          initial={{ opacity: 0, y: 14, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.36, ease: EASE }}
          className="hero-float-pill absolute top-8 -left-2 z-20 sm:top-10 sm:-left-5"
        >
          <div className="flex items-center gap-2.5 rounded-2xl border border-white/15 bg-[#16191D]/90 px-3.5 py-2.5 text-white shadow-[0_14px_34px_rgba(0,0,0,0.4)] backdrop-blur-xl">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
            </span>
            <div className="leading-tight pr-1">
              <p className="text-[11px] font-semibold tracking-tight text-white">
                Kitchen Live
              </p>
              <p className="text-[10px] text-stone-400">Always in sync</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
