"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Palette,
  Plus,
  QrCode,
  Sparkles,
  Trash2,
  UserPlus,
  Utensils,
} from "lucide-react";
import { HeartOsLogo } from "@/components/shared/HeartOsLogo";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import {
  formatTenantPrice,
  slugifyRestaurantName,
  upsertTenant,
  type PlanTier,
  type TenantBranch,
  type TenantBusinessType,
  type TenantMenuItem,
  type TenantStaff,
  type TenantTable,
  type TenantWorkspace,
} from "@/lib/tenants";
import { cn } from "@/lib/utils";

const STEPS = [
  { id: 1, title: "Account", sub: "Owner login" },
  { id: 2, title: "Business", sub: "Core details" },
  { id: 3, title: "Branding", sub: "Look & WiFi" },
  { id: 4, title: "Floor", sub: "Branches & tables" },
  { id: 5, title: "Menu", sub: "Initial dishes" },
  { id: 6, title: "Team", sub: "Staff roster" },
  { id: 7, title: "QR Codes", sub: "Launch ready" },
];

const ACCENT_PRESETS = [
  { label: "Terracotta", hex: "#C85A32" },
  { label: "Forest", hex: "#1F6F50" },
  { label: "Midnight", hex: "#1E3A5F" },
  { label: "Amber", hex: "#C27D1F" },
  { label: "Burgundy", hex: "#7F2936" },
  { label: "Slate", hex: "#334155" },
];

const BUSINESS_TYPES: TenantBusinessType[] = [
  "Independent Restaurant",
  "Boutique Hotel",
  "Café & Bakery",
  "Fine Dining",
  "Bar & Lounge",
  "Cloud Kitchen / QSR",
];

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function OnboardingWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialPlanParam = searchParams?.get("plan");
  const validInitialPlan: PlanTier =
    initialPlanParam === "starter" ||
    initialPlanParam === "growth" ||
    initialPlanParam === "enterprise"
      ? initialPlanParam
      : "growth";

  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "https://heartos.app"
  );

  const [step, setStep] = useState(1);

  // Step 1: Account
  const [ownerName, setOwnerName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [ownerPassword, setOwnerPassword] = useState("");

  // Step 2: Business
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] =
    useState<TenantBusinessType>("Independent Restaurant");
  const [currency, setCurrency] = useState<TenantWorkspace["currency"]>("USD");
  const [taxRate, setTaxRate] = useState(5);
  const [plan, setPlan] = useState<PlanTier>(validInitialPlan);

  // Step 3: Branding
  const [tagline, setTagline] = useState("Seasonal Kitchen & Cocktail Bar");
  const [accentColor, setAccentColor] = useState("#C85A32");
  const [wifiName, setWifiName] = useState("Guest_WiFi_5G");

  // Step 4: Branches & Tables
  const [branches, setBranches] = useState<TenantBranch[]>([
    {
      id: "br-main",
      name: "Main Flagship",
      city: "Downtown",
      address: "100 Market Street",
    },
  ]);
  const [newBranchName, setNewBranchName] = useState("");
  const [newBranchCity, setNewBranchCity] = useState("");
  const [tableCount, setTableCount] = useState(8);
  const [zoneName, setZoneName] = useState("Main Dining");

  // Step 5: Menu Items
  const [menu, setMenu] = useState<TenantMenuItem[]>([
    {
      id: "tm-1",
      name: "House Signature Flatbread",
      category: "Starters",
      station: "Tandoor",
      price: 16,
      isVeg: true,
      available: true,
    },
    {
      id: "tm-2",
      name: "Char-Grilled Herb Entrée",
      category: "Mains",
      station: "Grill",
      price: 26,
      isVeg: false,
      available: true,
    },
    {
      id: "tm-3",
      name: "Citrus Botanical Spritz",
      category: "Drinks",
      station: "Drinks",
      price: 12,
      isVeg: true,
      available: true,
    },
  ]);
  const [dishName, setDishName] = useState("");
  const [dishCategory, setDishCategory] = useState("Mains");
  const [dishStation, setDishStation] = useState<TenantMenuItem["station"]>("Grill");
  const [dishPrice, setDishPrice] = useState(18);
  const [dishVeg, setDishVeg] = useState(true);

  // Step 6: Staff Roster
  const [staff, setStaff] = useState<TenantStaff[]>([
    {
      id: "ts-1",
      name: "Alex Rivera",
      role: "Manager",
      email: "alex@venue.com",
      shift: "Full Day",
    },
    {
      id: "ts-2",
      name: "Sam Patel",
      role: "Chef",
      email: "sam@venue.com",
      shift: "Evening",
    },
  ]);
  const [staffName, setStaffName] = useState("");
  const [staffRole, setStaffRole] = useState<TenantStaff["role"]>("Waiter");
  const [staffShift, setStaffShift] = useState<TenantStaff["shift"]>("Evening");

  const slug = slugifyRestaurantName(businessName || "atelier-bistro");

  const generatedTables: TenantTable[] = Array.from({ length: Math.max(2, Math.min(24, tableCount)) }, (_, i) => ({
    id: `T${i + 1}`,
    number: `T${i + 1}`,
    zone: i % 3 === 0 ? "Window" : zoneName,
    capacity: i % 2 === 0 ? 4 : 2,
    branchId: branches[0]?.id ?? "br-main",
    status: "Available",
  }));

  const handleFinish = () => {
    const workspace: TenantWorkspace = {
      id: uid("ws"),
      slug,
      ownerName: ownerName.trim() || "Restaurant Owner",
      ownerEmail: ownerEmail.trim() || `owner@${slug}.com`,
      businessName: businessName.trim() || "Atelier Bistro",
      tagline: tagline.trim() || "Modern Dining Experience",
      businessType,
      accentColor,
      currency,
      taxRate: Number(taxRate) || 5,
      plan,
      wifiName: wifiName.trim() || "Guest_WiFi",
      branches,
      tables: generatedTables,
      menu,
      staff: [
        {
          id: uid("ts-owner"),
          name: ownerName.trim() || "Owner",
          role: "Owner",
          email: ownerEmail.trim() || `owner@${slug}.com`,
          shift: "Full Day",
        },
        ...staff,
      ],
      createdAt: Date.now(),
    };

    upsertTenant(workspace);
    router.push(`/workspace/${workspace.slug}`);
  };

  const canProceed = () => {
    if (step === 1) return ownerName.trim().length > 1 && ownerEmail.includes("@");
    if (step === 2) return businessName.trim().length > 1;
    return true;
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1C1917]">
      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#FAF9F6]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 sm:px-6">
          <Link href="/">
            <HeartOsLogo size="md" />
          </Link>
          <div className="flex items-center gap-3 text-xs">
            <ThemeToggle compact />
            <span className="hidden text-stone-500 sm:inline">
              Already have a workspace?
            </span>
            <Link
              href="/login"
              className="rounded-full border border-stone-300 bg-white px-4 py-1.5 font-semibold text-stone-800 hover:border-[#C85A32]"
            >
              Login
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1040px] px-4 py-8 sm:px-6 sm:py-12">
        {/* Progress Stepper */}
        <div className="no-scrollbar mb-8 flex items-center gap-2 overflow-x-auto pb-2">
          {STEPS.map((s) => {
            const done = step > s.id;
            const active = step === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => s.id < step && setStep(s.id)}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-left transition",
                  active
                    ? "border-[#1C1917] bg-[#1C1917] text-white"
                    : done
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-stone-200 bg-white text-stone-400"
                )}
              >
                <span
                  className={cn(
                    "flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold",
                    active
                      ? "bg-[#C85A32] text-white"
                      : done
                      ? "bg-emerald-600 text-white"
                      : "bg-stone-100 text-stone-500"
                  )}
                >
                  {done ? <Check className="h-3 w-3" /> : s.id}
                </span>
                <span className="text-xs font-bold">{s.title}</span>
              </button>
            );
          })}
        </div>

        {/* Wizard Card */}
        <div className="rounded-[32px] border border-stone-200 bg-white p-6 shadow-sm sm:p-10">
          {/* STEP 1: Account Registration */}
          {step === 1 && (
            <div className="max-w-lg space-y-5">
              <div>
                <p className="text-xs font-bold tracking-[0.14em] text-[#C85A32] uppercase">
                  Step 1 of 7 · Account
                </p>
                <h1 className="mt-1.5 font-serif text-3xl font-semibold text-stone-900">
                  Create your HEARTOS owner account
                </h1>
                <p className="mt-1.5 text-sm text-stone-500">
                  Every restaurant gets an isolated workspace under your login.
                </p>
              </div>

              <label className="block">
                <span className="text-xs font-semibold text-stone-700">Full Name *</span>
                <input
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="e.g., Maya Patel"
                  className="mt-1.5 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-4 py-3 text-sm outline-none focus:border-[#C85A32]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-stone-700">Work Email *</span>
                <input
                  type="email"
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                  placeholder="maya@yourrestaurant.com"
                  className="mt-1.5 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-4 py-3 text-sm outline-none focus:border-[#C85A32]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-stone-700">Password</span>
                <input
                  type="password"
                  value={ownerPassword}
                  onChange={(e) => setOwnerPassword(e.target.value)}
                  placeholder="Create a secure password"
                  className="mt-1.5 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-4 py-3 text-sm outline-none focus:border-[#C85A32]"
                />
              </label>
            </div>
          )}

          {/* STEP 2: Business Details */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <p className="text-xs font-bold tracking-[0.14em] text-[#C85A32] uppercase">
                  Step 2 of 7 · Business Details
                </p>
                <h1 className="mt-1.5 font-serif text-3xl font-semibold text-stone-900">
                  Tell us about your food business
                </h1>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-semibold text-stone-700">Restaurant / Brand Name *</span>
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g., Atelier Bistro, Olive & Oak"
                    className="mt-1.5 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-4 py-3 text-sm outline-none focus:border-[#C85A32]"
                  />
                  <p className="mt-1 text-[11px] text-stone-400">
                    Workspace URL: <span className="font-mono text-stone-700">/workspace/{slug}</span>
                  </p>
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-stone-700">Business Type</span>
                  <select
                    value={businessType}
                    onChange={(e) => setBusinessType(e.target.value as TenantBusinessType)}
                    className="mt-1.5 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-4 py-3 text-sm outline-none focus:border-[#C85A32]"
                  >
                    {BUSINESS_TYPES.map((bt) => (
                      <option key={bt}>{bt}</option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-stone-700">Currency</span>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as TenantWorkspace["currency"])}
                    className="mt-1.5 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-4 py-3 text-sm outline-none focus:border-[#C85A32]"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="INR">INR (₹)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-stone-700">Default Tax / GST (%)</span>
                  <input
                    type="number"
                    min={0}
                    max={28}
                    value={taxRate}
                    onChange={(e) => setTaxRate(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-4 py-3 text-sm outline-none focus:border-[#C85A32]"
                  />
                </label>
              </div>

              <div>
                <span className="text-xs font-semibold text-stone-700">Selected Subscription Plan</span>
                <div className="mt-2 grid gap-3 sm:grid-cols-3">
                  {(
                    [
                      { id: "starter", name: "Starter", desc: "1 branch · 15 tables" },
                      { id: "growth", name: "Growth", desc: "3 branches · KDS & Trivia" },
                      { id: "enterprise", name: "Enterprise", desc: "Unlimited · White-label" },
                    ] as const
                  ).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPlan(p.id)}
                      className={cn(
                        "rounded-2xl border p-4 text-left transition",
                        plan === p.id
                          ? "border-[#1C1917] bg-[#1C1917] text-white"
                          : "border-stone-200 bg-[#FAF9F6] text-stone-800 hover:border-stone-300"
                      )}
                    >
                      <p className="text-sm font-bold">{p.name}</p>
                      <p className={cn("text-xs", plan === p.id ? "text-stone-400" : "text-stone-500")}>
                        {p.desc}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Profile & Branding */}
          {step === 3 && (
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="space-y-5 lg:col-span-7">
                <div>
                  <p className="text-xs font-bold tracking-[0.14em] text-[#C85A32] uppercase">
                    Step 3 of 7 · Profile &amp; Branding
                  </p>
                  <h1 className="mt-1.5 font-serif text-3xl font-semibold text-stone-900">
                    Make the guest QR experience unmistakably yours
                  </h1>
                </div>

                <label className="block">
                  <span className="text-xs font-semibold text-stone-700">Short Tagline</span>
                  <input
                    type="text"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    placeholder="e.g., Wood-Fired Kitchen & Natural Wine"
                    className="mt-1.5 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-4 py-3 text-sm outline-none focus:border-[#C85A32]"
                  />
                </label>

                <div>
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-stone-700">
                    <Palette className="h-3.5 w-3.5" /> Brand Accent Color
                  </span>
                  <div className="mt-2.5 flex flex-wrap gap-2.5">
                    {ACCENT_PRESETS.map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => setAccentColor(c.hex)}
                        className={cn(
                          "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                          accentColor === c.hex
                            ? "border-[#1C1917] bg-stone-100 ring-2 ring-[#1C1917]/15"
                            : "border-stone-200 bg-white"
                        )}
                      >
                        <span
                          className="h-4 w-4 rounded-full"
                          style={{ backgroundColor: c.hex }}
                        />
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="block">
                  <span className="text-xs font-semibold text-stone-700">Guest WiFi Network (shown on QR menu)</span>
                  <input
                    type="text"
                    value={wifiName}
                    onChange={(e) => setWifiName(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-4 py-3 font-mono text-sm outline-none focus:border-[#C85A32]"
                  />
                </label>
              </div>

              {/* Live Brand Card Preview */}
              <div className="lg:col-span-5">
                <div className="rounded-[28px] border border-stone-200 bg-[#FAF9F6] p-5 shadow-md">
                  <p className="text-[10px] font-bold tracking-wider text-stone-400 uppercase">
                    Live Guest Menu Header Preview
                  </p>
                  <div className="mt-3 rounded-2xl bg-white p-5 border border-stone-200 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span
                        className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold text-white"
                        style={{ backgroundColor: accentColor }}
                      >
                        {(businessName || "A")[0]?.toUpperCase()}
                      </span>
                      <span
                        className="rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold text-white"
                        style={{ backgroundColor: accentColor }}
                      >
                        Table T1
                      </span>
                    </div>
                    <h3 className="mt-3 font-serif text-2xl font-semibold text-stone-900">
                      {businessName || "Your Restaurant"}
                    </h3>
                    <p className="text-xs text-stone-500">{tagline}</p>
                    <div
                      className="mt-4 rounded-xl py-2.5 text-center text-xs font-bold text-white"
                      style={{ backgroundColor: accentColor }}
                    >
                      Order from Menu
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Branches & Tables */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <p className="text-xs font-bold tracking-[0.14em] text-[#C85A32] uppercase">
                  Step 4 of 7 · Branches &amp; Floor
                </p>
                <h1 className="mt-1.5 font-serif text-3xl font-semibold text-stone-900">
                  Add your locations and table layout
                </h1>
              </div>

              <div className="space-y-2.5">
                {branches.map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between rounded-2xl border border-stone-200 bg-[#FAF9F6] px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <Building2 className="h-4 w-4 text-[#C85A32]" />
                      <div>
                        <p className="text-sm font-bold text-stone-900">{b.name}</p>
                        <p className="text-xs text-stone-500">{b.city} · {b.address}</p>
                      </div>
                    </div>
                    {branches.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setBranches((prev) => prev.filter((x) => x.id !== b.id))}
                        className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={newBranchName}
                  onChange={(e) => setNewBranchName(e.target.value)}
                  placeholder="Branch name (e.g., Patio Outlet)"
                  className="flex-1 min-w-[180px] rounded-xl border border-stone-200 bg-[#FAF9F6] px-3.5 py-2.5 text-sm outline-none focus:border-[#C85A32]"
                />
                <input
                  type="text"
                  value={newBranchCity}
                  onChange={(e) => setNewBranchCity(e.target.value)}
                  placeholder="Neighborhood / City"
                  className="flex-1 min-w-[150px] rounded-xl border border-stone-200 bg-[#FAF9F6] px-3.5 py-2.5 text-sm outline-none focus:border-[#C85A32]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newBranchName.trim()) return;
                    setBranches((prev) => [
                      ...prev,
                      {
                        id: uid("br"),
                        name: newBranchName.trim(),
                        city: newBranchCity.trim() || "Central",
                        address: "Pending address",
                      },
                    ]);
                    setNewBranchName("");
                    setNewBranchCity("");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1C1917] px-4 py-2.5 text-xs font-bold text-white"
                >
                  <Plus className="h-4 w-4" /> Add Branch
                </button>
              </div>

              <div className="grid gap-4 rounded-2xl border border-stone-200 bg-[#FAF9F6] p-5 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-semibold text-stone-700">Number of Tables to Generate</span>
                  <input
                    type="number"
                    min={2}
                    max={24}
                    value={tableCount}
                    onChange={(e) => setTableCount(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 font-mono text-sm"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-stone-700">Primary Dining Zone</span>
                  <input
                    type="text"
                    value={zoneName}
                    onChange={(e) => setZoneName(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm"
                  />
                </label>
              </div>
            </div>
          )}

          {/* STEP 5: Initial Menu */}
          {step === 5 && (
            <div className="space-y-6">
              <div>
                <p className="text-xs font-bold tracking-[0.14em] text-[#C85A32] uppercase">
                  Step 5 of 7 · Menu &amp; Stations
                </p>
                <h1 className="mt-1.5 font-serif text-3xl font-semibold text-stone-900">
                  Add a few dishes to start your digital menu
                </h1>
              </div>

              <div className="space-y-2">
                {menu.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-[#FAF9F6] px-4 py-3 text-sm"
                  >
                    <div className="flex items-center gap-3">
                      <Utensils className="h-4 w-4 text-[#C85A32]" />
                      <div>
                        <p className="font-bold text-stone-900">{item.name}</p>
                        <p className="text-xs text-stone-500">
                          {item.category} · Routed to {item.station} · {item.isVeg ? "Veg" : "Non-Veg"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold">
                        {formatTenantPrice(item.price, currency)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setMenu((prev) => prev.filter((x) => x.id !== item.id))}
                        className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid gap-2.5 rounded-2xl border border-stone-200 bg-[#FAF9F6] p-4 sm:grid-cols-12">
                <input
                  type="text"
                  value={dishName}
                  onChange={(e) => setDishName(e.target.value)}
                  placeholder="Dish name"
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm sm:col-span-4"
                />
                <input
                  type="text"
                  value={dishCategory}
                  onChange={(e) => setDishCategory(e.target.value)}
                  placeholder="Category"
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm sm:col-span-2"
                />
                <select
                  value={dishStation}
                  onChange={(e) => setDishStation(e.target.value as TenantMenuItem["station"])}
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm sm:col-span-2"
                >
                  <option>Grill</option>
                  <option>Tandoor</option>
                  <option>Curry</option>
                  <option>Bar</option>
                  <option>Drinks</option>
                  <option>Cold Pass</option>
                </select>
                <input
                  type="number"
                  min={1}
                  value={dishPrice}
                  onChange={(e) => setDishPrice(Number(e.target.value))}
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2 font-mono text-sm sm:col-span-2"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!dishName.trim()) return;
                    setMenu((prev) => [
                      ...prev,
                      {
                        id: uid("tm"),
                        name: dishName.trim(),
                        category: dishCategory.trim() || "Mains",
                        station: dishStation,
                        price: Number(dishPrice) || 12,
                        isVeg: dishVeg,
                        available: true,
                      },
                    ]);
                    setDishName("");
                  }}
                  className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#1C1917] px-3 py-2 text-xs font-bold text-white sm:col-span-2"
                >
                  <Plus className="h-4 w-4" /> Add
                </button>
                <label className="flex items-center gap-2 text-xs font-semibold text-stone-600 sm:col-span-12">
                  <input
                    type="checkbox"
                    checked={dishVeg}
                    onChange={(e) => setDishVeg(e.target.checked)}
                  />
                  Mark as Vegetarian
                </label>
              </div>
            </div>
          )}

          {/* STEP 6: Staff Roster */}
          {step === 6 && (
            <div className="space-y-6">
              <div>
                <p className="text-xs font-bold tracking-[0.14em] text-[#C85A32] uppercase">
                  Step 6 of 7 · Staff Roster
                </p>
                <h1 className="mt-1.5 font-serif text-3xl font-semibold text-stone-900">
                  Invite your managers, servers &amp; kitchen leads
                </h1>
              </div>

              <div className="space-y-2">
                {staff.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-2xl border border-stone-200 bg-[#FAF9F6] px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-bold text-stone-900">{m.name}</p>
                      <p className="text-xs text-stone-500">
                        {m.role} · {m.shift} shift
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStaff((prev) => prev.filter((x) => x.id !== m.id))}
                      className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="grid gap-2.5 sm:grid-cols-12">
                <input
                  type="text"
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  placeholder="Team member name"
                  className="rounded-xl border border-stone-200 bg-[#FAF9F6] px-3.5 py-2.5 text-sm sm:col-span-5"
                />
                <select
                  value={staffRole}
                  onChange={(e) => setStaffRole(e.target.value as TenantStaff["role"])}
                  className="rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2.5 text-sm sm:col-span-3"
                >
                  <option>Waiter</option>
                  <option>Captain</option>
                  <option>Chef</option>
                  <option>Bartender</option>
                  <option>Manager</option>
                </select>
                <select
                  value={staffShift}
                  onChange={(e) => setStaffShift(e.target.value as TenantStaff["shift"])}
                  className="rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2.5 text-sm sm:col-span-2"
                >
                  <option>Morning</option>
                  <option>Evening</option>
                  <option>Full Day</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    if (!staffName.trim()) return;
                    setStaff((prev) => [
                      ...prev,
                      {
                        id: uid("ts"),
                        name: staffName.trim(),
                        role: staffRole,
                        email: `${staffName.toLowerCase().replace(/\s+/g, ".")}@${slug}.com`,
                        shift: staffShift,
                      },
                    ]);
                    setStaffName("");
                  }}
                  className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#1C1917] px-3 py-2.5 text-xs font-bold text-white sm:col-span-2"
                >
                  <UserPlus className="h-4 w-4" /> Add
                </button>
              </div>
            </div>
          )}

          {/* STEP 7: Generated Unique Table QR Codes */}
          {step === 7 && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Workspace Ready to Launch
                  </span>
                  <h1 className="mt-2 font-serif text-3xl font-semibold text-stone-900">
                    Your unique table QR codes are generated
                  </h1>
                  <p className="mt-1 text-sm text-stone-500">
                    Every QR links uniquely to <strong>{businessName || "your restaurant"}</strong> ({generatedTables.length} tables across {branches.length} branch(es)).
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF9F6] border border-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-700">
                  <QrCode className="h-4 w-4" style={{ color: accentColor }} />
                  Isolated slug: <span className="font-mono font-bold">{slug}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {generatedTables.slice(0, 8).map((t) => (
                  <div
                    key={t.id}
                    className="flex flex-col items-center rounded-2xl border border-stone-200 bg-[#FAF9F6] p-4 text-center"
                  >
                    <div className="qr-plate rounded-xl bg-white p-2 border border-stone-200">
                      <QRCodeSVG
                        value={`${origin}/workspace/${slug}?table=${t.number}`}
                        size={84}
                        fgColor="#1C1917"
                        bgColor="#FAF9F6"
                      />
                    </div>
                    <p className="mt-2 font-serif text-base font-semibold text-stone-900">
                      {t.number}
                    </p>
                    <p className="text-[10px] text-stone-500">
                      {t.zone} · {t.capacity} seats
                    </p>
                  </div>
                ))}
              </div>
              {generatedTables.length > 8 && (
                <p className="text-center text-xs text-stone-500">
                  +{generatedTables.length - 8} more tables available inside your dashboard.
                </p>
              )}
            </div>
          )}

          {/* Footer Navigation Controls */}
          <div className="mt-10 flex items-center justify-between border-t border-stone-200 pt-6">
            <button
              type="button"
              onClick={() => (step === 1 ? router.push("/") : setStep((s) => s - 1))}
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 hover:border-stone-900"
            >
              <ArrowLeft className="h-4 w-4" />
              {step === 1 ? "Back to Home" : "Previous"}
            </button>

            {step < 7 ? (
              <button
                type="button"
                disabled={!canProceed()}
                onClick={() => setStep((s) => s + 1)}
                className="inline-flex items-center gap-2 rounded-full bg-[#1C1917] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#C85A32] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className="inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-bold text-white shadow-lg transition hover:opacity-95"
                style={{ backgroundColor: accentColor }}
              >
                <Sparkles className="h-4 w-4" />
                Launch Restaurant Dashboard
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
