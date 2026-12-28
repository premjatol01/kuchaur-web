"use client";

import React, { useMemo, useRef, useEffect } from "react";
import { ArrowLeft, X, Plus, Minus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useMenuOrder } from "@/store/menuOrderStore";

export default function SearchOverlay() {
  const {
    searchOpen,
    closeSearch,
    searchQuery,
    setSearchQuery,
    menuItems,
    categories,
    items: cartMap,
    getQuantity,
    increment,
    decrement,
    openDishDetail,
    setSelectedCategoryId,
  } = useMenuOrder();

  const inputRef = useRef(null);

  useEffect(() => {
    if (searchOpen) {
      const t = setTimeout(() => inputRef.current?.focus(), 120);
      return () => clearTimeout(t);
    }
  }, [searchOpen]);

  // Build up to 9 visual craving tiles from popular/featured items or categories
  const cravingTiles = useMemo(() => {
    const tiles = [];
    const seen = new Set();

    (menuItems || []).forEach((item) => {
      if (tiles.length >= 9) return;
      const label = (item.title || item.name || "").split(" ").slice(0, 2).join(" ");
      const key = label.toLowerCase();
      if (!label || seen.has(key)) return;
      seen.add(key);
      tiles.push({
        label,
        query: label,
        image: item.imageUrl,
        categoryId: item.categoryId,
      });
    });

    if (tiles.length < 6) {
      (categories || []).forEach((cat) => {
        if (tiles.length >= 9) return;
        const key = (cat.name || "").toLowerCase();
        if (!key || seen.has(key) || !cat.image) return;
        seen.add(key);
        tiles.push({
          label: cat.name,
          query: cat.name,
          image: cat.image,
          categoryId: cat.id,
        });
      });
    }
    return tiles;
  }, [menuItems, categories]);

  const q = (searchQuery || "").trim().toLowerCase();

  const results = useMemo(() => {
    if (!q) return [];
    const catNameById = Object.fromEntries(
      (categories || []).map((c) => [String(c.id), (c.name || "").toLowerCase()])
    );
    return (menuItems || []).filter((item) => {
      const title = (item.title || item.name || "").toLowerCase();
      const desc = (item.description || "").toLowerCase();
      const catName = catNameById[String(item.categoryId)] || "";
      return title.includes(q) || desc.includes(q) || catName.includes(q);
    });
  }, [q, menuItems, categories]);

  const handleClose = () => {
    closeSearch();
  };

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 max-w-md mx-auto z-50 flex flex-col bg-background text-text-primary"
        >
          {/* Search Input Header */}
          <header className="flex items-center gap-2.5 border-b border-border bg-white px-3.5 py-3 shrink-0">
            <div className="relative flex flex-1 items-center rounded-xl bg-surface-soft border border-border px-3 py-2.5 focus-within:border-primary focus-within:bg-white transition">
              <button
                type="button"
                onClick={handleClose}
                aria-label="Back to menu"
                className="mr-2.5 text-text-secondary hover:text-text-primary active:scale-90 transition"
              >
                <ArrowLeft size={16} strokeWidth={2.3} />
              </button>
              <input
                ref={inputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search dish or category..."
                className="w-full bg-transparent text-xs text-text-primary placeholder:text-text-muted outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="ml-2 rounded-full bg-stone-200 p-1 text-text-secondary hover:text-text-primary"
                >
                  <X size={12} strokeWidth={2.4} />
                </button>
              )}
            </div>
          </header>

          {/* Body: Craving Grid OR Live Search Results */}
          <div className="flex-1 overflow-y-auto scrollbar-none px-3.5 py-4">
            {!q ? (
              <div>
                <h2 className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-text-muted mb-3.5">
                  What&apos;s on your mind?
                </h2>
                {cravingTiles.length === 0 ? (
                  <p className="text-xs text-text-muted">Type any dish name to search the menu.</p>
                ) : (
                  <div className="grid grid-cols-3 gap-x-3 gap-y-4">
                    {cravingTiles.map((tile) => (
                      <button
                        key={tile.label}
                        type="button"
                        onClick={() => setSearchQuery(tile.query)}
                        className="group flex flex-col items-center text-center cursor-pointer"
                      >
                        <div className="craving-photo-wrap">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={tile.image}
                            alt={tile.label}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <span className="mt-1.5 text-[11px] font-medium text-text-primary group-hover:text-primary line-clamp-1">
                          {tile.label}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {categories && categories.length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-text-muted mb-2.5">
                      Browse categories
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {categories.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            setSelectedCategoryId(cat.id);
                            setSearchQuery("");
                            handleClose();
                          }}
                          className="rounded-full border border-border bg-white px-3 py-1.5 text-[11px] font-semibold text-text-secondary hover:border-primary/40 hover:text-primary transition"
                        >
                          {cat.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-display text-sm font-bold text-text-primary">
                    Search Results
                  </h2>
                  <span className="text-[11px] font-medium text-text-muted">
                    {results.length} {results.length === 1 ? "dish" : "dishes"}
                  </span>
                </div>

                {results.length === 0 ? (
                  <div className="rounded-2xl border border-border bg-white p-6 text-center text-xs text-text-muted">
                    No dishes found for &ldquo;{searchQuery}&rdquo;.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {results.map((item) => {
                      const hasVariants = Boolean(
                        item.hasVariants && item.variants?.length > 0
                      );
                      const displayPrice = hasVariants
                        ? Math.min(...item.variants.map((v) => Number(v.price) || 0))
                        : item.price;
                      const qty = getQuantity(item.id);
                      const isNonVeg = String(item.foodType || "").toLowerCase().includes("non");

                      const handleInc = () => {
                        if (hasVariants) {
                          openDishDetail(item.id);
                        } else {
                          increment(item);
                        }
                      };
                      const handleDec = () => {
                        if (hasVariants) {
                          const entries = Object.values(cartMap || {}).filter(
                            (ci) => ci.id === item.id
                          );
                          if (entries.length === 1) {
                            decrement(entries[0].cartKey || entries[0].id);
                          } else {
                            openDishDetail(item.id);
                          }
                        } else {
                          decrement(item.id);
                        }
                      };

                      return (
                        <article
                          key={item.id}
                          className="flex items-center gap-3 rounded-2xl border border-border bg-white p-2.5 shadow-2xs"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            onClick={() => openDishDetail(item.id)}
                            className="h-14 w-14 rounded-xl object-cover shrink-0 bg-primary-light cursor-pointer"
                          />
                          <div
                            onClick={() => openDishDetail(item.id)}
                            className="flex-1 min-w-0 cursor-pointer"
                          >
                            <div className="flex items-center gap-1.5">
                              <span className={isNonVeg ? "nonveg-badge" : "veg-badge"} />
                              <h3 className="text-xs font-bold text-text-primary truncate">
                                {item.title}
                              </h3>
                            </div>
                            <p className="mt-0.5 text-[11px] text-text-muted">
                              ₹{displayPrice}
                              {hasVariants ? "+" : ""} · ★ {(item.rating || 4.6).toFixed(1)}
                            </p>
                          </div>

                          <div className="shrink-0">
                            {qty === 0 ? (
                              <button
                                type="button"
                                onClick={handleInc}
                                className="rounded-lg border border-orange-300 bg-orange-50 px-3 py-1.5 text-[11px] font-bold text-primary active:scale-95 transition"
                              >
                                ADD
                              </button>
                            ) : (
                              <div className="flex items-center rounded-lg bg-primary text-white overflow-hidden">
                                <button
                                  type="button"
                                  onClick={handleDec}
                                  className="px-2 py-1 text-xs font-bold"
                                  aria-label="Decrease"
                                >
                                  <Minus size={12} strokeWidth={2.6} />
                                </button>
                                <span className="px-1.5 text-xs font-bold">{qty}</span>
                                <button
                                  type="button"
                                  onClick={handleInc}
                                  className="px-2 py-1 text-xs font-bold"
                                  aria-label="Increase"
                                >
                                  <Plus size={12} strokeWidth={2.6} />
                                </button>
                              </div>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
