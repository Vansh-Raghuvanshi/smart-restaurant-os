"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChefHat,
  Clock,
  Flame,
  Info,
  Minus,
  Plus,
  Search,
  Sparkles,
  UserPlus,
  X,
} from "lucide-react";
import { useRestaurant } from "@/context/RestaurantContext";
import { formatCurrency, getSpiceLabel } from "@/lib/format";
import type {
  MenuAddon,
  MenuCategory,
  MenuItem,
  PortionSize,
  SpiceLevel,
} from "@/types/restaurant";
import { cn } from "@/lib/utils";

const CATEGORIES: Array<"All" | MenuCategory> = [
  "All",
  "Starters",
  "Tandoor",
  "Curries",
  "Biryani & Breads",
  "Drinks",
  "Desserts",
];

function VegMark({ isVeg }: { isVeg: boolean }) {
  return (
    <span
      title={isVeg ? "Vegetarian" : "Non-Vegetarian"}
      className={cn(
        "inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border-[1.5px] bg-white",
        isVeg ? "border-emerald-600" : "border-red-600"
      )}
    >
      <span
        className={cn(
          "h-2 w-2 rounded-full",
          isVeg ? "bg-emerald-600" : "bg-red-600"
        )}
      />
    </span>
  );
}

function SpiceFlames({ level }: { level: SpiceLevel }) {
  if (level === 0) {
    return <span className="text-[11px] font-medium text-stone-400">Mild</span>;
  }
  return (
    <span className="inline-flex items-center gap-0.5" title={getSpiceLabel(level)}>
      {Array.from({ length: level }).map((_, i) => (
        <Flame key={i} className="h-3 w-3 fill-[#C85A32] text-[#C85A32]" />
      ))}
    </span>
  );
}

export function MenuView({
  tableId,
  onOpenCart,
}: {
  tableId: string;
  onOpenCart: () => void;
}) {
  const { state, addToCart, addDinerToTable } = useRestaurant();
  const [category, setCategory] = useState<"All" | MenuCategory>("All");
  const [search, setSearch] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const [chefOnly, setChefOnly] = useState(false);
  const [selectedDish, setSelectedDish] = useState<MenuItem | null>(null);

  const table = state.tables.find((t) => t.id === tableId);
  const cartCount = (state.carts[tableId] ?? []).reduce((s, c) => s + c.quantity, 0);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.menu.filter((item) => {
      if (category !== "All" && item.category !== category) return false;
      if (vegOnly && !item.isVeg) return false;
      if (chefOnly && !item.isChefSpecial) return false;
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q) &&
        !item.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [state.menu, category, search, vegOnly, chefOnly]);

  const handleQuickAdd = (dish: MenuItem, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!dish.available) return;
    addToCart(tableId, {
      menuItemId: dish.id,
      name: dish.name,
      image: dish.image,
      station: dish.station,
      portion: "Full",
      spicePreference: dish.spiceLevel,
      addons: [],
      unitPrice: dish.fullPrice,
      quantity: 1,
      addedBy: table?.diners[0] ?? "You",
      prepTimeMins: dish.prepTimeMins,
    });
  };

  return (
    <div className="space-y-5 pb-28">
      {/* Editorial Restaurant Welcome Banner */}
      <div className="relative overflow-hidden rounded-[26px] bg-stone-900 shadow-md">
        <div className="relative h-44 w-full sm:h-52">
          <Image
            src="/images/restaurant-hero.jpg"
            alt="Kesar & Ember"
            fill
            className="object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-[#1C1917] backdrop-blur-sm">
            <Sparkles className="h-3 w-3 text-[#C85A32]" />
            Table {tableId} • {table?.zone ?? "Main Hall"}
          </div>
          <div className="absolute right-4 bottom-4 left-4 text-white">
            <h1 className="font-serif text-2xl font-semibold leading-tight sm:text-3xl">
              Good evening at Kesar &amp; Ember
            </h1>
            <p className="mt-1 text-xs text-white/80 sm:text-sm">
              Fire-roasted Indian small plates, overnight dals &amp; saffron cocktails. Tap any dish to customize Half/Full portions.
            </p>
          </div>
        </div>
      </div>

      {/* Search & Filter Row */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search butter chicken, paneer, biryani, lassi..."
            className="w-full rounded-2xl border border-stone-200 bg-white py-3 pr-9 pl-10 text-sm text-stone-900 shadow-sm outline-none placeholder:text-stone-400 focus:border-[#C85A32]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Filter Chips */}
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
          <button
            type="button"
            onClick={() => setVegOnly((v) => !v)}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition",
              vegOnly
                ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                : "border-stone-200 bg-white text-stone-600 hover:border-stone-300"
            )}
          >
            <span className="h-2 w-2 rounded-full bg-emerald-600" />
            Pure Veg
          </button>
          <button
            type="button"
            onClick={() => setChefOnly((c) => !c)}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition",
              chefOnly
                ? "border-[#C85A32] bg-[#C85A32]/10 text-[#A94724]"
                : "border-stone-200 bg-white text-stone-600 hover:border-stone-300"
            )}
          >
            <ChefHat className="h-3.5 w-3.5" />
            Chef&apos;s Special
          </button>
          <span className="h-4 w-px shrink-0 bg-stone-200" />
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                category === cat
                  ? "bg-[#1C1917] text-white shadow-sm"
                  : "bg-white text-stone-600 border border-stone-200 hover:border-stone-300"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-10 text-center">
          <p className="font-serif text-lg font-semibold text-stone-800">
            No dishes match your filter
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Try clearing your search or toggling off Pure Veg / Chef&apos;s Special.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setCategory("All");
              setVegOnly(false);
              setChefOnly(false);
            }}
            className="mt-4 rounded-full bg-[#C85A32] px-4 py-2 text-xs font-bold text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((dish) => (
            <motion.article
              layout
              key={dish.id}
              onClick={() => dish.available && setSelectedDish(dish)}
              className={cn(
                "group flex cursor-pointer gap-3.5 rounded-[22px] border border-stone-200/90 bg-white p-3 shadow-sm transition-all hover:border-[#C85A32]/40 hover:shadow-md",
                !dish.available && "cursor-not-allowed opacity-60"
              )}
            >
              <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl bg-stone-100 sm:h-32 sm:w-32">
                <Image
                  src={dish.image}
                  alt={dish.name}
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
                {dish.isBestseller && (
                  <span className="absolute top-2 left-2 rounded-full bg-[#1C1917]/85 px-2 py-0.5 text-[10px] font-bold text-amber-300 backdrop-blur-sm">
                    Bestseller
                  </span>
                )}
                {!dish.available && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-[11px] font-bold text-white">
                    Sold Out
                  </div>
                )}
              </div>

              <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <VegMark isVeg={dish.isVeg} />
                      <span className="text-[10px] font-bold tracking-wider text-stone-400 uppercase">
                        {dish.station}
                      </span>
                    </div>
                    <SpiceFlames level={dish.spiceLevel} />
                  </div>

                  <h3 className="mt-1 font-serif text-base font-semibold leading-snug text-stone-900">
                    {dish.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-stone-500">
                    {dish.description}
                  </p>

                  {/* Allergen & Prep Badges */}
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-0.5 rounded-md bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium text-stone-600">
                      <Clock className="h-2.5 w-2.5" />
                      {dish.prepTimeMins}m
                    </span>
                    {dish.allergens.slice(0, 2).map((al) => (
                      <span
                        key={al}
                        className="rounded-md border border-amber-200/80 bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-800"
                      >
                        {al}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <div className="leading-tight">
                    <span className="text-sm font-bold tabular-nums text-stone-900">
                      {formatCurrency(dish.fullPrice)}
                    </span>
                    {dish.halfPrice && (
                      <span className="ml-1.5 text-[11px] text-stone-400 tabular-nums">
                        Half {formatCurrency(dish.halfPrice)}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={!dish.available}
                    onClick={(e) => handleQuickAdd(dish, e)}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#C85A32]/10 px-3 py-1.5 text-xs font-bold text-[#A94724] transition hover:bg-[#C85A32] hover:text-white disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {/* Floating View Cart Pill when items exist */}
      {cartCount > 0 && (
        <motion.button
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          type="button"
          onClick={onOpenCart}
          className="sticky bottom-20 z-30 mx-auto flex w-full max-w-md items-center justify-between rounded-2xl bg-[#1C1917] px-5 py-3.5 text-white shadow-2xl shadow-stone-900/30 transition hover:bg-[#C85A32]"
        >
          <span className="flex items-center gap-2 text-sm font-bold">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#C85A32] text-xs font-extrabold text-white">
              {cartCount}
            </span>
            View Shared Table Cart
          </span>
          <span className="text-sm font-bold tabular-nums">
            {formatCurrency(
              (state.carts[tableId] ?? []).reduce(
                (sum, c) => sum + c.unitPrice * c.quantity,
                0
              )
            )}{" "}
            →
          </span>
        </motion.button>
      )}

      {/* Customization Modal */}
      <DishCustomizerModal
        dish={selectedDish}
        tableId={tableId}
        diners={table?.diners ?? ["You"]}
        onClose={() => setSelectedDish(null)}
        onAddDiner={(name) => addDinerToTable(tableId, name)}
        onAdd={(payload) => {
          addToCart(tableId, payload);
          setSelectedDish(null);
        }}
      />
    </div>
  );
}

function DishCustomizerModal({
  dish,
  tableId,
  diners,
  onClose,
  onAddDiner,
  onAdd,
}: {
  dish: MenuItem | null;
  tableId: string;
  diners: string[];
  onClose: () => void;
  onAddDiner: (name: string) => void;
  onAdd: (item: {
    menuItemId: string;
    name: string;
    image: string;
    station: MenuItem["station"];
    portion: PortionSize;
    spicePreference: SpiceLevel;
    addons: MenuAddon[];
    unitPrice: number;
    quantity: number;
    notes?: string;
    addedBy: string;
    prepTimeMins: number;
  }) => void;
}) {
  const [portion, setPortion] = useState<PortionSize>("Full");
  const [spice, setSpice] = useState<SpiceLevel>(1);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [qty, setQty] = useState(1);
  const [notes, setNotes] = useState("");
  const [addedBy, setAddedBy] = useState(diners[0] ?? "You");
  const [newDiner, setNewDiner] = useState("");

  // Reset cleanly when dish changes
  const activeDishId = dish?.id ?? "";
  const [lastDishId, setLastDishId] = useState("");
  if (dish && activeDishId !== lastDishId) {
    setLastDishId(activeDishId);
    setPortion("Full");
    setSpice(dish.spiceLevel);
    setSelectedAddons([]);
    setQty(1);
    setNotes("");
    setAddedBy(diners[0] ?? "You");
  }

  if (!dish) return null;

  const basePrice =
    portion === "Half" && dish.halfPrice ? dish.halfPrice : dish.fullPrice;
  const chosenAddons = dish.addons.filter((a) => selectedAddons.includes(a.id));
  const addonsTotal = chosenAddons.reduce((s, a) => s + a.price, 0);
  const unitPrice = basePrice + addonsTotal;

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-stone-950/55 backdrop-blur-sm"
        />
        <motion.div
          initial={{ y: 48, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 48, opacity: 0 }}
          transition={{ type: "spring", stiffness: 360, damping: 32 }}
          className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-t-[28px] bg-[#FAF9F6] shadow-2xl sm:rounded-[28px]"
        >
          <div className="relative h-52 w-full shrink-0 bg-stone-900">
            <Image src={dish.image} alt={dish.name} fill className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20" />
            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-stone-900 shadow hover:bg-white"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="absolute bottom-3 left-4 flex items-center gap-2">
              <VegMark isVeg={dish.isVeg} />
              <span className="rounded-full bg-black/55 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                {dish.station} Station • {dish.prepTimeMins} min
              </span>
            </div>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto p-5">
            <div>
              <h3 className="font-serif text-2xl font-semibold text-stone-900">
                {dish.name}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-stone-600">
                {dish.description}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] text-stone-500">
                <span>{dish.calories} kcal</span>
                {dish.allergens.length > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 font-medium text-amber-800">
                    <Info className="h-3 w-3" />
                    Contains: {dish.allergens.join(", ")}
                  </span>
                )}
              </div>
            </div>

            {/* Portion Selection */}
            {dish.halfPrice && (
              <div>
                <h4 className="text-xs font-bold tracking-wider text-stone-500 uppercase">
                  Choose Portion
                </h4>
                <div className="mt-2 grid grid-cols-2 gap-2.5">
                  {(["Half", "Full"] as PortionSize[]).map((p) => {
                    const price = p === "Half" ? dish.halfPrice! : dish.fullPrice;
                    const active = portion === p;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPortion(p)}
                        className={cn(
                          "flex items-center justify-between rounded-2xl border px-4 py-3 text-left transition",
                          active
                            ? "border-[#C85A32] bg-[#C85A32]/8 ring-1 ring-[#C85A32]/30"
                            : "border-stone-200 bg-white"
                        )}
                      >
                        <div>
                          <p className="text-sm font-bold text-stone-900">{p} Portion</p>
                          <p className="text-[11px] text-stone-500">
                            {p === "Half" ? "Ideal for 1–2" : "Serves 2–3"}
                          </p>
                        </div>
                        <span className="text-sm font-bold tabular-nums text-stone-900">
                          {formatCurrency(price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Spice Level */}
            <div>
              <h4 className="text-xs font-bold tracking-wider text-stone-500 uppercase">
                Spice Preference
              </h4>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {([0, 1, 2, 3] as SpiceLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSpice(lvl)}
                    className={cn(
                      "rounded-xl border py-2 text-xs font-semibold transition",
                      spice === lvl
                        ? "border-[#C85A32] bg-[#C85A32] text-white"
                        : "border-stone-200 bg-white text-stone-700"
                    )}
                  >
                    {getSpiceLabel(lvl)}
                  </button>
                ))}
              </div>
            </div>

            {/* Add-ons */}
            {dish.addons.length > 0 && (
              <div>
                <h4 className="text-xs font-bold tracking-wider text-stone-500 uppercase">
                  Chef&apos;s Enhancements
                </h4>
                <div className="mt-2 space-y-2">
                  {dish.addons.map((addon) => {
                    const checked = selectedAddons.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddon(addon.id)}
                        className={cn(
                          "flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm transition",
                          checked
                            ? "border-[#C85A32] bg-[#C85A32]/6 font-semibold text-stone-900"
                            : "border-stone-200 bg-white text-stone-700"
                        )}
                      >
                        <span>{addon.label}</span>
                        <span className="tabular-nums text-xs font-bold text-[#A94724]">
                          {addon.price === 0 ? "Free" : `+${formatCurrency(addon.price)}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Shared Table Cart Diner Selector */}
            <div>
              <h4 className="text-xs font-bold tracking-wider text-stone-500 uppercase">
                Who&apos;s ordering? (Table {tableId} shared cart)
              </h4>
              <div className="mt-2 flex flex-wrap gap-2">
                {diners.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setAddedBy(d)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                      addedBy === d
                        ? "border-[#1C1917] bg-[#1C1917] text-white"
                        : "border-stone-200 bg-white text-stone-600"
                    )}
                  >
                    {d}
                  </button>
                ))}
                <div className="inline-flex items-center overflow-hidden rounded-full border border-stone-200 bg-white">
                  <input
                    type="text"
                    value={newDiner}
                    onChange={(e) => setNewDiner(e.target.value)}
                    placeholder="+ Name"
                    className="w-20 px-2.5 py-1 text-xs outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newDiner.trim()) {
                        onAddDiner(newDiner.trim());
                        setAddedBy(newDiner.trim());
                        setNewDiner("");
                      }
                    }}
                    className="bg-stone-100 p-1.5 text-stone-700 hover:bg-stone-200"
                    aria-label="Add diner"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Kitchen Notes */}
            <label className="block">
              <span className="text-xs font-bold tracking-wider text-stone-500 uppercase">
                Special Instructions
              </span>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="No cilantro, extra crisp, allergy note..."
                className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C85A32]"
              />
            </label>
          </div>

          {/* Sticky Footer CTA */}
          <div className="flex shrink-0 items-center gap-3 border-t border-stone-200 bg-white p-4">
            <div className="flex items-center rounded-xl border border-stone-200 bg-[#FAF9F6] p-1">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-stone-700 hover:bg-white"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center text-sm font-bold tabular-nums">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-stone-700 hover:bg-white"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() =>
                onAdd({
                  menuItemId: dish.id,
                  name: dish.name,
                  image: dish.image,
                  station: dish.station,
                  portion,
                  spicePreference: spice,
                  addons: chosenAddons,
                  unitPrice,
                  quantity: qty,
                  notes: notes.trim() || undefined,
                  addedBy,
                  prepTimeMins: dish.prepTimeMins,
                })
              }
              className="flex flex-1 items-center justify-between rounded-2xl bg-[#C85A32] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#C85A32]/25 transition hover:bg-[#A94724]"
            >
              <span>Add to Cart</span>
              <span className="tabular-nums">{formatCurrency(unitPrice * qty)}</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
