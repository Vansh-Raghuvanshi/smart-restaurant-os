export type TenantBusinessType =
  | "Independent Restaurant"
  | "Boutique Hotel"
  | "Café & Bakery"
  | "Fine Dining"
  | "Bar & Lounge"
  | "Cloud Kitchen / QSR";

export type PlanTier = "starter" | "growth" | "enterprise";

export interface TenantBranch {
  id: string;
  name: string;
  city: string;
  address: string;
}

export interface TenantTable {
  id: string;
  number: string;
  zone: string;
  capacity: number;
  branchId: string;
  status: "Available" | "Ordering" | "Eating" | "Bill Requested";
}

export interface TenantMenuItem {
  id: string;
  name: string;
  category: string;
  station: "Tandoor" | "Curry" | "Grill" | "Bar" | "Drinks" | "Cold Pass";
  price: number;
  isVeg: boolean;
  available: boolean;
}

export interface TenantStaff {
  id: string;
  name: string;
  role: "Owner" | "Manager" | "Captain" | "Waiter" | "Chef" | "Bartender";
  email: string;
  shift: "Morning" | "Evening" | "Full Day";
}

export interface TenantWorkspace {
  id: string;
  slug: string;
  ownerName: string;
  ownerEmail: string;
  businessName: string;
  tagline: string;
  businessType: TenantBusinessType;
  accentColor: string;
  currency: "INR" | "USD" | "EUR" | "GBP";
  taxRate: number;
  plan: PlanTier;
  wifiName: string;
  branches: TenantBranch[];
  tables: TenantTable[];
  menu: TenantMenuItem[];
  staff: TenantStaff[];
  createdAt: number;
}

export const CURRENCY_SYMBOL: Record<TenantWorkspace["currency"], string> = {
  INR: "₹",
  USD: "$",
  EUR: "€",
  GBP: "£",
};

export const TENANTS_STORAGE_KEY = "heartos_tenants_v1";
export const ACTIVE_TENANT_KEY = "heartos_active_tenant_slug_v1";

export function slugifyRestaurantName(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || "my-restaurant";
}

export function loadTenants(): TenantWorkspace[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(TENANTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as TenantWorkspace[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveTenants(tenants: TenantWorkspace[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(TENANTS_STORAGE_KEY, JSON.stringify(tenants));
  } catch {
    // ignore storage errors
  }
}

export function upsertTenant(workspace: TenantWorkspace): TenantWorkspace[] {
  const existing = loadTenants();
  const idx = existing.findIndex((t) => t.slug === workspace.slug);
  const next =
    idx >= 0
      ? existing.map((t, i) => (i === idx ? workspace : t))
      : [workspace, ...existing];
  saveTenants(next);
  try {
    window.localStorage.setItem(ACTIVE_TENANT_KEY, workspace.slug);
  } catch {
    // ignore
  }
  return next;
}

export function getTenantBySlug(slug: string): TenantWorkspace | null {
  const all = loadTenants();
  return all.find((t) => t.slug === slug) ?? null;
}

export function formatTenantPrice(
  amount: number,
  currency: TenantWorkspace["currency"]
): string {
  const sym = CURRENCY_SYMBOL[currency];
  const locale = currency === "INR" ? "en-IN" : "en-US";
  return `${sym}${Math.round(amount).toLocaleString(locale)}`;
}
