"use client";

import React, { useState } from "react";
import { Heart, Minus, Plus } from "lucide-react";
import { useMenuOrder } from "@/store/menuOrderStore";
import { motion, AnimatePresence } from "framer-motion";
import PortionModal from "./PortionModal";

export default function FoodCard({ item, currency = "₹" }) {
  const {
    items,
    getQuantity,
    increment,
    decrement,
    isFavorite,
    toggleFavorite,
    openDishDetail,
  } = useMenuOrder();

  const [showPortions, setShowPortions] = useState(false);

  const quantity = getQuantity(item.id);
  const favorite = isFavorite(item.id);

  const hasVariants = Boolean(
    item.hasVariants && item.variants && item.variants.length > 0
  );

  const displayPrice = hasVariants
    ? Math.min(...item.variants.map((v) => Number(v.price) || 0))
    : Number(item.price) || 0;

  const isNonVeg = String(item.foodType || "").toLowerCase().includes("non");
  const rating = Number(item.rating) || 4.6;
  const reviewsCount = Number(item.reviewsCount) || Number(item.reviews) || 120;

  const handleAddClick = () => {
    if (hasVariants) {
      setShowPortions(true);
    } else {
      increment(item);
    }
  };

  const handleDecrementClick = () => {
    if (hasVariants) {
      const cartEntries = Object.values(items || {}).filter(
        (ci) => ci.id === item.id
      );
      if (cartEntries.length === 1) {
        decrement(cartEntries[0].cartKey || cartEntries[0].id);
      } else {
        setShowPortions(true);
      }
    } else {
      decrement(item.id);
    }
  };

  const handleIncrementClick = () => {
    if (hasVariants) {
      setShowPortions(true);
    } else {
      increment(item);
    }
  };

  return (
    <>
      <article className="bg-white rounded-2xl border border-stone-200/80 p-3 flex items-start justify-between gap-3 shadow-2xs hover:border-orange-200/80 transition">
        {/* Left: Info & Rating (Click opens Dish Preview bottom sheet) */}
        <div
          onClick={() => openDishDetail && openDishDetail(item.id)}
          className="flex-1 min-w-0 cursor-pointer"
        >
          <div className="flex items-center gap-1.5 mb-1">
            <span className={isNonVeg ? "nonveg-badge" : "veg-badge"} />
            {item.isBestseller && (
              <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 text-[9px] font-bold uppercase tracking-wide">
                ★ Bestseller
              </span>
            )}
            {hasVariants && (
              <span className="px-1.5 py-0.5 rounded bg-orange-50 text-primary text-[9px] font-bold">
                Sizes
              </span>
            )}
          </div>

          <h3 className="font-display font-bold text-sm text-text-primary leading-snug line-clamp-1">
            {item.title}
          </h3>

          <div className="flex items-center flex-wrap gap-2 mt-1">
            <span className="font-bold text-sm text-text-primary">
              {currency}
              {displayPrice}
            </span>
            {item.mrp > displayPrice && !hasVariants && (
              <span className="text-[11px] text-text-muted line-through">
                {currency}
                {item.mrp}
              </span>
            )}
            <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
              ★ {rating.toFixed(1)}{" "}
              <span className="text-text-muted font-normal">({reviewsCount})</span>
            </span>
          </div>

          {item.description && (
            <p className="text-[11px] text-text-muted mt-1.5 line-clamp-2 leading-relaxed">
              {item.description}
            </p>
          )}
        </div>

        {/* Right: Square Thumbnail + Overlapping Heart & ADD / Quantity Pill */}
        <div className="relative w-24 shrink-0 flex flex-col items-center">
          <button
            type="button"
            onClick={() => toggleFavorite(item.id)}
            aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
            aria-pressed={favorite}
            className={`absolute -top-1.5 -right-1.5 z-10 flex h-7 w-7 items-center justify-center rounded-full border border-border bg-white shadow-sm active:scale-90 transition ${
              favorite ? "text-rose-500" : "text-stone-400"
            }`}
          >
            <Heart
              size={14}
              strokeWidth={2.2}
              fill={favorite ? "currentColor" : "none"}
            />
          </button>

          <div
            onClick={() => openDishDetail && openDishDetail(item.id)}
            className="w-24 h-24 rounded-xl overflow-hidden bg-primary-light border border-stone-100 flex items-center justify-center cursor-pointer"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.imageUrl}
              alt={item.title}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </div>

          <div className="-mt-3.5 z-10">
            <AnimatePresence mode="wait" initial={false}>
              {quantity === 0 ? (
                <motion.button
                  key="add"
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.85, opacity: 0 }}
                  type="button"
                  onClick={handleAddClick}
                  className="bg-white hover:bg-orange-50 text-primary border border-orange-300 font-display font-extrabold text-xs px-5 py-1.5 rounded-xl shadow-md active:scale-95 transition cursor-pointer"
                >
                  ADD
                </motion.button>
              ) : (
                <motion.div
                  key="qty"
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.85, opacity: 0 }}
                  className="flex items-center bg-primary text-white rounded-xl shadow-md overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={handleDecrementClick}
                    aria-label="Decrease quantity"
                    className="px-2.5 py-1.5 font-bold active:bg-primary-hover transition cursor-pointer"
                  >
                    <Minus size={12} strokeWidth={2.6} />
                  </button>
                  <span
                    onClick={() => hasVariants && setShowPortions(true)}
                    className={`px-2 text-xs font-extrabold min-w-[22px] text-center select-none ${
                      hasVariants ? "cursor-pointer underline decoration-white/60" : ""
                    }`}
                  >
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={handleIncrementClick}
                    aria-label="Increase quantity"
                    className="px-2.5 py-1.5 font-bold active:bg-primary-hover transition cursor-pointer"
                  >
                    <Plus size={12} strokeWidth={2.6} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </article>

      {hasVariants && (
        <PortionModal
          isOpen={showPortions}
          onClose={() => setShowPortions(false)}
          item={item}
          currency={currency}
        />
      )}
    </>
  );
}
