"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Building2,
  ChefHat,
  ChevronDown,
  Coffee,
  HelpCircle,
  Layers,
  LayoutDashboard,
  Menu,
  Play,
  Smartphone,
  Store,
  Tablet,
  Utensils,
  X,
} from "lucide-react";
import { HeartOsLogo } from "@/components/shared/HeartOsLogo";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { cn } from "@/lib/utils";

type MenuKey = "product" | "solutions" | "resources" | null;

const PRODUCT_ITEMS = [
  {
    title: "Guest Menu",
    desc: "Easy QR menus, shared table orders, and quick payments.",
    href: "/guest/T4",
    icon: Smartphone,
  },
  {
    title: "Team & Floor",
    desc: "Confirm orders, view every table, and answer guest requests.",
    href: "/staff",
    icon: Tablet,
  },
  {
    title: "Kitchen Screen",
    desc: "Clear tickets sent straight to each station with live timers.",
    href: "/kds",
    icon: ChefHat,
  },
  {
    title: "Owner Dashboard",
    desc: "Understand your sales, update menus, and guide your team.",
    href: "/manager",
    icon: LayoutDashboard,
  },
];

const SOLUTION_ITEMS = [
  {
    title: "Independent Restaurants",
    desc: "Everything you need to run a warm, busy dining room.",
    href: "#solutions",
    icon: Utensils,
  },
  {
    title: "Hotels & Resorts",
    desc: "Run dining rooms, lounges, and cafés side by side.",
    href: "#solutions",
    icon: Building2,
  },
  {
    title: "Cafés & Bakeries",
    desc: "Keep lines moving with quick table ordering and rewards.",
    href: "#solutions",
    icon: Coffee,
  },
  {
    title: "Multiple Locations",
    desc: "Manage every branch neatly from one simple account.",
    href: "#solutions",
    icon: Store,
  },
];

const RESOURCE_ITEMS = [
  {
    title: "See How It Works",
    desc: "Get from sign-up to your first guest order in four steps.",
    href: "#how-it-works",
    icon: Layers,
  },
  {
    title: "Common Questions",
    desc: "Simple answers about setup, screens, QR codes, and billing.",
    href: "#faq",
    icon: HelpCircle,
  },
  {
    title: "Side-by-Side Preview",
    desc: "Watch guest, staff, and kitchen screens update together.",
    href: "/demo",
    icon: Play,
  },
  {
    title: "Quick Setup",
    desc: "Set up your restaurant profile, menu, and tables in minutes.",
    href: "/onboarding",
    icon: BookOpen,
  },
];

export function SaasNavbar() {
  const [openMenu, setOpenMenu] = useState<MenuKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<MenuKey>("product");
  const closeTimerRef = useRef<number | null>(null);
  const navRef = useRef<HTMLElement | null>(null);

  const scheduleClose = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => setOpenMenu(null), 160);
  };

  const cancelClose = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  const navLinkClass =
    "group relative inline-flex items-center gap-1 py-2 text-[14px] font-medium text-stone-600 transition-colors hover:text-[#1C1917] focus:outline-none focus-visible:text-[#C85A32]";

  const renderUnderline = (active?: boolean) => (
    <span
      aria-hidden="true"
      className={cn(
        "absolute right-0 bottom-0.5 left-0 h-[1.5px] origin-left rounded-full bg-[#C85A32] transition-transform duration-300",
        active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
      )}
    />
  );

  return (
    <header
      ref={navRef}
      onMouseLeave={scheduleClose}
      className="sticky top-0 z-50 border-b border-stone-200/70 bg-[#FAF9F6]/85 backdrop-blur-xl"
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="shrink-0 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C85A32]/50"
        >
          <HeartOsLogo size="sm" />
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
          {(
            [
              { key: "product", label: "Product" },
              { key: "solutions", label: "Solutions" },
              { key: "resources", label: "Resources" },
            ] as const
          ).map((item) => {
            const active = openMenu === item.key;
            return (
              <button
                key={item.key}
                type="button"
                aria-expanded={active}
                onMouseEnter={() => {
                  cancelClose();
                  setOpenMenu(item.key);
                }}
                onFocus={() => setOpenMenu(item.key)}
                onClick={() => setOpenMenu((m) => (m === item.key ? null : item.key))}
                className={navLinkClass}
              >
                <span>{item.label}</span>
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 transition-transform duration-200",
                    active && "rotate-180 text-[#C85A32]"
                  )}
                />
                {renderUnderline(active)}
              </button>
            );
          })}

          <a
            href="#pricing"
            onMouseEnter={() => setOpenMenu(null)}
            className={navLinkClass}
          >
            <span>Plans</span>
            {renderUnderline(false)}
          </a>
        </nav>

        <div className="hidden items-center gap-3 sm:flex">
          <ThemeToggle compact />
          <Link
            href="/login"
            className="rounded-full px-3.5 py-2 text-[14px] font-medium text-stone-700 transition hover:text-[#1C1917] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C85A32]/50"
          >
            Login
          </Link>
          <Link
            href="/onboarding"
            className="group inline-flex items-center gap-1.5 rounded-full bg-[#1C1917] px-4.5 py-2 text-[13px] font-semibold text-white transition-all duration-200 hover:bg-[#C85A32] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C85A32]/60"
          >
            Get Started
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle compact className="sm:hidden" />
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-700 transition hover:border-stone-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C85A32]/50"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Desktop Hover Mega-Menu Panel */}
      <AnimatePresence>
        {openMenu && (
          <motion.div
            key={openMenu}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onMouseEnter={cancelClose}
            onMouseLeave={scheduleClose}
            className="absolute right-0 left-0 top-full hidden border-b border-stone-200/80 bg-white/95 shadow-[0_20px_50px_rgba(28,25,23,0.08)] backdrop-blur-xl lg:block"
          >
            <div className="mx-auto max-w-[1200px] px-8 py-7">
              {openMenu === "product" && (
                <div className="grid grid-cols-12 gap-8">
                  <div className="col-span-8 grid grid-cols-2 gap-3">
                    {PRODUCT_ITEMS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.title}
                          href={item.href}
                          onClick={() => setOpenMenu(null)}
                          className="group flex items-start gap-3.5 rounded-2xl border border-transparent p-3.5 transition hover:border-stone-200 hover:bg-[#FAF9F6]"
                        >
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-700 transition group-hover:border-[#C85A32]/40 group-hover:text-[#C85A32]">
                            <Icon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-stone-900 group-hover:text-[#C85A32]">
                              {item.title}
                            </p>
                            <p className="mt-0.5 text-xs leading-relaxed text-stone-500">
                              {item.desc}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                  <div className="col-span-4 flex flex-col justify-between rounded-2xl border border-stone-200 bg-[#FAF9F6] p-5">
                    <div>
                      <p className="text-[11px] font-semibold tracking-wider text-[#C85A32] uppercase">
                        Try It Live
                      </p>
                      <p className="mt-1.5 font-serif text-lg font-medium text-stone-900">
                        See how every screen works together.
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-stone-500">
                        Walk through a sample restaurant from the first order to the final bill.
                      </p>
                    </div>
                    <Link
                      href="/live-demo"
                      onClick={() => setOpenMenu(null)}
                      className="group mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-stone-900 hover:text-[#C85A32]"
                    >
                      Try the Demo
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </div>
              )}

              {openMenu === "solutions" && (
                <div className="grid grid-cols-4 gap-4">
                  {SOLUTION_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <a
                        key={item.title}
                        href={item.href}
                        onClick={() => setOpenMenu(null)}
                        className="group rounded-2xl border border-transparent p-4 transition hover:border-stone-200 hover:bg-[#FAF9F6]"
                      >
                        <Icon className="h-5 w-5 text-stone-600 transition group-hover:text-[#C85A32]" />
                        <p className="mt-3 text-sm font-semibold text-stone-900 group-hover:text-[#C85A32]">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-stone-500">
                          {item.desc}
                        </p>
                      </a>
                    );
                  })}
                </div>
              )}

              {openMenu === "resources" && (
                <div className="grid grid-cols-4 gap-4">
                  {RESOURCE_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isAnchor = item.href.startsWith("#");
                    const content = (
                      <>
                        <Icon className="h-5 w-5 text-stone-600 transition group-hover:text-[#C85A32]" />
                        <p className="mt-3 text-sm font-semibold text-stone-900 group-hover:text-[#C85A32]">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-stone-500">
                          {item.desc}
                        </p>
                      </>
                    );
                    const cls =
                      "group rounded-2xl border border-transparent p-4 transition hover:border-stone-200 hover:bg-[#FAF9F6]";
                    return isAnchor ? (
                      <a
                        key={item.title}
                        href={item.href}
                        onClick={() => setOpenMenu(null)}
                        className={cls}
                      >
                        {content}
                      </a>
                    ) : (
                      <Link
                        key={item.title}
                        href={item.href}
                        onClick={() => setOpenMenu(null)}
                        className={cls}
                      >
                        {content}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Hamburger Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-stone-200 bg-white lg:hidden"
          >
            <div className="max-h-[78vh] space-y-1 overflow-y-auto px-5 py-4">
              {(
                [
                  { key: "product", label: "Product", items: PRODUCT_ITEMS },
                  { key: "solutions", label: "Solutions", items: SOLUTION_ITEMS },
                  { key: "resources", label: "Resources", items: RESOURCE_ITEMS },
                ] as const
              ).map((group) => {
                const expanded = mobileSection === group.key;
                return (
                  <div key={group.key} className="border-b border-stone-100 pb-1">
                    <button
                      type="button"
                      onClick={() => setMobileSection(expanded ? null : group.key)}
                      className="flex w-full items-center justify-between py-3 text-sm font-semibold text-stone-900"
                    >
                      {group.label}
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 text-stone-400 transition-transform",
                          expanded && "rotate-180 text-[#C85A32]"
                        )}
                      />
                    </button>
                    {expanded && (
                      <div className="mb-2 space-y-1 pl-2">
                        {group.items.map((item) => {
                          const Icon = item.icon;
                          const isAnchor = item.href.startsWith("#");
                          const row = (
                            <span className="flex items-center gap-3 rounded-xl px-2 py-2.5 text-sm text-stone-700 hover:bg-[#FAF9F6]">
                              <Icon className="h-4 w-4 text-stone-500" />
                              <span className="font-medium">{item.title}</span>
                            </span>
                          );
                          return isAnchor ? (
                            <a
                              key={item.title}
                              href={item.href}
                              onClick={() => setMobileOpen(false)}
                            >
                              {row}
                            </a>
                          ) : (
                            <Link
                              key={item.title}
                              href={item.href}
                              onClick={() => setMobileOpen(false)}
                            >
                              {row}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

              <a
                href="#pricing"
                onClick={() => setMobileOpen(false)}
                className="block py-3 text-sm font-semibold text-stone-900"
              >
                Plans
              </a>

              <div className="grid grid-cols-2 gap-2.5 pt-3">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full border border-stone-300 py-2.5 text-center text-sm font-semibold text-stone-800"
                >
                  Login
                </Link>
                <Link
                  href="/onboarding"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full bg-[#1C1917] py-2.5 text-center text-sm font-semibold text-white"
                >
                  Get Started
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
