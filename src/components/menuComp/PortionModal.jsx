"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Minus, Check } from "lucide-react";
import { useMenuOrder } from "@/store/menuOrderStore";

export default function PortionModal({ isOpen, onClose, item, currency = "₹" }) {
  const { items, addItem, increment, decrement } = useMenuOrder();

  if (!isOpen || !item) return null;

  const variants = item.variants && item.variants.length > 0
    ? item.variants
    : [
        { name: "Regular", price: item.price }
      ];

  // Calculate total items and total price of this dish in cart
  const dishItemsInCart = Object.values(items || {}).filter(
    (cartItem) => cartItem.id === item.id
  );
  const totalItemQty = dishItemsInCart.reduce((sum, ci) => sum + ci.quantity, 0);
  const totalItemPrice = dishItemsInCart.reduce((sum, ci) => sum + ci.price * ci.quantity, 0);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4">
        {/* Backdrop click to close */}
        <div className="absolute inset-0" onClick={onClose} />

        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 100 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="relative w-full max-w-md bg-surface rounded-t-3xl sm:rounded-3xl border border-border-light shadow-2xl overflow-hidden flex flex-col max-h-[85vh] z-10"
        >
          {/* Header */}
          <div className="p-4 border-b border-border-light flex items-center justify-between gap-3 bg-surface-soft/40">
            <div className="flex items-center gap-3 min-w-0">
              {item.imageUrl && (
                <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-surface-soft border border-border-light">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="min-w-0">
                <h3 className="text-base font-bold text-text-primary truncate">
                  {item.title}
                </h3>
                <p className="text-xs text-text-muted">Choose portion size</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-8 h-8 rounded-full bg-surface-soft hover:bg-surface border border-border-light flex items-center justify-center text-text-muted hover:text-text-primary transition-all active:scale-95"
            >
              <X size={16} />
            </button>
          </div>

          {/* Variants List */}
          <div className="p-4 space-y-3 overflow-y-auto divide-y divide-border-light/60">
            {variants.map((v) => {
              const cartKey = `${item.id}_${v.name}`;
              const qty = items[cartKey]?.quantity || 0;

              return (
                <div
                  key={v.name}
                  className="pt-3 first:pt-0 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-text-primary">
                        {v.name}
                      </span>
                      {v.isDefault && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                          Popular
                        </span>
                      )}
                    </div>
                    <span className="text-sm font-extrabold text-text-primary mt-0.5 block">
                      {currency}{v.price}
                    </span>
                  </div>

                  {/* Quantity Controller */}
                  {qty === 0 ? (
                    <button
                      type="button"
                      onClick={() => addItem(item, 1, v)}
                      className="px-4 py-2 rounded-xl border border-primary/30 bg-success-light text-xs font-bold text-primary hover:bg-primary hover:text-text-on-primary active:scale-95 transition-all flex items-center gap-1.5"
                    >
                      <Plus size={13} strokeWidth={2.5} />
                      Add
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 rounded-xl border border-primary/30 bg-success-light px-2 py-1 text-primary">
                      <button
                        type="button"
                        onClick={() => decrement(cartKey)}
                        aria-label="Decrease portion"
                        className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-primary/10 active:scale-90 transition-all"
                      >
                        <Minus size={13} strokeWidth={2.5} />
                      </button>
                      <span className="text-xs font-bold text-text-primary w-5 text-center select-none">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => increment(item, v)}
                        aria-label="Increase portion"
                        className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-primary/10 active:scale-90 transition-all"
                      >
                        <Plus size={13} strokeWidth={2.5} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Footer Bar */}
          <div className="p-4 border-t border-border-light bg-surface flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] text-text-muted">Total for this item</p>
              <p className="text-sm font-extrabold text-text-primary">
                {totalItemQty > 0 ? (
                  <>
                    {totalItemQty} {totalItemQty === 1 ? "portion" : "portions"} • {currency}{totalItemPrice}
                  </>
                ) : (
                  "None selected"
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-hover active:scale-[0.98] text-text-on-primary font-bold text-xs shadow-md shadow-primary/20 transition-all flex items-center gap-1.5"
            >
              <Check size={14} />
              Done
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
