"use client";

import { useState } from "react";
import {
  Award,
  Bell,
  Clock,
  Gamepad2,
  Receipt,
  ShoppingBag,
  UtensilsCrossed,
  Wifi,
} from "lucide-react";
import { useRestaurant } from "@/context/RestaurantContext";
import { InterfaceSwitcher } from "@/components/shared/InterfaceSwitcher";
import { RestaurantLogo } from "@/components/shared/RestaurantLogo";
import { MenuView } from "@/components/guest/MenuView";
import { CartSheet } from "@/components/guest/CartSheet";
import { OrderTrackerView } from "@/components/guest/OrderTrackerView";
import { TriviaGameView } from "@/components/guest/TriviaGameView";
import { BillCheckoutView } from "@/components/guest/BillCheckoutView";
import {
  CallWaiterModal,
  LoyaltyModal,
  WifiModal,
} from "@/components/guest/GuestModals";
import { cn } from "@/lib/utils";

type GuestTab = "menu" | "cart" | "track" | "trivia" | "bill";

export function GuestApp({
  tableId = "T4",
  embedded = false,
}: {
  tableId?: string;
  embedded?: boolean;
}) {
  const { state } = useRestaurant();
  const [activeTab, setActiveTab] = useState<GuestTab>("menu");
  const [waiterOpen, setWaiterOpen] = useState(false);
  const [wifiOpen, setWifiOpen] = useState(false);
  const [loyaltyOpen, setLoyaltyOpen] = useState(false);

  const normalizedTableId = tableId.toUpperCase();
  const cartCount = (state.carts[normalizedTableId] ?? []).reduce(
    (sum, c) => sum + c.quantity,
    0
  );
  const liveOrderCount = state.orders.filter(
    (o) =>
      o.tableId === normalizedTableId &&
      o.status !== "Paid" &&
      o.status !== "Cancelled"
  ).length;

  const TABS: Array<{
    id: GuestTab;
    label: string;
    icon: typeof UtensilsCrossed;
    badge?: number;
  }> = [
    { id: "menu", label: "Menu", icon: UtensilsCrossed },
    { id: "cart", label: "Cart", icon: ShoppingBag, badge: cartCount },
    { id: "track", label: "Order", icon: Clock, badge: liveOrderCount },
    { id: "trivia", label: "Play", icon: Gamepad2 },
    { id: "bill", label: "Bill", icon: Receipt },
  ];

  return (
    <div
      className={cn(
        "min-h-screen bg-[#FAF9F6] text-[#1C1917]",
        embedded && "min-h-0 h-full overflow-y-auto"
      )}
    >
      {!embedded && <InterfaceSwitcher theme="light" compact />}

      {/* Mobile-First Restaurant Header */}
      <header
        className={cn(
          "z-30 border-b border-stone-200/80 bg-[#FAF9F6]/95 backdrop-blur-md",
          embedded ? "sticky top-0" : "sticky top-10"
        )}
      >
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <RestaurantLogo size="sm" />
            <span className="rounded-full bg-[#C85A32]/12 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#A94724]">
              {normalizedTableId}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setWifiOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-700 shadow-sm transition hover:border-[#C85A32] hover:text-[#C85A32]"
              aria-label="Restaurant WiFi"
              title="Guest WiFi"
            >
              <Wifi className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setLoyaltyOpen(true)}
              className="inline-flex h-9 items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 text-xs font-bold text-amber-800 shadow-sm transition hover:bg-amber-100"
              aria-label="Loyalty Rewards"
            >
              <Award className="h-3.5 w-3.5" />
              <span className="tabular-nums">{state.loyalty.points}</span>
            </button>
            <button
              type="button"
              onClick={() => setWaiterOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#1C1917] px-3 text-xs font-bold text-white shadow-sm transition hover:bg-[#C85A32]"
            >
              <Bell className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Call Waiter</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-3xl px-4 pt-4">
        {activeTab === "menu" && (
          <MenuView
            tableId={normalizedTableId}
            onOpenCart={() => setActiveTab("cart")}
          />
        )}
        {activeTab === "cart" && (
          <CartSheet
            tableId={normalizedTableId}
            onOrderPlaced={() => setActiveTab("track")}
            onBrowseMenu={() => setActiveTab("menu")}
          />
        )}
        {activeTab === "track" && (
          <OrderTrackerView
            tableId={normalizedTableId}
            onPlayTrivia={() => setActiveTab("trivia")}
            onOpenMenu={() => setActiveTab("menu")}
            onOpenBill={() => setActiveTab("bill")}
          />
        )}
        {activeTab === "trivia" && <TriviaGameView tableId={normalizedTableId} />}
        {activeTab === "bill" && (
          <BillCheckoutView
            tableId={normalizedTableId}
            onBrowseMenu={() => setActiveTab("menu")}
          />
        )}
      </main>

      {/* Sticky Bottom App Tab Bar */}
      <nav
        className={cn(
          "z-40 border-t border-stone-200/90 bg-white/95 backdrop-blur-lg",
          embedded ? "sticky bottom-0" : "fixed right-0 bottom-0 left-0"
        )}
      >
        <div className="mx-auto grid max-w-3xl grid-cols-5 px-2 py-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 transition",
                  active ? "text-[#C85A32]" : "text-stone-500 hover:text-stone-800"
                )}
              >
                <div className="relative">
                  <Icon className="h-5 w-5" />
                  {tab.badge !== undefined && tab.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C85A32] px-1 text-[10px] font-bold text-white tabular-nums">
                      {tab.badge}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-semibold">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      <CallWaiterModal
        open={waiterOpen}
        tableId={normalizedTableId}
        onClose={() => setWaiterOpen(false)}
      />
      <WifiModal open={wifiOpen} onClose={() => setWifiOpen(false)} />
      <LoyaltyModal open={loyaltyOpen} onClose={() => setLoyaltyOpen(false)} />
    </div>
  );
}
