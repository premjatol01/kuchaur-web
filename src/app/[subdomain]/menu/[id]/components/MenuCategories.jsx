"use client";

import React, { useMemo } from "react";
import { useMenuOrder } from "@/store/menuOrderStore";

export default function MenuCategories({ onCategoryClick }) {
  const {
    categories,
    selectedCategoryId,
    setSelectedCategoryId,
  } = useMenuOrder();

  const displayCategories = useMemo(() => {
    const all = (categories || []).filter((c) => c.status !== "inactive");
    return [...all].sort((a, b) => {
      if (a.isTopCategory && !b.isTopCategory) return -1;
      if (!a.isTopCategory && b.isTopCategory) return 1;
      return 0;
    });
  }, [categories]);

  if (!categories || categories.length === 0) return null;

  const handleSelect = (catId) => {
    setSelectedCategoryId(catId);
    if (onCategoryClick) {
      onCategoryClick(catId);
    }
  };

  const isAllSelected = !selectedCategoryId || selectedCategoryId === "all";

  return (
    <section aria-label="Quick menu categories">
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-0.5">
        <button
          type="button"
          onClick={() => handleSelect("all")}
          className={`shrink-0 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap transition cursor-pointer ${
            isAllSelected
              ? "bg-primary text-white shadow-sm"
              : "border border-border bg-white text-text-secondary hover:border-primary/40"
          }`}
        >
          <span className="text-xs leading-none">🍽️</span>
          <span>All</span>
        </button>

        {displayCategories.map((cat) => {
          const isActive = String(cat.id) === String(selectedCategoryId);
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleSelect(cat.id)}
              className={`shrink-0 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap transition cursor-pointer ${
                isActive
                  ? "bg-primary text-white shadow-sm"
                  : "border border-border bg-white text-text-secondary hover:border-primary/40"
              }`}
            >
              {cat.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={cat.image}
                  alt=""
                  className="h-5 w-5 rounded-full object-cover shrink-0"
                />
              ) : (
                <span className="text-xs leading-none">{cat.emoji || "🍴"}</span>
              )}
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
