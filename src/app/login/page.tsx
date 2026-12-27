"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Building2,
  Lock,
  Mail,
  Play,
  Plus,
} from "lucide-react";
import { HeartOsLogo } from "@/components/shared/HeartOsLogo";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import {
  ACTIVE_TENANT_KEY,
  loadTenants,
  type TenantWorkspace,
} from "@/lib/tenants";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [tenants, setTenants] = useState<TenantWorkspace[]>([]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setTenants(loadTenants());
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const cleaned = email.trim().toLowerCase();
    const match = tenants.find((t) => t.ownerEmail.toLowerCase() === cleaned);
    if (match) {
      try {
        window.localStorage.setItem(ACTIVE_TENANT_KEY, match.slug);
      } catch {
        // ignore
      }
      router.push(`/workspace/${match.slug}`);
      return;
    }
    if (tenants.length === 0) {
      setError("No restaurant workspace found yet. Click Get Started to create your first workspace.");
    } else {
      setError("We couldn't match that owner email to a local workspace. Pick one on the right or register a new restaurant.");
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1C1917]">
      <header className="border-b border-stone-200/80 bg-[#FAF9F6]/90">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 sm:px-6">
          <Link href="/">
            <HeartOsLogo size="md" />
          </Link>
          <div className="flex items-center gap-3">
            <ThemeToggle compact />
            <Link
              href="/live-demo"
              className="hidden text-sm font-semibold text-stone-600 hover:text-[#C85A32] sm:inline"
            >
              Explore Live Demo
            </Link>
            <Link
              href="/onboarding"
              className="rounded-full bg-[#1C1917] px-4 py-2 text-xs font-bold text-white hover:bg-[#C85A32]"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1040px] gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-20">
        {/* Login Card */}
        <div className="rounded-[28px] border border-stone-200 bg-white p-7 shadow-sm lg:col-span-6 sm:p-9">
          <p className="text-xs font-bold tracking-[0.14em] text-[#C85A32] uppercase">
            Owner Sign In
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-stone-900">
            Access your restaurant workspace
          </h1>
          <p className="mt-2 text-sm text-stone-500">
            Sign in with the owner email used during onboarding to open your isolated dashboard.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <label className="block">
              <span className="text-xs font-semibold text-stone-600">Work Email</span>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@yourrestaurant.com"
                  className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] py-3 pr-4 pl-10 text-sm outline-none focus:border-[#C85A32]"
                />
              </div>
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-stone-600">Password</span>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] py-3 pr-4 pl-10 text-sm outline-none focus:border-[#C85A32]"
                />
              </div>
            </label>

            {error && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1C1917] py-3.5 text-sm font-bold text-white transition hover:bg-[#C85A32]"
            >
              Sign In to Workspace
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-stone-500">
            New to HEARTOS?{" "}
            <Link href="/onboarding" className="font-bold text-[#C85A32] hover:underline">
              Create your restaurant workspace
            </Link>
          </p>
        </div>

        {/* Workspace Switcher & Sample Demo Card */}
        <div className="space-y-5 lg:col-span-6">
          <div className="rounded-[28px] border border-stone-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-stone-900">
                Your Workspaces
              </h2>
              <Link
                href="/onboarding"
                className="inline-flex items-center gap-1 rounded-full bg-[#FAF9F6] border border-stone-200 px-3 py-1 text-xs font-bold text-stone-700 hover:border-[#C85A32]"
              >
                <Plus className="h-3.5 w-3.5" /> New
              </Link>
            </div>

            {tenants.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-stone-300 bg-[#FAF9F6] p-6 text-center">
                <Building2 className="mx-auto h-7 w-7 text-stone-400" />
                <p className="mt-2 text-sm font-semibold text-stone-700">
                  No custom workspaces created yet
                </p>
                <p className="mt-1 text-xs text-stone-500">
                  Launch onboarding to spin up your own branded restaurant OS with isolated tables, menus, and QR codes.
                </p>
                <Link
                  href="/onboarding"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#C85A32] px-4 py-2 text-xs font-bold text-white"
                >
                  Start Onboarding <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <div className="mt-4 space-y-2.5">
                {tenants.map((t) => (
                  <Link
                    key={t.id}
                    href={`/workspace/${t.slug}`}
                    className="flex items-center justify-between rounded-2xl border border-stone-200 bg-[#FAF9F6] p-4 transition hover:border-[#C85A32] hover:bg-white"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold text-white"
                        style={{ backgroundColor: t.accentColor }}
                      >
                        {t.businessName[0]?.toUpperCase()}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-stone-900">{t.businessName}</p>
                        <p className="text-[11px] text-stone-500">
                          {t.businessType} · {t.branches.length} branch(es) · {t.tables.length} tables
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-stone-400" />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Dedicated Sample Demo Workspace Callout */}
          <div className="rounded-[28px] border border-amber-200 bg-amber-50/70 p-6">
            <span className="inline-flex rounded-full bg-amber-200/80 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-amber-950 uppercase">
              Sample Sandbox
            </span>
            <h3 className="mt-2 font-serif text-xl font-semibold text-stone-900">
              Just exploring HEARTOS?
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-stone-600">
              Jump into our pre-populated sample restaurant (<strong>Kesar &amp; Ember</strong>) to experience Guest QR ordering, Staff verification, KDS timers, and Manager analytics live.
            </p>
            <Link
              href="/live-demo"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#1C1917] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#C85A32]"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Explore Live Demo
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
