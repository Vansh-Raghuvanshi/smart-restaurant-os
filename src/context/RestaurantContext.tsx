"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createInitialState } from "@/data/seed";
import { playAlertSound } from "@/lib/audio";
import { getLoyaltyTier } from "@/lib/format";
import type {
  CartItem,
  MenuItem,
  Order,
  OrderItemStatus,
  OrderStatus,
  PaymentMethod,
  PaymentRecord,
  RestaurantState,
  Review,
  StaffMember,
  TableStatus,
  ToastMessage,
  WaiterCallType,
} from "@/types/restaurant";

const STORAGE_KEY = "hearthos_kesar_ember_v1";
const CHANNEL_NAME = "hearthos_sync_channel";

interface RestaurantContextValue {
  state: RestaurantState;
  hydrated: boolean;
  now: number;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastMessage, "id">) => void;

  // Cart actions
  addToCart: (tableId: string, item: Omit<CartItem, "id">) => void;
  updateCartQty: (tableId: string, cartItemId: string, delta: number) => void;
  removeFromCart: (tableId: string, cartItemId: string) => void;
  clearCart: (tableId: string) => void;
  addDinerToTable: (tableId: string, dinerName: string) => void;

  // Guest order & service actions
  placeOrder: (tableId: string, specialInstructions?: string) => Order | null;
  callWaiter: (tableId: string, type: WaiterCallType, note?: string) => void;
  redeemLoyaltyReward: (rewardId: string, cost: number, title: string) => boolean;
  awardLoyaltyPoints: (points: number, reason?: string) => void;
  completePayment: (params: {
    tableId: string;
    tipPercent: number;
    discount: number;
    method: PaymentMethod;
    splitMode: "Full" | "Equal" | "Custom";
    splitCount: number;
  }) => PaymentRecord | null;
  submitReview: (review: Omit<Review, "id" | "createdAt">) => void;

  // Staff actions
  verifyAndSendOrder: (orderId: string) => void;
  cancelOrder: (orderId: string) => void;
  markOrderServed: (orderId: string) => void;
  updateTableStatus: (tableId: string, status: TableStatus) => void;
  assignWaiterToTable: (tableId: string, waiterId: string) => void;
  acknowledgeCall: (callId: string) => void;
  resolveCall: (callId: string) => void;
  toggleSound: () => void;

  // KDS actions
  toggleOrderItemReady: (orderId: string, itemId: string) => void;
  markStationOrderReady: (orderId: string, station: "Tandoor" | "Curry" | "Drinks") => void;
  undoLastKdsAction: () => void;

  // Manager actions
  toggleMenuAvailability: (menuItemId: string) => void;
  updateMenuPrice: (menuItemId: string, fullPrice: number, halfPrice?: number) => void;
  addMenuItem: (item: Omit<MenuItem, "id">) => void;
  deleteMenuItem: (menuItemId: string) => void;
  updateStaffStatus: (staffId: string, status: StaffMember["status"]) => void;
  addStaffMember: (member: Omit<StaffMember, "id" | "tablesServed" | "avgRating">) => void;

  // Demo helper
  resetDemoState: () => void;
}

const RestaurantContext = createContext<RestaurantContextValue | null>(null);

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function recalcOrderStatusFromItems(items: Order["items"], currentStatus: OrderStatus): OrderStatus {
  if (currentStatus === "Pending" || currentStatus === "Paid" || currentStatus === "Cancelled" || currentStatus === "Served") {
    return currentStatus;
  }
  const allReady = items.length > 0 && items.every((i) => i.status === "Ready");
  if (allReady) return "Ready";
  const anyStarted = items.some((i) => i.status === "Preparing" || i.status === "Ready");
  if (anyStarted) return "Cooking";
  return "Verified";
}

export function RestaurantProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<RestaurantState>(() => createInitialState());
  const [hydrated, setHydrated] = useState(false);
  const [now, setNow] = useState<number>(() => createInitialState().lastUpdatedAt);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const channelRef = useRef<BroadcastChannel | null>(null);
  const soundEnabledRef = useRef(true);

  useEffect(() => {
    soundEnabledRef.current = state.soundEnabled;
  }, [state.soundEnabled]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, "id">) => {
      const id = uid("toast");
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  // Hydrate from localStorage & shift seed timestamps to real wall clock on first load
  useEffect(() => {
    const hydrateTimer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as RestaurantState;
          if (parsed && Array.isArray(parsed.menu) && Array.isArray(parsed.orders)) {
            setState(parsed);
          }
        } else {
          const fresh = createInitialState(Date.now());
          setState(fresh);
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
        }
      } catch {
        setState(createInitialState(Date.now()));
      }
      setNow(Date.now());
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(hydrateTimer);
  }, []);

  // Live 1-second clock for timers across Guest, Staff, KDS, Manager
  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  // Cross-tab real-time synchronization via BroadcastChannel + storage event
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const channel = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = channel;
      channel.onmessage = (event: MessageEvent<{ state?: RestaurantState; toast?: Omit<ToastMessage, "id">; sound?: "new-order" | "waiter-call" | "kitchen-ready" | "payment" }>) => {
        if (event.data?.state) {
          setState(event.data.state);
        }
        if (event.data?.toast) {
          pushToast(event.data.toast);
        }
        if (event.data?.sound && soundEnabledRef.current) {
          playAlertSound(event.data.sound);
        }
      };
      return () => {
        channel.close();
        channelRef.current = null;
      };
    } catch {
      return undefined;
    }
  }, [pushToast]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as RestaurantState;
          if (parsed && Array.isArray(parsed.orders)) {
            setState(parsed);
          }
        } catch {
          // ignore malformed storage
        }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const commitState = useCallback(
    (
      updater: (prev: RestaurantState) => RestaurantState,
      meta?: {
        toast?: Omit<ToastMessage, "id">;
        sound?: "new-order" | "waiter-call" | "kitchen-ready" | "payment";
      }
    ) => {
      setState((prev) => {
        const next: RestaurantState = {
          ...updater(prev),
          lastUpdatedAt: Date.now(),
        };
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore storage quota errors
        }
        try {
          channelRef.current?.postMessage({
            state: next,
            toast: meta?.toast,
            sound: meta?.sound,
          });
        } catch {
          // ignore broadcast failure
        }
        if (meta?.toast) {
          // Schedule toast safely outside state updater
          window.setTimeout(() => pushToast(meta.toast!), 0);
        }
        if (meta?.sound && prev.soundEnabled) {
          window.setTimeout(() => playAlertSound(meta.sound!), 0);
        }
        return next;
      });
    },
    [pushToast]
  );

  // --- Cart ---
  const addToCart = useCallback(
    (tableId: string, item: Omit<CartItem, "id">) => {
      commitState(
        (prev) => {
          const existingList = prev.carts[tableId] ?? [];
          const addonKey = item.addons
            .map((a) => a.id)
            .sort()
            .join(",");
          const matchIdx = existingList.findIndex(
            (c) =>
              c.menuItemId === item.menuItemId &&
              c.portion === item.portion &&
              c.spicePreference === item.spicePreference &&
              c.addedBy === item.addedBy &&
              (c.notes ?? "") === (item.notes ?? "") &&
              c.addons
                .map((a) => a.id)
                .sort()
                .join(",") === addonKey
          );
          let nextList: CartItem[];
          if (matchIdx >= 0) {
            nextList = existingList.map((c, i) =>
              i === matchIdx ? { ...c, quantity: c.quantity + item.quantity } : c
            );
          } else {
            nextList = [...existingList, { ...item, id: uid("cart") }];
          }
          return {
            ...prev,
            carts: { ...prev.carts, [tableId]: nextList },
            tables: prev.tables.map((t) =>
              t.id === tableId && t.status === "Available"
                ? { ...t, status: "Ordering", seatedAt: Date.now(), currentGuests: Math.max(t.currentGuests, 2) }
                : t
            ),
          };
        },
        {
          toast: {
            title: "Added to shared cart",
            description: `${item.quantity}× ${item.name} (${item.portion})`,
            tone: "success",
          },
        }
      );
    },
    [commitState]
  );

  const updateCartQty = useCallback(
    (tableId: string, cartItemId: string, delta: number) => {
      commitState((prev) => {
        const list = prev.carts[tableId] ?? [];
        const nextList = list
          .map((c) => (c.id === cartItemId ? { ...c, quantity: c.quantity + delta } : c))
          .filter((c) => c.quantity > 0);
        return {
          ...prev,
          carts: { ...prev.carts, [tableId]: nextList },
        };
      });
    },
    [commitState]
  );

  const removeFromCart = useCallback(
    (tableId: string, cartItemId: string) => {
      commitState((prev) => ({
        ...prev,
        carts: {
          ...prev.carts,
          [tableId]: (prev.carts[tableId] ?? []).filter((c) => c.id !== cartItemId),
        },
      }));
    },
    [commitState]
  );

  const clearCart = useCallback(
    (tableId: string) => {
      commitState((prev) => ({
        ...prev,
        carts: { ...prev.carts, [tableId]: [] },
      }));
    },
    [commitState]
  );

  const addDinerToTable = useCallback(
    (tableId: string, dinerName: string) => {
      const cleaned = dinerName.trim();
      if (!cleaned) return;
      commitState((prev) => ({
        ...prev,
        tables: prev.tables.map((t) =>
          t.id === tableId && !t.diners.includes(cleaned)
            ? { ...t, diners: [...t.diners, cleaned], currentGuests: Math.max(t.currentGuests, t.diners.length + 1) }
            : t
        ),
      }));
    },
    [commitState]
  );

  // --- Guest Order & Actions ---
  const placeOrder = useCallback(
    (tableId: string, specialInstructions?: string): Order | null => {
      let createdOrder: Order | null = null;
      commitState(
        (prev) => {
          const cartItems = prev.carts[tableId] ?? [];
          if (cartItems.length === 0) return prev;
          const table = prev.tables.find((t) => t.id === tableId);
          const waiter = prev.staff.find((s) => s.id === table?.assignedWaiterId);
          const ts = Date.now();
          const subtotal = cartItems.reduce((sum, c) => sum + c.unitPrice * c.quantity, 0);
          const tax = Math.round(subtotal * prev.restaurant.gstRate);
          const maxPrep = Math.max(...cartItems.map((c) => c.prepTimeMins), 12);
          const nextNum = 1043 + prev.orders.length;

          const newOrder: Order = {
            id: uid("ord"),
            orderNumber: `#KE-${nextNum}`,
            tableId,
            tableNumber: table?.number ?? tableId,
            status: "Pending",
            createdAt: ts,
            estimatedReadyAt: ts + maxPrep * 60 * 1000,
            subtotal,
            tax,
            discount: 0,
            tip: 0,
            total: subtotal + tax,
            waiterName: waiter?.name ?? "Aarav Mehta",
            specialInstructions: specialInstructions?.trim() || undefined,
            items: cartItems.map((c) => ({
              id: uid("oi"),
              menuItemId: c.menuItemId,
              name: c.name,
              image: c.image,
              station: c.station,
              portion: c.portion,
              spicePreference: c.spicePreference,
              addons: c.addons,
              unitPrice: c.unitPrice,
              quantity: c.quantity,
              notes: c.notes,
              addedBy: c.addedBy,
              prepTimeMins: c.prepTimeMins,
              status: "Queued",
            })),
          };
          createdOrder = newOrder;

          return {
            ...prev,
            orders: [newOrder, ...prev.orders],
            carts: { ...prev.carts, [tableId]: [] },
            tables: prev.tables.map((t) =>
              t.id === tableId
                ? {
                    ...t,
                    status: "Ordering",
                    seatedAt: t.seatedAt ?? ts,
                    currentGuests: Math.max(t.currentGuests, t.diners.length),
                  }
                : t
            ),
          };
        },
        {
          toast: {
            title: "Order sent to floor staff",
            description: `Table ${tableId} awaiting verification`,
            tone: "info",
          },
          sound: "new-order",
        }
      );
      return createdOrder;
    },
    [commitState]
  );

  const callWaiter = useCallback(
    (tableId: string, type: WaiterCallType, note?: string) => {
      commitState(
        (prev) => {
          const table = prev.tables.find((t) => t.id === tableId);
          const nextStatus: TableStatus =
            type === "Bill" ? "Bill Requested" : "Help Needed";
          const newCall = {
            id: uid("wc"),
            tableId,
            tableNumber: table?.number ?? tableId,
            type,
            note: note?.trim() || undefined,
            createdAt: Date.now(),
            status: "Open" as const,
            assignedWaiterId: table?.assignedWaiterId ?? "s-aarav",
          };
          return {
            ...prev,
            waiterCalls: [newCall, ...prev.waiterCalls],
            tables: prev.tables.map((t) =>
              t.id === tableId ? { ...t, status: nextStatus } : t
            ),
          };
        },
        {
          toast: {
            title: `${type} requested • ${tableId}`,
            description: note?.trim() || "Staff notified on floor dashboard",
            tone: "urgent",
          },
          sound: "waiter-call",
        }
      );
    },
    [commitState]
  );

  const redeemLoyaltyReward = useCallback(
    (rewardId: string, cost: number, title: string): boolean => {
      let ok = false;
      commitState(
        (prev) => {
          if (prev.loyalty.points < cost) return prev;
          ok = true;
          const remaining = prev.loyalty.points - cost;
          return {
            ...prev,
            loyalty: {
              ...prev.loyalty,
              points: remaining,
              tier: getLoyaltyTier(prev.loyalty.lifetimePoints),
              redeemedRewardIds: [...prev.loyalty.redeemedRewardIds, rewardId],
            },
          };
        },
        {
          toast: {
            title: `Unlocked: ${title}`,
            description: `Applied to your rewards wallet (-${cost} pts)`,
            tone: "success",
          },
        }
      );
      return ok;
    },
    [commitState]
  );

  const awardLoyaltyPoints = useCallback(
    (points: number, reason?: string) => {
      commitState(
        (prev) => {
          const nextLife = prev.loyalty.lifetimePoints + points;
          return {
            ...prev,
            loyalty: {
              ...prev.loyalty,
              points: prev.loyalty.points + points,
              lifetimePoints: nextLife,
              tier: getLoyaltyTier(nextLife),
            },
          };
        },
        reason
          ? {
              toast: {
                title: `+${points} Ember Points earned`,
                description: reason,
                tone: "success",
              },
            }
          : undefined
      );
    },
    [commitState]
  );

  const completePayment = useCallback(
    (params: {
      tableId: string;
      tipPercent: number;
      discount: number;
      method: PaymentMethod;
      splitMode: "Full" | "Equal" | "Custom";
      splitCount: number;
    }): PaymentRecord | null => {
      let receipt: PaymentRecord | null = null;
      commitState(
        (prev) => {
          const unpaidOrders = prev.orders.filter(
            (o) => o.tableId === params.tableId && o.status !== "Paid" && o.status !== "Cancelled"
          );
          if (unpaidOrders.length === 0) return prev;

          const subtotal = unpaidOrders.reduce((s, o) => s + o.subtotal, 0);
          const discount = Math.min(params.discount, subtotal);
          const taxable = Math.max(0, subtotal - discount);
          const tax = Math.round(taxable * prev.restaurant.gstRate);
          const tip = Math.round((taxable * params.tipPercent) / 100);
          const total = taxable + tax + tip;
          const loyaltyEarned = Math.round(taxable / 10);
          const table = prev.tables.find((t) => t.id === params.tableId);
          const ts = Date.now();
          const receiptCode = `KE-RCPT-${Math.floor(1000 + (ts % 9000))}`;

          receipt = {
            id: uid("pay"),
            orderIds: unpaidOrders.map((o) => o.id),
            tableId: params.tableId,
            tableNumber: table?.number ?? params.tableId,
            subtotal,
            tax,
            discount,
            tip,
            tipPercent: params.tipPercent,
            total,
            splitMode: params.splitMode,
            splitCount: params.splitCount,
            method: params.method,
            paidAt: ts,
            loyaltyEarned,
            receiptCode,
          };

          const paidIds = new Set(unpaidOrders.map((o) => o.id));
          const turnaround = table?.seatedAt
            ? Math.max(15, Math.min(95, Math.round((ts - table.seatedAt) / 60000)))
            : 45;
          const nextLife = prev.loyalty.lifetimePoints + loyaltyEarned;

          const lastHourIdx = prev.hourlySales.length - 1;
          const updatedHourly = prev.hourlySales.map((h, i) =>
            i === lastHourIdx
              ? { ...h, revenue: h.revenue + total, orders: h.orders + unpaidOrders.length }
              : h
          );

          return {
            ...prev,
            orders: prev.orders.map((o) =>
              paidIds.has(o.id)
                ? {
                    ...o,
                    status: "Paid",
                    paidAt: ts,
                    discount: o.id === unpaidOrders[0].id ? discount : 0,
                    tip: o.id === unpaidOrders[0].id ? tip : 0,
                    total:
                      o.id === unpaidOrders[0].id
                        ? o.subtotal + o.tax + tip - discount
                        : o.total,
                  }
                : o
            ),
            payments: [receipt, ...prev.payments],
            waiterCalls: prev.waiterCalls.map((c) =>
              c.tableId === params.tableId && c.status !== "Resolved"
                ? { ...c, status: "Resolved" }
                : c
            ),
            tables: prev.tables.map((t) =>
              t.id === params.tableId
                ? { ...t, status: "Available", seatedAt: undefined, currentGuests: 0 }
                : t
            ),
            loyalty: {
              ...prev.loyalty,
              points: prev.loyalty.points + loyaltyEarned,
              lifetimePoints: nextLife,
              tier: getLoyaltyTier(nextLife),
            },
            turnaroundSamplesMins: [...prev.turnaroundSamplesMins, turnaround],
            hourlySales: updatedHourly,
          };
        },
        {
          toast: {
            title: `Payment settled • ${params.tableId}`,
            description: `Confirmed via ${params.method}. Table reset to Available.`,
            tone: "success",
          },
          sound: "payment",
        }
      );
      return receipt;
    },
    [commitState]
  );

  const submitReview = useCallback(
    (review: Omit<Review, "id" | "createdAt">) => {
      commitState(
        (prev) => ({
          ...prev,
          reviews: [{ ...review, id: uid("rev"), createdAt: Date.now() }, ...prev.reviews],
        }),
        {
          toast: {
            title: "Thank you for your review!",
            description: `${review.rating}★ rating synced to Manager Insights`,
            tone: "success",
          },
        }
      );
    },
    [commitState]
  );

  // --- Staff Actions ---
  const verifyAndSendOrder = useCallback(
    (orderId: string) => {
      commitState(
        (prev) => {
          const order = prev.orders.find((o) => o.id === orderId);
          if (!order) return prev;
          const ts = Date.now();
          const maxPrep = Math.max(...order.items.map((i) => i.prepTimeMins), 12);
          return {
            ...prev,
            orders: prev.orders.map((o) =>
              o.id === orderId
                ? {
                    ...o,
                    status: "Cooking",
                    verifiedAt: ts,
                    estimatedReadyAt: ts + maxPrep * 60 * 1000,
                    items: o.items.map((i) => ({ ...i, status: "Preparing" as OrderItemStatus })),
                  }
                : o
            ),
            tables: prev.tables.map((t) =>
              t.id === order.tableId ? { ...t, status: "Eating" } : t
            ),
          };
        },
        {
          toast: {
            title: "Sent to Kitchen Display",
            description: "Dishes auto-routed to Tandoor, Curry & Drinks",
            tone: "success",
          },
          sound: "kitchen-ready",
        }
      );
    },
    [commitState]
  );

  const cancelOrder = useCallback(
    (orderId: string) => {
      commitState(
        (prev) => ({
          ...prev,
          orders: prev.orders.map((o) =>
            o.id === orderId ? { ...o, status: "Cancelled" } : o
          ),
        }),
        {
          toast: {
            title: "Order declined",
            description: "Removed from active queue",
            tone: "warning",
          },
        }
      );
    },
    [commitState]
  );

  const markOrderServed = useCallback(
    (orderId: string) => {
      commitState(
        (prev) => {
          const order = prev.orders.find((o) => o.id === orderId);
          if (!order) return prev;
          return {
            ...prev,
            orders: prev.orders.map((o) =>
              o.id === orderId ? { ...o, status: "Served", servedAt: Date.now() } : o
            ),
            tables: prev.tables.map((t) =>
              t.id === order.tableId ? { ...t, status: "Eating" } : t
            ),
          };
        },
        {
          toast: {
            title: "Order marked Served",
            description: "Delivered to guest table",
            tone: "success",
          },
        }
      );
    },
    [commitState]
  );

  const updateTableStatus = useCallback(
    (tableId: string, status: TableStatus) => {
      commitState((prev) => ({
        ...prev,
        tables: prev.tables.map((t) =>
          t.id === tableId
            ? {
                ...t,
                status,
                seatedAt: status === "Available" ? undefined : t.seatedAt ?? Date.now(),
                currentGuests: status === "Available" ? 0 : Math.max(t.currentGuests, 2),
              }
            : t
        ),
      }));
    },
    [commitState]
  );

  const assignWaiterToTable = useCallback(
    (tableId: string, waiterId: string) => {
      commitState((prev) => {
        const waiter = prev.staff.find((s) => s.id === waiterId);
        return {
          ...prev,
          tables: prev.tables.map((t) =>
            t.id === tableId ? { ...t, assignedWaiterId: waiterId } : t
          ),
          orders: prev.orders.map((o) =>
            o.tableId === tableId && o.status !== "Paid"
              ? { ...o, waiterName: waiter?.name ?? o.waiterName }
              : o
          ),
        };
      });
    },
    [commitState]
  );

  const acknowledgeCall = useCallback(
    (callId: string) => {
      commitState((prev) => ({
        ...prev,
        waiterCalls: prev.waiterCalls.map((c) =>
          c.id === callId ? { ...c, status: "Acknowledged" } : c
        ),
      }));
    },
    [commitState]
  );

  const resolveCall = useCallback(
    (callId: string) => {
      commitState(
        (prev) => {
          const call = prev.waiterCalls.find((c) => c.id === callId);
          const remainingForTable = prev.waiterCalls.filter(
            (c) => c.tableId === call?.tableId && c.id !== callId && c.status !== "Resolved"
          );
          return {
            ...prev,
            waiterCalls: prev.waiterCalls.map((c) =>
              c.id === callId ? { ...c, status: "Resolved" } : c
            ),
            tables: prev.tables.map((t) =>
              t.id === call?.tableId && remainingForTable.length === 0 && t.status === "Help Needed"
                ? { ...t, status: "Eating" }
                : t
            ),
          };
        },
        {
          toast: {
            title: "Request resolved",
            description: "Table status updated",
            tone: "success",
          },
        }
      );
    },
    [commitState]
  );

  const toggleSound = useCallback(() => {
    commitState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, [commitState]);

  // --- KDS Actions ---
  const toggleOrderItemReady = useCallback(
    (orderId: string, itemId: string) => {
      let becameAllReady = false;
      let orderLabel = "";
      let itemLabel = "";
      let nextItemStatus: OrderItemStatus = "Ready";

      commitState(
        (prev) => {
          const order = prev.orders.find((o) => o.id === orderId);
          if (!order) return prev;
          const item = order.items.find((i) => i.id === itemId);
          if (!item) return prev;

          orderLabel = order.tableNumber;
          itemLabel = item.name;
          nextItemStatus = item.status === "Ready" ? "Preparing" : "Ready";

          const updatedItems = order.items.map((i) =>
            i.id === itemId
              ? {
                  ...i,
                  status: nextItemStatus,
                  readyAt: nextItemStatus === "Ready" ? Date.now() : undefined,
                }
              : i
          );
          const nextOrderStatus = recalcOrderStatusFromItems(updatedItems, order.status);
          becameAllReady = nextOrderStatus === "Ready" && order.status !== "Ready";

          const undoEntry = {
            id: uid("undo"),
            orderId,
            itemId,
            previousStatus: item.status,
            previousOrderStatus: order.status,
            label: `${order.tableNumber} • ${item.name}`,
            timestamp: Date.now(),
          };

          return {
            ...prev,
            undoStack: [undoEntry, ...prev.undoStack].slice(0, 15),
            orders: prev.orders.map((o) =>
              o.id === orderId
                ? {
                    ...o,
                    items: updatedItems,
                    status: nextOrderStatus,
                    readyAt: nextOrderStatus === "Ready" ? Date.now() : o.readyAt,
                  }
                : o
            ),
          };
        },
        becameAllReady
          ? {
              toast: {
                title: `Order Ready • ${orderLabel}`,
                description: `All dishes prepared for ${orderLabel}`,
                tone: "success",
              },
              sound: "kitchen-ready",
            }
          : {
              toast: {
                title: nextItemStatus === "Ready" ? `Ready: ${itemLabel}` : `Reopened: ${itemLabel}`,
                description: `Table ${orderLabel}`,
                tone: nextItemStatus === "Ready" ? "success" : "info",
              },
            }
      );
    },
    [commitState]
  );

  const markStationOrderReady = useCallback(
    (orderId: string, station: "Tandoor" | "Curry" | "Drinks") => {
      commitState(
        (prev) => {
          const order = prev.orders.find((o) => o.id === orderId);
          if (!order) return prev;
          const ts = Date.now();
          const updatedItems = order.items.map((i) =>
            i.station === station ? { ...i, status: "Ready" as OrderItemStatus, readyAt: ts } : i
          );
          const nextOrderStatus = recalcOrderStatusFromItems(updatedItems, order.status);
          return {
            ...prev,
            orders: prev.orders.map((o) =>
              o.id === orderId
                ? {
                    ...o,
                    items: updatedItems,
                    status: nextOrderStatus,
                    readyAt: nextOrderStatus === "Ready" ? ts : o.readyAt,
                  }
                : o
            ),
          };
        },
        {
          toast: {
            title: `${station} station cleared`,
            description: "Ticket items bumped to Ready",
            tone: "success",
          },
          sound: "kitchen-ready",
        }
      );
    },
    [commitState]
  );

  const undoLastKdsAction = useCallback(() => {
    commitState(
      (prev) => {
        const [latest, ...rest] = prev.undoStack;
        if (!latest) return prev;
        return {
          ...prev,
          undoStack: rest,
          orders: prev.orders.map((o) => {
            if (o.id !== latest.orderId) return o;
            const nextItems = o.items.map((i) =>
              i.id === latest.itemId ? { ...i, status: latest.previousStatus } : i
            );
            return {
              ...o,
              items: nextItems,
              status: latest.previousOrderStatus,
            };
          }),
        };
      },
      {
        toast: {
          title: "KDS action undone",
          description: "Dish restored to previous state",
          tone: "info",
        },
      }
    );
  }, [commitState]);

  // --- Manager Actions ---
  const toggleMenuAvailability = useCallback(
    (menuItemId: string) => {
      commitState((prev) => ({
        ...prev,
        menu: prev.menu.map((m) =>
          m.id === menuItemId ? { ...m, available: !m.available } : m
        ),
      }));
    },
    [commitState]
  );

  const updateMenuPrice = useCallback(
    (menuItemId: string, fullPrice: number, halfPrice?: number) => {
      commitState(
        (prev) => ({
          ...prev,
          menu: prev.menu.map((m) =>
            m.id === menuItemId ? { ...m, fullPrice, halfPrice } : m
          ),
        }),
        {
          toast: {
            title: "Menu price updated",
            description: "Synced live to Guest QR menus",
            tone: "success",
          },
        }
      );
    },
    [commitState]
  );

  const addMenuItem = useCallback(
    (item: Omit<MenuItem, "id">) => {
      commitState(
        (prev) => ({
          ...prev,
          menu: [{ ...item, id: uid("m") }, ...prev.menu],
        }),
        {
          toast: {
            title: `Added ${item.name}`,
            description: `Routed to ${item.station} station`,
            tone: "success",
          },
        }
      );
    },
    [commitState]
  );

  const deleteMenuItem = useCallback(
    (menuItemId: string) => {
      commitState((prev) => ({
        ...prev,
        menu: prev.menu.filter((m) => m.id !== menuItemId),
      }));
    },
    [commitState]
  );

  const updateStaffStatus = useCallback(
    (staffId: string, status: StaffMember["status"]) => {
      commitState((prev) => ({
        ...prev,
        staff: prev.staff.map((s) => (s.id === staffId ? { ...s, status } : s)),
      }));
    },
    [commitState]
  );

  const addStaffMember = useCallback(
    (member: Omit<StaffMember, "id" | "tablesServed" | "avgRating">) => {
      commitState(
        (prev) => ({
          ...prev,
          staff: [
            ...prev.staff,
            { ...member, id: uid("s"), tablesServed: 0, avgRating: 5.0 },
          ],
        }),
        {
          toast: {
            title: `${member.name} added to roster`,
            description: `${member.role} • ${member.shift} shift`,
            tone: "success",
          },
        }
      );
    },
    [commitState]
  );

  const resetDemoState = useCallback(() => {
    const fresh = createInitialState(Date.now());
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      channelRef.current?.postMessage({ state: fresh });
    } catch {
      // ignore
    }
    pushToast({
      title: "Demo state reset",
      description: "Fresh live restaurant shift loaded",
      tone: "info",
    });
  }, [pushToast]);

  const value = useMemo<RestaurantContextValue>(
    () => ({
      state,
      hydrated,
      now,
      toasts,
      dismissToast,
      pushToast,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      addDinerToTable,
      placeOrder,
      callWaiter,
      redeemLoyaltyReward,
      awardLoyaltyPoints,
      completePayment,
      submitReview,
      verifyAndSendOrder,
      cancelOrder,
      markOrderServed,
      updateTableStatus,
      assignWaiterToTable,
      acknowledgeCall,
      resolveCall,
      toggleSound,
      toggleOrderItemReady,
      markStationOrderReady,
      undoLastKdsAction,
      toggleMenuAvailability,
      updateMenuPrice,
      addMenuItem,
      deleteMenuItem,
      updateStaffStatus,
      addStaffMember,
      resetDemoState,
    }),
    [
      state,
      hydrated,
      now,
      toasts,
      dismissToast,
      pushToast,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      addDinerToTable,
      placeOrder,
      callWaiter,
      redeemLoyaltyReward,
      awardLoyaltyPoints,
      completePayment,
      submitReview,
      verifyAndSendOrder,
      cancelOrder,
      markOrderServed,
      updateTableStatus,
      assignWaiterToTable,
      acknowledgeCall,
      resolveCall,
      toggleSound,
      toggleOrderItemReady,
      markStationOrderReady,
      undoLastKdsAction,
      toggleMenuAvailability,
      updateMenuPrice,
      addMenuItem,
      deleteMenuItem,
      updateStaffStatus,
      addStaffMember,
      resetDemoState,
    ]
  );

  return (
    <RestaurantContext.Provider value={value}>{children}</RestaurantContext.Provider>
  );
}

export function useRestaurant(): RestaurantContextValue {
  const ctx = useContext(RestaurantContext);
  if (!ctx) {
    throw new Error("useRestaurant must be used inside RestaurantProvider");
  }
  return ctx;
}
