"use client";

import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  Receipt,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Users,
  Wallet,
} from "lucide-react";
import { useRestaurant } from "@/context/RestaurantContext";
import { formatCurrency, formatTimeClock } from "@/lib/format";
import type { PaymentMethod, PaymentRecord } from "@/types/restaurant";
import { cn } from "@/lib/utils";

const REVIEW_TAGS = [
  "Food Quality",
  "Fast Service",
  "Ambience",
  "Smooth Checkout",
  "Cocktails",
  "Value",
];

export function BillCheckoutView({
  tableId,
  onBrowseMenu,
}: {
  tableId: string;
  onBrowseMenu: () => void;
}) {
  const { state, completePayment, submitReview, callWaiter } = useRestaurant();

  const [splitMode, setSplitMode] = useState<"Full" | "Equal" | "Custom">("Full");
  const [splitCount, setSplitCount] = useState(2);
  const [customAmounts, setCustomAmounts] = useState<number[]>([0, 0]);
  const [tipPercent, setTipPercent] = useState(10);
  const [applyLoyalty, setApplyLoyalty] = useState(false);
  const [method, setMethod] = useState<PaymentMethod>("UPI");
  const [upiId, setUpiId] = useState("aarav@okhdfcbank");
  const [processing, setProcessing] = useState(false);
  const [receipt, setReceipt] = useState<PaymentRecord | null>(null);

  // Review state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [guestName, setGuestName] = useState("Aarav S.");
  const [selectedTags, setSelectedTags] = useState<string[]>(["Food Quality", "Smooth Checkout"]);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const table = state.tables.find((t) => t.id === tableId);
  const unpaidOrders = state.orders.filter(
    (o) => o.tableId === tableId && o.status !== "Paid" && o.status !== "Cancelled"
  );
  const allItems = unpaidOrders.flatMap((o) => o.items);
  const subtotal = unpaidOrders.reduce((s, o) => s + o.subtotal, 0);
  const loyaltyDiscount = applyLoyalty ? Math.min(200, Math.floor(state.loyalty.points / 2)) : 0;
  const taxable = Math.max(0, subtotal - loyaltyDiscount);
  const tax = Math.round(taxable * state.restaurant.gstRate);
  const tip = Math.round((taxable * tipPercent) / 100);
  const grandTotal = taxable + tax + tip;

  const equalShare = Math.ceil(grandTotal / Math.max(1, splitCount));

  // Paid Receipt + 5-Star Review View
  if (receipt) {
    const toggleTag = (tag: string) => {
      setSelectedTags((prev) =>
        prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
      );
    };

    return (
      <div className="space-y-4 pb-28">
        <div className="overflow-hidden rounded-[28px] border border-emerald-200 bg-white shadow-sm">
          <div className="bg-gradient-to-br from-emerald-600 to-teal-700 p-6 text-center text-white">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
              <CheckCircle2 className="h-8 w-8 text-white" />
            </div>
            <h2 className="mt-3 font-serif text-2xl font-semibold">
              Payment Confirmed!
            </h2>
            <p className="mt-1 text-sm text-emerald-50">
              Receipt {receipt.receiptCode} • Paid via {receipt.method}
            </p>
            <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              +{receipt.loyaltyEarned} Ember Points added
            </p>
          </div>

          <div className="space-y-2.5 p-5 text-sm">
            <div className="flex justify-between text-stone-600">
              <span>Table &amp; Time</span>
              <span className="font-semibold text-stone-900">
                Table {receipt.tableNumber} • {formatTimeClock(receipt.paidAt)}
              </span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatCurrency(receipt.subtotal)}</span>
            </div>
            {receipt.discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Loyalty Credit</span>
                <span className="tabular-nums">−{formatCurrency(receipt.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-stone-600">
              <span>GST (5%)</span>
              <span className="tabular-nums">{formatCurrency(receipt.tax)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Tip ({receipt.tipPercent}%)</span>
              <span className="tabular-nums">{formatCurrency(receipt.tip)}</span>
            </div>
            <div className="flex justify-between border-t border-dashed border-stone-200 pt-3 text-base font-bold text-stone-900">
              <span>Total Settled</span>
              <span className="tabular-nums">{formatCurrency(receipt.total)}</span>
            </div>
            {receipt.splitMode !== "Full" && (
              <p className="rounded-xl bg-[#FAF9F6] px-3 py-2 text-center text-xs text-stone-600">
                Split {receipt.splitMode.toLowerCase()} across {receipt.splitCount} diners (
                {formatCurrency(Math.ceil(receipt.total / receipt.splitCount))} each)
              </p>
            )}
          </div>
        </div>

        {/* 5-Star Customer Review Card */}
        <div className="rounded-[28px] border border-stone-200 bg-white p-5 shadow-sm">
          {reviewSubmitted ? (
            <div className="py-6 text-center">
              <Sparkles className="mx-auto h-8 w-8 text-amber-500" />
              <h3 className="mt-2 font-serif text-xl font-semibold text-stone-900">
                Thank you for dining with us!
              </h3>
              <p className="mt-1 text-xs text-stone-500">
                Your {rating}-star review is now live on the Manager Insights dashboard.
              </p>
              <button
                type="button"
                onClick={onBrowseMenu}
                className="mt-4 rounded-full bg-[#1C1917] px-5 py-2.5 text-xs font-bold text-white"
              >
                Back to Menu
              </button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitReview({
                  tableNumber: receipt.tableNumber,
                  guestName: guestName.trim() || "Guest",
                  rating,
                  comment: comment.trim() || "Wonderful food and seamless QR dining experience!",
                  tags: selectedTags,
                  dishesOrdered: allItems.map((i) => i.name).slice(0, 3),
                });
                setReviewSubmitted(true);
              }}
            >
              <h3 className="font-serif text-xl font-semibold text-stone-900">
                How was your evening?
              </h3>
              <p className="text-xs text-stone-500">
                Your feedback goes straight to Chef Kabir &amp; the floor team.
              </p>

              <div className="my-4 flex justify-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 transition hover:scale-110"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className={cn(
                        "h-8 w-8",
                        star <= rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-stone-300"
                      )}
                    />
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {REVIEW_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-[11px] font-semibold transition",
                      selectedTags.includes(tag)
                        ? "border-[#C85A32] bg-[#C85A32]/10 text-[#A94724]"
                        : "border-stone-200 bg-white text-stone-600"
                    )}
                  >
                    {tag}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Your name"
                className="mt-3 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3.5 py-2 text-sm outline-none focus:border-[#C85A32]"
              />
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tell us about your favorite dish..."
                className="mt-2.5 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3.5 py-2.5 text-sm outline-none focus:border-[#C85A32]"
              />
              <button
                type="submit"
                className="mt-3 w-full rounded-2xl bg-[#C85A32] py-3 text-sm font-bold text-white hover:bg-[#A94724]"
              >
                Submit 5-Star Review
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // Empty unpaid check
  if (unpaidOrders.length === 0) {
    return (
      <div className="rounded-[28px] border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FAF9F6] text-[#C85A32]">
          <Receipt className="h-7 w-7" />
        </div>
        <h2 className="mt-4 font-serif text-2xl font-semibold text-stone-900">
          No open check for Table {tableId}
        </h2>
        <p className="mt-1.5 text-sm text-stone-500">
          All bills are settled! Order from the menu whenever you&apos;re ready for the next course.
        </p>
        <button
          type="button"
          onClick={onBrowseMenu}
          className="mt-6 rounded-full bg-[#C85A32] px-6 py-3 text-sm font-bold text-white"
        >
          Return to Menu
        </button>
      </div>
    );
  }

  const handlePay = () => {
    setProcessing(true);
    window.setTimeout(() => {
      const done = completePayment({
        tableId,
        tipPercent,
        discount: loyaltyDiscount,
        method,
        splitMode,
        splitCount: splitMode === "Full" ? 1 : splitCount,
      });
      setProcessing(false);
      if (done) setReceipt(done);
    }, 900);
  };

  const PAYMENT_METHODS: Array<{ id: PaymentMethod; label: string; sub: string; icon: typeof Smartphone }> = [
    { id: "UPI", label: "UPI", sub: "GPay, PhonePe, Paytm", icon: Smartphone },
    { id: "Card", label: "Card", sub: "Visa, Mastercard, RuPay", icon: CreditCard },
    { id: "Apple Pay / Wallet", label: "Wallet", sub: "Apple Pay & FastPay", icon: Wallet },
    { id: "Cash", label: "Cash", sub: "Pay server at table", icon: Banknote },
  ];

  const customTotal = customAmounts.slice(0, splitCount).reduce((a, b) => a + (b || 0), 0);

  return (
    <div className="space-y-4 pb-28">
      {/* Itemized Check */}
      <div className="rounded-[26px] border border-stone-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold tracking-wider text-stone-400 uppercase">
              Itemized Folio • Table {tableId}
            </p>
            <h2 className="font-serif text-2xl font-semibold text-stone-900">
              Your Table Bill
            </h2>
          </div>
          <button
            type="button"
            onClick={() => callWaiter(tableId, "Bill", "Requested physical folio copy")}
            className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-[11px] font-bold text-amber-800 hover:bg-amber-100"
          >
            Request Paper Bill
          </button>
        </div>

        <div className="mt-4 divide-y divide-stone-100">
          {allItems.map((item) => (
            <div key={item.id} className="flex items-start justify-between py-2.5 text-sm">
              <div className="pr-3">
                <p className="font-semibold text-stone-900">
                  {item.quantity}× {item.name}
                </p>
                <p className="text-[11px] text-stone-500">
                  {item.portion} • Ordered by {item.addedBy}
                </p>
              </div>
              <span className="shrink-0 font-semibold tabular-nums text-stone-800">
                {formatCurrency(item.unitPrice * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        {/* Loyalty Credit Toggle */}
        <button
          type="button"
          onClick={() => setApplyLoyalty((a) => !a)}
          className={cn(
            "mt-3 flex w-full items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left text-xs transition",
            applyLoyalty
              ? "border-emerald-400 bg-emerald-50 text-emerald-900"
              : "border-stone-200 bg-[#FAF9F6] text-stone-700"
          )}
        >
          <span className="flex items-center gap-2 font-semibold">
            <Sparkles className="h-4 w-4 text-amber-500" />
            Apply Ember Points ({state.loyalty.points} pts available)
          </span>
          <span className="font-bold">
            {applyLoyalty ? `−${formatCurrency(Math.min(200, Math.floor(state.loyalty.points / 2)))}` : "Apply"}
          </span>
        </button>

        {/* Totals */}
        <div className="mt-4 space-y-1.5 border-t border-stone-100 pt-3 text-sm">
          <div className="flex justify-between text-stone-600">
            <span>Subtotal</span>
            <span className="tabular-nums">{formatCurrency(subtotal)}</span>
          </div>
          {loyaltyDiscount > 0 && (
            <div className="flex justify-between text-emerald-700 font-medium">
              <span>Ember Loyalty Credit</span>
              <span className="tabular-nums">−{formatCurrency(loyaltyDiscount)}</span>
            </div>
          )}
          <div className="flex justify-between text-stone-600">
            <span>GST (5%)</span>
            <span className="tabular-nums">{formatCurrency(tax)}</span>
          </div>
          <div className="flex justify-between text-stone-600">
            <span>Tip ({tipPercent}%)</span>
            <span className="tabular-nums">{formatCurrency(tip)}</span>
          </div>
          <div className="flex justify-between border-t border-dashed border-stone-200 pt-2.5 text-lg font-bold text-stone-900">
            <span>Total Due</span>
            <span className="tabular-nums">{formatCurrency(grandTotal)}</span>
          </div>
        </div>
      </div>

      {/* Tip Selector (5%, 10%, 15%) */}
      <div className="rounded-[24px] border border-stone-200 bg-white p-4 shadow-sm">
        <p className="text-xs font-bold tracking-wider text-stone-500 uppercase">
          Add a Tip for the Team
        </p>
        <div className="mt-2.5 grid grid-cols-4 gap-2">
          {[0, 5, 10, 15].map((pct) => {
            const active = tipPercent === pct;
            return (
              <button
                key={pct}
                type="button"
                onClick={() => setTipPercent(pct)}
                className={cn(
                  "rounded-xl border py-2.5 text-center transition",
                  active
                    ? "border-[#C85A32] bg-[#C85A32] text-white shadow-sm"
                    : "border-stone-200 bg-[#FAF9F6] text-stone-800 hover:border-stone-300"
                )}
              >
                <p className="text-sm font-bold">{pct === 0 ? "None" : `${pct}%`}</p>
                {pct > 0 && (
                  <p className={cn("text-[10px] tabular-nums", active ? "text-white/85" : "text-stone-500")}>
                    {formatCurrency(Math.round((taxable * pct) / 100))}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Equal / Custom Bill Split */}
      <div className="rounded-[24px] border border-stone-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-stone-500 uppercase">
            <Users className="h-3.5 w-3.5" />
            Split Bill
          </p>
          <span className="text-[11px] font-medium text-stone-500">
            {(table?.diners?.length ?? 2)} diners at table
          </span>
        </div>

        <div className="mt-2.5 grid grid-cols-3 gap-2">
          {(["Full", "Equal", "Custom"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => {
                setSplitMode(mode);
                if (mode === "Custom") {
                  const base = Math.floor(grandTotal / splitCount);
                  setCustomAmounts(
                    Array.from({ length: splitCount }, (_, i) =>
                      i === 0 ? grandTotal - base * (splitCount - 1) : base
                    )
                  );
                }
              }}
              className={cn(
                "rounded-xl border py-2 text-xs font-bold transition",
                splitMode === mode
                  ? "border-[#1C1917] bg-[#1C1917] text-white"
                  : "border-stone-200 bg-[#FAF9F6] text-stone-700"
              )}
            >
              {mode === "Full" ? "Pay Full" : mode === "Equal" ? "Split Equal" : "Custom Split"}
            </button>
          ))}
        </div>

        {splitMode !== "Full" && (
          <div className="mt-3 rounded-2xl bg-[#FAF9F6] p-3 border border-stone-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-stone-700">Number of ways</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const next = Math.max(2, splitCount - 1);
                    setSplitCount(next);
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-stone-200 bg-white"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-5 text-center font-mono text-sm font-bold">{splitCount}</span>
                <button
                  type="button"
                  onClick={() => {
                    const next = Math.min(8, splitCount + 1);
                    setSplitCount(next);
                    setCustomAmounts((prev) =>
                      prev.length >= next ? prev : [...prev, ...Array(next - prev.length).fill(0)]
                    );
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-stone-200 bg-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {splitMode === "Equal" ? (
              <p className="mt-2.5 text-center text-sm font-bold text-[#C85A32] tabular-nums">
                {formatCurrency(equalShare)} per person × {splitCount}
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {Array.from({ length: splitCount }).map((_, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-stone-600">
                      {table?.diners[idx] ?? `Guest ${idx + 1}`}
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={customAmounts[idx] ?? 0}
                      onChange={(e) => {
                        const val = Number(e.target.value) || 0;
                        setCustomAmounts((prev) => {
                          const next = [...prev];
                          next[idx] = val;
                          return next;
                        });
                      }}
                      className="w-28 rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-right font-mono text-xs font-bold tabular-nums outline-none focus:border-[#C85A32]"
                    />
                  </div>
                ))}
                <p
                  className={cn(
                    "pt-1 text-right text-[11px] font-semibold tabular-nums",
                    customTotal === grandTotal ? "text-emerald-700" : "text-amber-700"
                  )}
                >
                  Allocated: {formatCurrency(customTotal)} / {formatCurrency(grandTotal)}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Payment Method */}
      <div className="rounded-[24px] border border-stone-200 bg-white p-4 shadow-sm">
        <p className="text-xs font-bold tracking-wider text-stone-500 uppercase">
          Payment Method
        </p>
        <div className="mt-2.5 grid grid-cols-2 gap-2.5">
          {PAYMENT_METHODS.map((pm) => {
            const Icon = pm.icon;
            const active = method === pm.id;
            return (
              <button
                key={pm.id}
                type="button"
                onClick={() => setMethod(pm.id)}
                className={cn(
                  "rounded-2xl border p-3 text-left transition",
                  active
                    ? "border-[#C85A32] bg-[#C85A32]/8 ring-1 ring-[#C85A32]/30"
                    : "border-stone-200 bg-[#FAF9F6]"
                )}
              >
                <Icon className={cn("h-4 w-4", active ? "text-[#C85A32]" : "text-stone-500")} />
                <p className="mt-1.5 text-sm font-bold text-stone-900">{pm.label}</p>
                <p className="text-[10px] text-stone-500">{pm.sub}</p>
              </button>
            );
          })}
        </div>

        {method === "UPI" && (
          <div className="mt-3 flex items-center gap-3 rounded-2xl border border-stone-200 bg-[#FAF9F6] p-3">
            <div className="qr-plate shrink-0 rounded-xl bg-white p-1.5 border border-stone-200">
              <QRCodeSVG
                value={`upi://pay?pa=kesarember@hdfcbank&pn=KesarEmber&am=${grandTotal}&cu=INR`}
                size={56}
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold tracking-wider text-stone-400 uppercase">
                Enter UPI ID or scan QR
              </p>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 font-mono text-xs outline-none focus:border-[#C85A32]"
              />
            </div>
          </div>
        )}

        <button
          type="button"
          disabled={processing}
          onClick={handlePay}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#C85A32] py-4 text-sm font-bold text-white shadow-lg shadow-[#C85A32]/25 transition hover:bg-[#A94724] disabled:opacity-60"
        >
          <ShieldCheck className="h-4 w-4" />
          {processing
            ? "Confirming payment..."
            : `Pay ${formatCurrency(splitMode === "Equal" ? equalShare : grandTotal)}${splitMode === "Equal" ? " (Your share)" : ""} via ${method}`}
        </button>
        <p className="mt-2 text-center text-[11px] text-stone-500">
          Completing payment automatically frees Table {tableId} and updates Staff &amp; Manager dashboards.
        </p>
      </div>
    </div>
  );
}
