"use client";

import React, { useState, useEffect } from "react";
import { X, Plus, Minus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useMenuOrder } from "@/store/menuOrderStore";

export default function DishDetailSheet() {
  const {
    detailDishId,
    closeDishDetail,
    getItemById,
    items: cartMap,
    addItem,
    increment,
    decrement,
  } = useMenuOrder();

  const item = detailDishId ? getItemById(detailDishId) : null;
  const hasVariants = Boolean(
    item?.hasVariants && Array.isArray(item.variants) && item.variants.length > 0
  );

  const [selectedVariantName, setSelectedVariantName] = useState(null);

  useEffect(() => {
    if (item && hasVariants) {
      const def =
        item.variants.find((v) => v.isDefault) || item.variants[0];
      setSelectedVariantName(def?.name || null);
    } else {
      setSelectedVariantName(null);
    }
  }, [detailDishId, item?.id, hasVariants]);

  const activeVariant = hasVariants
    ? item.variants.find((v) => v.name === selectedVariantName) || item.variants[0]
    : null;

  const displayPrice = activeVariant ? Number(activeVariant.price) || 0 : Number(item?.price) || 0;
  const cartKey = activeVariant ? `${item?.id}_${activeVariant.name}` : item?.id;
  const qty = cartKey ? cartMap?.[cartKey]?.quantity || 0 : 0;
  const isNonVeg = String(item?.foodType || "").toLowerCase().includes("non");

  return (
    <AnimatePresence>
      {item && (
        <div className="fixed inset-0 max-w-md mx-auto z-50 flex items-end justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDishDetail}
            className="absolute inset-0 bg-stone-950/60 backdrop-blur-[1px]"
          />

          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            className="relative w-full max-h-[88%] flex flex-col bg-white rounded-t-3xl shadow-2xl overflow-hidden z-10"
          >
            {/* Hero Image */}
            <div className="relative h-52 w-full bg-primary-light shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.imageUrl}
                alt={item.title}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={closeDishDetail}
                aria-label="Close preview"
                className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-stone-800 shadow-md active:scale-95 transition"
              >
                <X size={16} strokeWidth={2.4} />
              </button>
            </div>

            {/* Content */}
            <div className="p-4 space-y-2.5 overflow-y-auto scrollbar-none">
              <div className="flex items-center gap-2">
                <span className={isNonVeg ? "nonveg-badge" : "veg-badge"} />
                {item.isBestseller && (
                  <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 text-[9.5px] font-bold uppercase tracking-wide">
                    ★ Bestseller
                  </span>
                )}
                <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                  ★ {(item.rating || 4.6).toFixed(1)} ({item.reviewsCount || 120})
                </span>
              </div>

              <h2 className="font-display text-lg font-bold text-text-primary leading-tight">
                {item.title}
              </h2>

              {item.description && (
                <p className="text-xs text-text-muted leading-relaxed">
                  {item.description}
                </p>
              )}

              {hasVariants && (
                <div className="pt-1 space-y-1.5">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-text-muted">
                    Select Size / Portion
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {item.variants.map((v) => {
                      const active = v.name === activeVariant?.name;
                      return (
                        <button
                          key={v.name}
                          type="button"
                          onClick={() => setSelectedVariantName(v.name)}
                          className={`flex-1 min-w-[90px] rounded-xl border px-3 py-2 text-xs font-bold transition ${
                            active
                              ? "border-primary bg-orange-50 text-primary"
                              : "border-border bg-white text-text-secondary"
                          }`}
                        >
                          {v.name} · ₹{v.price}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Bottom Bar */}
              <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-3">
                <div>
                  <span className="block text-[10px] text-text-muted uppercase font-semibold">
                    Price
                  </span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-display text-xl font-extrabold text-text-primary">
                      ₹{displayPrice}
                    </span>
                    {item.mrp > displayPrice && !hasVariants && (
                      <span className="text-xs text-text-muted line-through">
                        ₹{item.mrp}
                      </span>
                    )}
                  </div>
                </div>

                {qty === 0 ? (
                  <button
                    type="button"
                    onClick={() => addItem(item, 1, activeVariant)}
                    className="rounded-xl bg-primary hover:bg-primary-hover px-6 py-2.5 font-display text-xs font-extrabold text-white shadow-md active:scale-95 transition"
                  >
                    Add to Order
                  </button>
                ) : (
                  <div className="flex items-center rounded-xl bg-primary text-white shadow-md overflow-hidden">
                    <button
                      type="button"
                      onClick={() => decrement(cartKey)}
                      className="px-3.5 py-2.5 font-bold"
                      aria-label="Decrease"
                    >
                      <Minus size={14} strokeWidth={2.5} />
                    </button>
                    <span className="px-3 text-sm font-extrabold">{qty}</span>
                    <button
                      type="button"
                      onClick={() => increment(item, activeVariant)}
                      className="px-3.5 py-2.5 font-bold"
                      aria-label="Increase"
                    >
                      <Plus size={14} strokeWidth={2.5} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
