"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowLeft,
  Building2,
  Check,
  Copy,
  LayoutDashboard,
  Play,
  Plus,
  QrCode,
  Settings,
  Trash2,
  Users,
  Utensils,
} from "lucide-react";
import { HeartOsLogo } from "@/components/shared/HeartOsLogo";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import {
  formatTenantPrice,
  getTenantBySlug,
  upsertTenant,
  type TenantMenuItem,
  type TenantStaff,
  type TenantWorkspace,
} from "@/lib/tenants";
import { cn } from "@/lib/utils";

type WsTab = "overview" | "tables" | "menu" | "staff" | "settings";

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function TenantDashboard({ slug }: { slug: string }) {
  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "https://heartos.app"
  );

  const [workspace, setWorkspace] = useState<TenantWorkspace | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<WsTab>("overview");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Add dish form
  const [newDish, setNewDish] = useState("");
  const [newDishPrice, setNewDishPrice] = useState(18);
  const [newDishStation, setNewDishStation] = useState<TenantMenuItem["station"]>("Grill");

  // Add staff form
  const [newStaffName, setNewStaffName] = useState("");
  const [newStaffRole, setNewStaffRole] = useState<TenantStaff["role"]>("Waiter");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setWorkspace(getTenantBySlug(slug));
      setLoaded(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [slug]);

  const persist = (updater: (prev: TenantWorkspace) => TenantWorkspace) => {
    if (!workspace) return;
    const next = updater(workspace);
    setWorkspace(next);
    upsertTenant(next);
  };

  if (!loaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] text-sm text-stone-500">
        Loading isolated workspace...
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F6] px-4 text-center">
        <HeartOsLogo size="lg" />
        <h1 className="mt-6 font-serif text-3xl font-semibold text-stone-900">
          Workspace not found
        </h1>
        <p className="mt-2 max-w-md text-sm text-stone-500">
          No local workspace exists for <span className="font-mono font-bold">{slug}</span>. Create your own restaurant workspace in onboarding or explore our live sample demo.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/onboarding"
            className="rounded-full bg-[#C85A32] px-6 py-3 text-sm font-bold text-white"
          >
            Create Workspace
          </Link>
          <Link
            href="/live-demo"
            className="rounded-full border border-stone-300 bg-white px-6 py-3 text-sm font-semibold text-stone-800"
          >
            Explore Live Demo
          </Link>
        </div>
      </div>
    );
  }

  const copyQrUrl = async (tableNum: string) => {
    const url = `${origin}/workspace/${workspace.slug}?table=${tableNum}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // ignore
    }
    setCopiedId(tableNum);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  const TABS: Array<{ id: WsTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "tables", label: "Tables & QRs", icon: QrCode },
    { id: "menu", label: "Menu", icon: Utensils },
    { id: "staff", label: "Staff", icon: Users },
    { id: "settings", label: "Branding", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F5F5F4] text-stone-900">
      {/* Isolated Tenant Header */}
      <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-900"
              title="Switch workspace"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white shadow-sm"
              style={{ backgroundColor: workspace.accentColor }}
            >
              {workspace.businessName[0]?.toUpperCase()}
            </span>
            <div className="leading-tight">
              <div className="flex items-center gap-2">
                <h1 className="font-serif text-lg font-semibold text-stone-900">
                  {workspace.businessName}
                </h1>
                <span className="hidden rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-bold uppercase text-stone-600 sm:inline-flex">
                  {workspace.plan}
                </span>
              </div>
              <p className="text-[11px] text-stone-500">
                Isolated HEARTOS Workspace · {workspace.branches.length} branch(es)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle compact />
            <Link
              href="/live-demo"
              className="hidden items-center gap-1.5 rounded-full border border-stone-200 bg-[#FAF9F6] px-3.5 py-1.5 text-xs font-semibold text-stone-700 hover:border-[#C85A32] sm:inline-flex"
            >
              <Play className="h-3 w-3 fill-current" />
              Open Full Sample Demo
            </Link>
            <Link href="/" className="hidden md:block">
              <HeartOsLogo size="sm" />
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
        {/* Nav Tabs */}
        <div className="no-scrollbar mb-6 flex gap-1.5 overflow-x-auto pb-1">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition",
                  active
                    ? "border-transparent text-white shadow-sm"
                    : "border-stone-200 bg-white text-stone-600 hover:text-stone-900"
                )}
                style={active ? { backgroundColor: workspace.accentColor } : undefined}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* OVERVIEW */}
        {tab === "overview" && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Branches", value: String(workspace.branches.length), sub: workspace.branches[0]?.city ?? "Primary" },
                { label: "Tables & QRs", value: String(workspace.tables.length), sub: "Unique QR generated" },
                { label: "Menu Items", value: String(workspace.menu.length), sub: `${workspace.menu.filter((m) => m.available).length} available` },
                { label: "Team Members", value: String(workspace.staff.length), sub: "Active workspace roster" },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm"
                >
                  <p className="text-[11px] font-bold tracking-wider text-stone-400 uppercase">
                    {kpi.label}
                  </p>
                  <p className="mt-2 font-serif text-3xl font-semibold text-stone-900">
                    {kpi.value}
                  </p>
                  <p className="mt-1 text-xs text-stone-500">{kpi.sub}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm lg:col-span-7">
                <h2 className="font-serif text-xl font-semibold text-stone-900">
                  Branches
                </h2>
                <div className="mt-4 space-y-2.5">
                  {workspace.branches.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between rounded-2xl border border-stone-200 bg-[#FAF9F6] p-4"
                    >
                      <div className="flex items-center gap-3">
                        <Building2 className="h-5 w-5" style={{ color: workspace.accentColor }} />
                        <div>
                          <p className="text-sm font-bold text-stone-900">{b.name}</p>
                          <p className="text-xs text-stone-500">{b.city} · {b.address}</p>
                        </div>
                      </div>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 border border-emerald-200">
                        Live
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm lg:col-span-5">
                <h2 className="font-serif text-xl font-semibold text-stone-900">
                  Workspace Details
                </h2>
                <dl className="mt-4 space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-stone-500">Owner</dt>
                    <dd className="font-semibold text-stone-900">{workspace.ownerName}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-stone-500">Business Type</dt>
                    <dd className="font-semibold text-stone-900">{workspace.businessType}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-stone-500">Currency &amp; Tax</dt>
                    <dd className="font-semibold text-stone-900">
                      {workspace.currency} · {workspace.taxRate}%
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-stone-500">Guest WiFi</dt>
                    <dd className="font-mono text-xs font-bold text-stone-900">{workspace.wifiName}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-stone-500">Slug ID</dt>
                    <dd className="font-mono text-xs font-bold text-stone-900">{workspace.slug}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        )}

        {/* TABLES & QR CODES */}
        {tab === "tables" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold text-stone-900">
                Table QR Codes ({workspace.tables.length})
              </h2>
              <button
                type="button"
                onClick={() =>
                  persist((prev) => ({
                    ...prev,
                    tables: [
                      ...prev.tables,
                      {
                        id: `T${prev.tables.length + 1}`,
                        number: `T${prev.tables.length + 1}`,
                        zone: "Main Dining",
                        capacity: 4,
                        branchId: prev.branches[0]?.id ?? "br-main",
                        status: "Available",
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-white"
                style={{ backgroundColor: workspace.accentColor }}
              >
                <Plus className="h-4 w-4" /> Add Table
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {workspace.tables.map((t) => {
                const url = `${origin}/workspace/${workspace.slug}?table=${t.number}`;
                return (
                  <div
                    key={t.id}
                    className="flex flex-col items-center rounded-3xl border border-stone-200 bg-white p-4 text-center shadow-sm"
                  >
                    <div className="qr-plate rounded-2xl border border-stone-200 bg-[#FAF9F6] p-2.5">
                      <QRCodeSVG value={url} size={96} fgColor="#1C1917" bgColor="#FAF9F6" />
                    </div>
                    <p className="mt-3 font-serif text-lg font-semibold text-stone-900">
                      {t.number}
                    </p>
                    <p className="text-[11px] text-stone-500">
                      {t.zone} · {t.capacity} seats
                    </p>
                    <button
                      type="button"
                      onClick={() => void copyQrUrl(t.number)}
                      className="mt-3 inline-flex items-center gap-1 rounded-full bg-stone-100 px-3 py-1 text-[11px] font-semibold text-stone-700 hover:bg-stone-200"
                    >
                      {copiedId === t.number ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-600" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" /> Copy QR Link
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* MENU */}
        {tab === "menu" && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
              <input
                type="text"
                value={newDish}
                onChange={(e) => setNewDish(e.target.value)}
                placeholder="Add new dish..."
                className="flex-1 min-w-[180px] rounded-xl border border-stone-200 bg-[#FAF9F6] px-3.5 py-2 text-sm"
              />
              <select
                value={newDishStation}
                onChange={(e) => setNewDishStation(e.target.value as TenantMenuItem["station"])}
                className="rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2 text-sm"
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
                value={newDishPrice}
                onChange={(e) => setNewDishPrice(Number(e.target.value))}
                className="w-24 rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2 font-mono text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newDish.trim()) return;
                  persist((prev) => ({
                    ...prev,
                    menu: [
                      {
                        id: uid("tm"),
                        name: newDish.trim(),
                        category: "House Specials",
                        station: newDishStation,
                        price: Number(newDishPrice) || 15,
                        isVeg: true,
                        available: true,
                      },
                      ...prev.menu,
                    ],
                  }));
                  setNewDish("");
                }}
                className="inline-flex items-center gap-1 rounded-xl px-4 py-2 text-xs font-bold text-white"
                style={{ backgroundColor: workspace.accentColor }}
              >
                <Plus className="h-4 w-4" /> Add Dish
              </button>
            </div>

            <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
              <div className="divide-y divide-stone-100">
                {workspace.menu.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                  >
                    <div>
                      <p className="font-bold text-stone-900">{item.name}</p>
                      <p className="text-xs text-stone-500">
                        {item.category} · {item.station} station
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm font-bold">
                        {formatTenantPrice(item.price, workspace.currency)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          persist((prev) => ({
                            ...prev,
                            menu: prev.menu.map((m) =>
                              m.id === item.id ? { ...m, available: !m.available } : m
                            ),
                          }))
                        }
                        className={cn(
                          "rounded-full border px-3 py-1 text-[11px] font-bold",
                          item.available
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-red-200 bg-red-50 text-red-700"
                        )}
                      >
                        {item.available ? "In Stock" : "Sold Out"}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          persist((prev) => ({
                            ...prev,
                            menu: prev.menu.filter((m) => m.id !== item.id),
                          }))
                        }
                        className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STAFF */}
        {tab === "staff" && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
              <input
                type="text"
                value={newStaffName}
                onChange={(e) => setNewStaffName(e.target.value)}
                placeholder="New team member name"
                className="flex-1 min-w-[180px] rounded-xl border border-stone-200 bg-[#FAF9F6] px-3.5 py-2 text-sm"
              />
              <select
                value={newStaffRole}
                onChange={(e) => setNewStaffRole(e.target.value as TenantStaff["role"])}
                className="rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2 text-sm"
              >
                <option>Waiter</option>
                <option>Captain</option>
                <option>Chef</option>
                <option>Bartender</option>
                <option>Manager</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  if (!newStaffName.trim()) return;
                  persist((prev) => ({
                    ...prev,
                    staff: [
                      ...prev.staff,
                      {
                        id: uid("ts"),
                        name: newStaffName.trim(),
                        role: newStaffRole,
                        email: `${newStaffName.toLowerCase().replace(/\s+/g, ".")}@${prev.slug}.com`,
                        shift: "Evening",
                      },
                    ],
                  }));
                  setNewStaffName("");
                }}
                className="inline-flex items-center gap-1 rounded-xl px-4 py-2 text-xs font-bold text-white"
                style={{ backgroundColor: workspace.accentColor }}
              >
                <Plus className="h-4 w-4" /> Add Staff
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {workspace.staff.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between rounded-3xl border border-stone-200 bg-white p-5 shadow-sm"
                >
                  <div>
                    <p className="font-bold text-stone-900">{m.name}</p>
                    <p className="text-xs text-stone-500">
                      {m.role} · {m.shift}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-stone-400">{m.email}</p>
                  </div>
                  {m.role !== "Owner" && (
                    <button
                      type="button"
                      onClick={() =>
                        persist((prev) => ({
                          ...prev,
                          staff: prev.staff.filter((s) => s.id !== m.id),
                        }))
                      }
                      className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BRANDING / SETTINGS */}
        {tab === "settings" && (
          <div className="max-w-xl rounded-3xl border border-stone-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-stone-900">
              Restaurant Profile &amp; Branding
            </h2>
            <label className="block">
              <span className="text-xs font-semibold text-stone-600">Business Name</span>
              <input
                type="text"
                value={workspace.businessName}
                onChange={(e) =>
                  persist((prev) => ({ ...prev, businessName: e.target.value }))
                }
                className="mt-1.5 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-4 py-2.5 text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-stone-600">Tagline</span>
              <input
                type="text"
                value={workspace.tagline}
                onChange={(e) =>
                  persist((prev) => ({ ...prev, tagline: e.target.value }))
                }
                className="mt-1.5 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-4 py-2.5 text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-stone-600">Accent Color</span>
              <input
                type="color"
                value={workspace.accentColor}
                onChange={(e) =>
                  persist((prev) => ({ ...prev, accentColor: e.target.value }))
                }
                className="mt-1.5 h-10 w-20 cursor-pointer rounded-lg border border-stone-200"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-stone-600">Guest WiFi Network</span>
              <input
                type="text"
                value={workspace.wifiName}
                onChange={(e) =>
                  persist((prev) => ({ ...prev, wifiName: e.target.value }))
                }
                className="mt-1.5 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-4 py-2.5 font-mono text-sm"
              />
            </label>
            <p className="text-xs text-emerald-700 font-semibold">
              Changes save automatically to your isolated workspace.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
