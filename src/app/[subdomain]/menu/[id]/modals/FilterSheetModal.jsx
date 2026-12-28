"use client";

import React from "react";
import { X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useMenuOrder } from "@/store/menuOrderStore";

const SORT_OPTIONS = [
  { value: "recommended", label: "Recommended" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
];

export default function FilterSheetModal() {
  const {
    filterSheetOpen,
    closeFilterSheet,
    filters,
    toggleFilter,
    sortBy,
    setSortBy,
    resetFilters,
  } = useMenuOrder();

  const activeFilters = filters || {};

  return (
    <AnimatePresence>
      {filterSheetOpen && (
        <div className="fixed inset-0 max-w-md mx-auto z-50 flex items-end justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeFilterSheet}
            className="absolute inset-0 bg-stone-950/60 backdrop-blur-[1px]"
          />

          <motion.aside
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            className="relative w-full max-h-[82%] bg-background rounded-t-3xl shadow-2xl flex flex-col z-10 overflow-hidden"
          >
            {/* Header */}
            <div className="bg-white px-4 pt-2.5 pb-3 rounded-t-3xl border-b border-border shrink-0">
              <div className="w-10 h-1 bg-stone-300 rounded-full mx-auto mb-2.5" />
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-base text-text-primary">
                  Filters &amp; Sort
                </h2>
                <button
                  type="button"
                  onClick={closeFilterSheet}
                  className="p-1.5 rounded-full bg-surface-soft text-text-secondary hover:text-text-primary"
                  aria-label="Close filters"
                >
                  <X size={16} strokeWidth={2.4} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto scrollbar-none p-4 space-y-4">
              <div className="bg-white rounded-2xl border border-border p-3.5 space-y-2.5">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
                  Dietary &amp; Quick Filters
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => toggleFilter("veg")}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold transition ${
                      activeFilters.veg
                        ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                        : "border-border bg-white text-text-secondary"
                    }`}
                  >
                    <span className="veg-badge" />
                    <span>Pure Veg</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleFilter("nonveg")}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold transition ${
                      activeFilters.nonveg
                        ? "border-red-600 bg-red-50 text-red-800"
                        : "border-border bg-white text-text-secondary"
                    }`}
                  >
                    <span className="nonveg-badge" />
                    <span>Non-Veg</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleFilter("bestseller")}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold transition ${
                      activeFilters.bestseller
                        ? "border-amber-500 bg-amber-50 text-amber-900"
                        : "border-border bg-white text-text-secondary"
                    }`}
                  >
                    <span className="text-amber-500">★</span>
                    <span>Bestseller</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleFilter("under250")}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold transition ${
                      activeFilters.under250
                        ? "border-primary bg-orange-50 text-primary"
                        : "border-border bg-white text-text-secondary"
                    }`}
                  >
                    <span className="text-primary font-bold">₹</span>
                    <span>Under ₹250</span>
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-border p-3.5 space-y-2">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
                  Sort By
                </h3>
                <div className="space-y-1.5">
                  {SORT_OPTIONS.map((opt) => {
                    const selected = sortBy === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setSortBy(opt.value)}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-xs font-semibold transition ${
                          selected
                            ? "border-primary bg-orange-50/70 text-primary"
                            : "border-border bg-white text-text-secondary"
                        }`}
                      >
                        <span>{opt.label}</span>
                        <span
                          className={`w-2 h-2 rounded-full ${
                            selected ? "bg-primary" : "bg-transparent"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-white p-3.5 border-t border-border flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={resetFilters}
                className="flex-1 py-2.5 px-3 rounded-xl border border-stone-300 text-text-secondary font-bold text-xs active:scale-95 transition"
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={closeFilterSheet}
                className="flex-[2] py-2.5 px-4 rounded-xl bg-primary text-white font-display font-bold text-xs shadow-md active:scale-95 transition"
              >
                Apply Filters
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
