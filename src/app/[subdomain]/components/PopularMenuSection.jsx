"use client";

import React, { useState, useMemo } from "react";
import { Utensils, UtensilsCrossed } from "lucide-react";

const SERIF_FONT = {
  fontFamily: '"Playfair Display", Georgia, "Times New Roman", serif',
};

export default function PopularMenuSection({
  menuSection,
  popularCategories = [],
  fallbackItems = [],
}) {
  const validCategories = useMemo(() => {
    return (popularCategories || []).filter((cat) => cat && cat.name);
  }, [popularCategories]);

  const [activeCategoryId, setActiveCategoryId] = useState(() => {
    if (validCategories.length > 0) {
      const withItems = validCategories.find(
        (c) => Array.isArray(c.items) && c.items.length > 0
      );
      return (
        (withItems || validCategories[0])._id ||
        (withItems || validCategories[0]).id
      );
    }
    return null;
  });

  const activeCategory = useMemo(() => {
    if (!activeCategoryId) return validCategories[0] || null;
    return (
      validCategories.find(
        (c) =>
          (c._id && c._id.toString() === activeCategoryId.toString()) ||
          (c.id && c.id.toString() === activeCategoryId.toString())
      ) ||
      validCategories[0] ||
      null
    );
  }, [validCategories, activeCategoryId]);

  const displayItems = useMemo(() => {
    if (
      activeCategory &&
      Array.isArray(activeCategory.items) &&
      activeCategory.items.length > 0
    ) {
      return activeCategory.items;
    }
    if (
      validCategories.length === 0 &&
      Array.isArray(fallbackItems) &&
      fallbackItems.length > 0
    ) {
      return fallbackItems;
    }
    return activeCategory?.items || [];
  }, [activeCategory, validCategories, fallbackItems]);

  const getItemImageUrl = (image) => {
    if (!image || typeof image !== "string") return null;
    if (
      image.startsWith("http://") ||
      image.startsWith("https://") ||
      image.startsWith("data:")
    ) {
      return image;
    }
    const apiUrl =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
    const baseUrl = apiUrl.replace(/\/api\/?$/, "");
    return `${baseUrl}${image.startsWith("/") ? "" : "/"}${image}`;
  };

  const activeHeading =
    activeCategory?.name || menuSection?.content?.title || "Popular Menu";
  const activeCount = displayItems.length;

  return (
    <section
      id="menu"
      className="py-16 sm:py-20 bg-[#FDF5EA] text-[#2B1B17]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Top Active Category Title + Count Badge */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3 flex-wrap">
            <h3
              style={SERIF_FONT}
              className="text-3xl sm:text-4xl font-bold tracking-tight text-[#2B1B17]"
            >
              {activeHeading}
            </h3>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-[#E6EFF8] text-[#2A5380] border border-[#CFE0F0]">
              {activeCount} {activeCount === 1 ? "Item" : "Items"}
            </span>
          </div>

          {menuSection?.content?.description && (
            <p className="text-xs sm:text-sm text-[#6E554B] max-w-md">
              {menuSection.content.description}
            </p>
          )}
        </div>

        {/* 2-Column Split: Explore by Category Sidebar + Dish Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left Sidebar: Explore by Category */}
          {validCategories.length > 0 && (
            <div className="lg:col-span-4 bg-white rounded-2xl border border-[#E8D6C3] p-5 shadow-xs">
              <div className="mb-4 pb-3 border-b border-[#F2E6D8]">
                <h4 className="text-base font-bold text-[#2B1B17]">
                  Explore by Category
                </h4>
                <p className="text-xs text-[#6E554B] mt-0.5">
                  Discover your favourite dishes.
                </p>
              </div>

              <div className="space-y-2">
                {validCategories.map((category) => {
                  const catId = category._id || category.id;
                  const isActive =
                    activeCategory &&
                    ((activeCategory._id &&
                      activeCategory._id.toString() === catId.toString()) ||
                      (activeCategory.id &&
                        activeCategory.id.toString() === catId.toString()));
                  const itemCount = category.items?.length || 0;

                  return (
                    <button
                      key={catId}
                      type="button"
                      onClick={() => setActiveCategoryId(catId)}
                      className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        isActive
                          ? "bg-[#FDF5EA] border-[#2B1B17] text-[#2B1B17] font-bold shadow-xs"
                          : "bg-[#FFFDF9] border-[#E8D6C3] text-[#4E3A32] hover:border-[#8B1D1D]/50 hover:bg-[#FDF5EA]/60 font-medium"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <UtensilsCrossed
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? "text-[#8B1D1D]" : "text-[#8C6D62]"
                          }`}
                        />
                        <span className="text-xs sm:text-sm truncate">
                          {category.name}
                        </span>
                      </span>
                      <span
                        className={`text-xs font-bold shrink-0 ${
                          isActive ? "text-[#2B1B17]" : "text-[#6E554B]"
                        }`}
                      >
                        {itemCount}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Right Dish Cards Grid */}
          <div
            className={
              validCategories.length > 0 ? "lg:col-span-8" : "lg:col-span-12"
            }
          >
            {displayItems && displayItems.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {displayItems.map((item) => {
                  const imageUrl = getItemImageUrl(item.image);

                  return (
                    <div
                      key={item._id || item.id}
                      className="bg-white rounded-xl border border-[#E8D6C3] p-2.5 flex items-center gap-3.5 shadow-xs hover:shadow-md hover:border-[#8B1D1D]/40 transition-all"
                    >
                      {/* Square Thumbnail */}
                      <div className="relative w-18 h-16 rounded-lg overflow-hidden bg-[#FDF5EA] border border-[#F0E2D2] shrink-0 flex items-center justify-center">
                        {imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={imageUrl}
                            alt={item.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <Utensils className="w-5 h-5 text-[#8B1D1D]/40" />
                        )}

                        {item.foodType && (
                          <span className="absolute top-1 left-1 bg-white/95 p-0.5 rounded-sm shadow-xs">
                            <span
                              className={`block w-2 h-2 rounded-full ${
                                item.foodType === "veg"
                                  ? "bg-green-600"
                                  : item.foodType === "egg"
                                  ? "bg-amber-500"
                                  : "bg-red-600"
                              }`}
                            />
                          </span>
                        )}
                      </div>

                      {/* Name & Price */}
                      <div className="min-w-0 flex-1 py-0.5">
                        <h4 className="text-xs sm:text-sm font-semibold text-[#2B1B17] truncate">
                          {item.name}
                        </h4>
                        <div className="flex items-baseline gap-1.5 mt-1">
                          <span className="text-base sm:text-lg font-extrabold text-[#2B1B17]">
                            ₹{item.price}
                          </span>
                          {item.mrp && item.mrp > item.price && (
                            <span className="text-[11px] line-through text-[#9A8074]">
                              ₹{item.mrp}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white p-10 rounded-2xl border border-[#E8D6C3] text-center space-y-2.5">
                <Utensils className="w-8 h-8 mx-auto text-[#8B1D1D]/40" />
                <p className="text-sm font-bold text-[#2B1B17]">
                  {activeCategory
                    ? `No dishes found under "${activeCategory.name}"`
                    : "No popular dishes listed"}
                </p>
                <p className="text-xs text-[#6E554B] max-w-sm mx-auto">
                  Explore our full menu, dishes, and drinks by scanning the QR
                  code at your table.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
