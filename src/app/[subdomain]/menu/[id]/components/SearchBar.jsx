"use client";

import React from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { useMenuOrder } from "@/store/menuOrderStore";

export default function SearchBar() {
  const {
    searchQuery,
    openSearch,
    openFilterSheet,
    filters,
    sortBy,
  } = useMenuOrder();

  const activeFilterCount =
    Object.values(filters || {}).filter(Boolean).length +
    (sortBy && sortBy !== "recommended" ? 1 : 0);

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={openSearch}
        className="flex-1 flex items-center gap-2.5 rounded-xl border border-border bg-white px-3.5 py-2.5 text-left shadow-2xs active:scale-[0.99] transition cursor-pointer"
      >
        <Search size={16} strokeWidth={2.2} className="text-text-muted shrink-0" />
        <span className="flex-1 text-xs text-text-muted truncate">
          {searchQuery ? searchQuery : "Search dishes, cuisines..."}
        </span>
      </button>

      <button
        type="button"
        onClick={openFilterSheet}
        aria-label="Open filters and sort"
        className="relative flex items-center justify-center h-10 w-10 rounded-xl border border-border bg-white text-text-secondary shadow-2xs hover:border-primary/40 active:scale-95 transition shrink-0 cursor-pointer"
      >
        <SlidersHorizontal size={16} strokeWidth={2.1} />
        {activeFilterCount > 0 && (
          <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-primary text-[9px] font-bold text-white flex items-center justify-center">
            {activeFilterCount}
          </span>
        )}
      </button>
    </div>
  );
}
