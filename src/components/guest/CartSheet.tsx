"use client";

import Image from "next/image";
import { useState } from "react";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { useRestaurant } from "@/context/RestaurantContext";
import { formatCurrency, getSpiceLabel } from "@/lib/format";

export function CartSheet({
  tableId,
  onOrderPlaced,
  onBrowseMenu,
}: {
  tableId: string;
  onOrderPlaced: () => void;
  onBrowseMenu: () => void;
}) {
  const {
    state,
    updateCartQty,
    removeFromCart,
    addDinerToTable,
    placeOrder,
  } = useRestaurant();
  const [notes, setNotes] = useState("");
  const [newDinerName, setNewDinerName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const table = state.tables.find((t) => t.id === tableId);
  const items = state.carts[tableId] ?? [];
  const subtotal = items.reduce((s, c) => s + c.unitPrice * c.quantity, 0);
  const tax = Math.round(subtotal * state.restaurant.gstRate);
  const total = subtotal + tax;

  // Group items by diner name for Shared Table Cart feel
  const grouped = items.reduce<Record<string, typeof items>>((acc, item) => {
    const key = item.addedBy || "Guest";
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  const handlePlaceOrder = () => {
    if (items.length === 0) return;
    setSubmitting(true);
    window.setTimeout(() => {
      placeOrder(tableId, notes);
      setNotes("");
      setSubmitting(false);
      onOrderPlaced();
    }, 350);
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-[28px] border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FAF9F6] text-[#C85A32]">
          <ShoppingBag className="h-7 w-7" />
        </div>
        <h2 className="mt-4 font-serif text-2xl font-semibold text-stone-900">
          Your table cart is empty
        </h2>
        <p className="mt-1.5 max-w-xs text-sm text-stone-500">
          Add dishes from the menu—everyone at Table {tableId} shares this live cart together.
        </p>
        <button
          type="button"
          onClick={onBrowseMenu}
          className="mt-6 rounded-full bg-[#C85A32] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#A94724]"
        >
          Explore the Menu
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-28">
      {/* Shared Table Diners Header */}
      <div className="rounded-[24px] border border-stone-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#C85A32]" />
            <h2 className="font-serif text-lg font-semibold text-stone-900">
              Shared Cart • Table {tableId}
            </h2>
          </div>
          <span className="rounded-full bg-[#C85A32]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#A94724]">
            {items.reduce((s, i) => s + i.quantity, 0)} items
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {(table?.diners ?? ["You"]).map((d) => (
            <span
              key={d}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF9F6] px-3 py-1 text-xs font-semibold text-stone-700 border border-stone-200"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {d}
            </span>
          ))}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newDinerName.trim()) {
                addDinerToTable(tableId, newDinerName.trim());
                setNewDinerName("");
              }
            }}
            className="inline-flex items-center overflow-hidden rounded-full border border-stone-200 bg-[#FAF9F6]"
          >
            <input
              type="text"
              value={newDinerName}
              onChange={(e) => setNewDinerName(e.target.value)}
              placeholder="Invite diner..."
              className="w-24 bg-transparent px-3 py-1 text-xs outline-none"
            />
            <button
              type="submit"
              className="bg-stone-200/80 p-1.5 text-stone-700 hover:bg-stone-300"
              aria-label="Add guest to table"
            >
              <UserPlus className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>

      {/* Grouped Items by Diner */}
      <div className="space-y-3">
        {Object.entries(grouped).map(([diner, list]) => (
          <div
            key={diner}
            className="overflow-hidden rounded-[24px] border border-stone-200 bg-white shadow-sm"
          >
            <div className="flex items-center justify-between border-b border-stone-100 bg-[#FAF9F6]/80 px-4 py-2.5">
              <span className="text-xs font-bold text-stone-700">Added by {diner}</span>
              <span className="text-xs font-semibold tabular-nums text-stone-500">
                {formatCurrency(list.reduce((s, i) => s + i.unitPrice * i.quantity, 0))}
              </span>
            </div>
            <div className="divide-y divide-stone-100">
              {list.map((item) => (
                <div key={item.id} className="flex items-center gap-3 p-3.5">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                    <Image src={item.image} alt={item.name} fill className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-stone-900">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-stone-500">
                      {item.portion} • {getSpiceLabel(item.spicePreference)} • {item.station}
                    </p>
                    {item.addons.length > 0 && (
                      <p className="mt-0.5 text-[11px] text-[#A94724]">
                        + {item.addons.map((a) => a.label).join(", ")}
                      </p>
                    )}
                    {item.notes && (
                      <p className="mt-0.5 text-[11px] italic text-stone-500">
                        “{item.notes}”
                      </p>
                    )}
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-sm font-bold tabular-nums text-stone-900">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <div className="flex items-center rounded-xl border border-stone-200 bg-[#FAF9F6] p-0.5">
                          <button
                            type="button"
                            onClick={() => updateCartQty(tableId, item.id, -1)}
                            className="flex h-6 w-6 items-center justify-center rounded-lg hover:bg-white"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-6 text-center text-xs font-bold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(tableId, item.id, 1)}
                            className="flex h-6 w-6 items-center justify-center rounded-lg hover:bg-white"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(tableId, item.id)}
                          className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Special Instructions & Summary */}
      <div className="rounded-[24px] border border-stone-200 bg-white p-4 shadow-sm">
        <label className="block">
          <span className="text-xs font-bold tracking-wider text-stone-500 uppercase">
            Note for kitchen or waiter
          </span>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Bring starters first, serve naan piping hot..."
            className="mt-1.5 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3.5 py-2.5 text-sm outline-none focus:border-[#C85A32]"
          />
        </label>

        <div className="mt-4 space-y-2 border-t border-stone-100 pt-3 text-sm">
          <div className="flex justify-between text-stone-600">
            <span>Subtotal</span>
            <span className="tabular-nums">{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-stone-600">
            <span>GST (5%)</span>
            <span className="tabular-nums">{formatCurrency(tax)}</span>
          </div>
          <div className="flex justify-between border-t border-dashed border-stone-200 pt-2.5 text-base font-bold text-stone-900">
            <span>Estimated Total</span>
            <span className="tabular-nums">{formatCurrency(total)}</span>
          </div>
        </div>

        <button
          type="button"
          disabled={submitting}
          onClick={handlePlaceOrder}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#C85A32] py-4 text-sm font-bold text-white shadow-lg shadow-[#C85A32]/25 transition hover:bg-[#A94724] disabled:opacity-60"
        >
          {submitting ? (
            "Sending order to staff..."
          ) : (
            <>
              Place Order • {formatCurrency(total)}
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
        <p className="mt-2 text-center text-[11px] text-stone-500">
          Your server verifies the ticket and routes items directly to Tandoor, Curry &amp; Drinks.
        </p>
      </div>
    </div>
  );
}
