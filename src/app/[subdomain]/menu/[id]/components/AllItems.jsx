"use client";

import FoodCard from "@/components/menuComp/FoodCard";
import EmptyState from "@/components/menuComp/EmptyState";
import { SearchX, ChevronDown } from "lucide-react";
import React, { useState, useEffect, useMemo } from "react";
import { useMenuOrder } from "@/store/menuOrderStore";

export default function AllItems() {
  const {
    searchQuery,
    selectedCategoryId,
    filters,
    sortBy,
    resetFilters,
    menuItems,
    categories,
    menuLoading,
  } = useMenuOrder();

  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    setShowAll(false);
  }, [searchQuery, selectedCategoryId, filters, sortBy]);

  const activeFilters = filters || {};

  const visible = useMemo(() => {
    const q = (searchQuery || "").trim().toLowerCase();
    const isAll = !selectedCategoryId || selectedCategoryId === "all";

    const filtered = (menuItems || []).filter((item) => {
      const title = (item.title || item.name || "").toLowerCase();
      const desc = (item.description || "").toLowerCase();
      const matchesQuery = !q || title.includes(q) || desc.includes(q);
      const matchesCategory =
        q || isAll ? true : String(item.categoryId) === String(selectedCategoryId);

      const isNonVeg = String(item.foodType || "").toLowerCase().includes("non");
      if (activeFilters.veg && isNonVeg) return false;
      if (activeFilters.nonveg && !isNonVeg) return false;
      if (activeFilters.bestseller && !item.isBestseller) return false;

      const minPrice =
        item.hasVariants && item.variants?.length > 0
          ? Math.min(...item.variants.map((v) => Number(v.price) || 0))
          : Number(item.price) || 0;
      if (activeFilters.under250 && minPrice >= 250) return false;

      return matchesQuery && matchesCategory;
    });

    if (sortBy === "price-low") {
      return [...filtered].sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
    }
    if (sortBy === "price-high") {
      return [...filtered].sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
    }
    if (sortBy === "rating") {
      return [...filtered].sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
    }
    return filtered;
  }, [searchQuery, selectedCategoryId, activeFilters, sortBy, menuItems]);

  const isAll = !selectedCategoryId || selectedCategoryId === "all";
  const categoryName = isAll
    ? "All Menu Items"
    : (categories || []).find(
        (c) => String(c.id) === String(selectedCategoryId)
      )?.name ?? "Menu Items";

  const hasAnyFilter =
    !isAll ||
    Boolean(searchQuery?.trim()) ||
    Object.values(activeFilters).some(Boolean) ||
    (sortBy && sortBy !== "recommended");

  if (menuLoading && (!menuItems || menuItems.length === 0)) {
    return (
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="h-5 w-32 bg-surface-soft rounded-lg animate-pulse" />
          <div className="h-4 w-20 bg-surface-soft rounded-full animate-pulse" />
        </div>
        <div className="space-y-3">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="bg-white rounded-2xl p-3 border border-border flex items-start justify-between gap-3 animate-pulse"
            >
              <div className="flex-1 space-y-2">
                <div className="h-4 w-2/3 bg-surface-soft rounded" />
                <div className="h-3 w-1/3 bg-surface-soft rounded" />
                <div className="h-3 w-full bg-surface-soft rounded" />
              </div>
              <div className="w-24 h-24 rounded-xl bg-surface-soft shrink-0" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section>
      <div className="flex items-center justify-between mb-2">
        <div>
          <h2 className="font-display font-bold text-sm text-text-primary">
            {searchQuery ? `Results for "${searchQuery}"` : categoryName}
          </h2>
          <p className="text-[11px] text-text-muted">
            {visible.length} {visible.length === 1 ? "dish" : "dishes"} available
          </p>
        </div>

        {hasAnyFilter && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-[11px] font-bold text-primary underline cursor-pointer"
          >
            Reset
          </button>
        )}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No matching dishes found"
          description="Try clearing search or active filters."
          actionLabel={hasAnyFilter ? "Show Full Menu" : undefined}
          onAction={hasAnyFilter ? resetFilters : undefined}
        />
      ) : (
        <>
          <div className="space-y-3">
            {(showAll ? visible : visible.slice(0, 12)).map((item) => (
              <FoodCard key={item.id} item={item} />
            ))}
          </div>

          {visible.length > 12 && (
            <div className="mt-4 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAll(!showAll)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-surface-soft text-text-primary text-xs font-bold border border-border shadow-2xs active:scale-95 transition-all cursor-pointer"
              >
                <span>
                  {showAll
                    ? "Show Less"
                    : `Show More (${visible.length - 12} more)`}
                </span>
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-200 ${
                    showAll ? "rotate-180" : ""
                  }`}
                />
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
