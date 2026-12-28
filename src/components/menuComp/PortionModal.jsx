"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Minus } from "lucide-react";
import { useMenuOrder } from "@/store/menuOrderStore";

export default function PortionModal({ isOpen, onClose, item, currency = "₹" }) {
  const { items, addItem, increment, decrement } = useMenuOrder();

  if (!isOpen || !item) return null;

  const variants =
    item.variants && item.variants.length > 0
      ? item.variants
      : [{ name: "Regular", price: item.price }];

  const isNonVeg = String(item.foodType || "").toLowerCase().includes("non");

  const dishItemsInCart = Object.values(items || {}).filter(
    (cartItem) => cartItem.id === item.id
  );
  const totalItemQty = dishItemsInCart.reduce((sum, ci) => sum + ci.quantity, 0);
  const totalItemPrice = dishItemsInCart.reduce(
    (sum, ci) => sum + ci.price * ci.quantity,
    0
  );

  return (
    <AnimatePresence>
      <div className="fixed inset-0 max-w-md mx-auto z-50 flex items-end justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-stone-950/60 backdrop-blur-[1px]"
        />

        <motion.aside
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", damping: 28, stiffness: 320 }}
          className="relative w-full max-h-[78%] bg-background rounded-t-3xl shadow-2xl overflow-hidden flex flex-col z-10"
        >
          {/* Header */}
          <div className="bg-white px-4 pt-2.5 pb-3 rounded-t-3xl border-b border-border shrink-0">
            <div className="w-10 h-1 bg-stone-300 rounded-full mx-auto mb-2.5" />
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                {item.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-12 h-12 rounded-xl object-cover bg-primary-light border border-stone-100 shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className={isNonVeg ? "nonveg-badge" : "veg-badge"} />
                    <h3 className="font-display font-bold text-sm text-text-primary truncate">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-[11px] text-text-muted mt-0.5">
                    Choose your preferred portion size
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="p-1.5 rounded-full bg-surface-soft text-text-secondary hover:text-text-primary shrink-0"
              >
                <X size={15} strokeWidth={2.4} />
              </button>
            </div>
          </div>

          {/* Variants Card */}
          <div className="p-4 overflow-y-auto scrollbar-none">
            <div className="bg-white rounded-2xl border border-stone-200/80 divide-y divide-stone-100 overflow-hidden">
              {variants.map((v) => {
                const cartKey = `${item.id}_${v.name}`;
                const qty = items[cartKey]?.quantity || 0;

                return (
                  <div
                    key={v.name}
                    className={`px-3.5 py-3 flex items-center justify-between gap-3 transition ${
                      qty > 0 ? "bg-orange-50/60" : "bg-white"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs font-bold ${
                            qty > 0 ? "text-primary" : "text-text-primary"
                          }`}
                        >
                          {v.name}
                        </span>
                        {v.isDefault && (
                          <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-orange-100 text-primary">
                            Popular
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-extrabold text-text-primary mt-0.5 block">
                        {currency}
                        {v.price}
                      </span>
                    </div>

                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => addItem(item, 1, v)}
                        className="px-3.5 py-1.5 rounded-xl border border-orange-300 bg-white hover:bg-orange-50 text-xs font-bold text-primary active:scale-95 transition flex items-center gap-1"
                      >
                        <Plus size={12} strokeWidth={2.5} />
                        ADD
                      </button>
                    ) : (
                      <div className="flex items-center rounded-xl bg-primary text-white shadow-sm overflow-hidden">
                        <button
                          type="button"
                          onClick={() => decrement(cartKey)}
                          aria-label="Decrease portion"
                          className="px-2.5 py-1.5 font-bold"
                        >
                          <Minus size={12} strokeWidth={2.5} />
                        </button>
                        <span className="px-2 text-xs font-extrabold">{qty}</span>
                        <button
                          type="button"
                          onClick={() => increment(item, v)}
                          aria-label="Increase portion"
                          className="px-2.5 py-1.5 font-bold"
                        >
                          <Plus size={12} strokeWidth={2.5} />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sticky Done Footer */}
          <div className="bg-white p-3.5 border-t border-border shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="w-full bg-primary hover:bg-primary-hover text-white font-display font-bold text-sm py-3 px-4 rounded-2xl shadow-md shadow-orange-600/20 flex items-center justify-between active:scale-[0.99] transition"
            >
              <span>
                {totalItemQty > 0
                  ? `Done (${totalItemQty} selected)`
                  : "Close"}
              </span>
              {totalItemQty > 0 && (
                <span className="text-sm font-extrabold">
                  {currency}
                  {totalItemPrice}
                </span>
              )}
            </button>
          </div>
        </motion.aside>
      </div>
    </AnimatePresence>
  );
}
