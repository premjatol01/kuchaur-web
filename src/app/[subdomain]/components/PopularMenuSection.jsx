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

  const resolveImageUrl = (image) => {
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
      className="py-12 sm:py-20 bg-[#FDF5EA] text-[#2B1B17]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Top Active Category Title + Count Pill */}
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 mb-6 sm:mb-8">
          <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
            <h3
              style={SERIF_FONT}
              className="text-2xl sm:text-4xl font-bold tracking-tight text-[#2B1B17]"
            >
              {activeHeading}
            </h3>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-[#E6EFF8] text-[#2A5380]">
              {activeCount} {activeCount === 1 ? "Item" : "Items"}
            </span>
          </div>

          {menuSection?.content?.description && (
            <p className="text-xs sm:text-sm text-[#6E554B] max-w-md">
              {menuSection.content.description}
            </p>
          )}
        </div>

        {/* Responsive Split: Horizontal Category Scroller on Mobile/Tablet -> Vertical Sidebar on Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7 items-start">
          {/* Category Selector */}
          {validCategories.length > 0 && (
            <div className="lg:col-span-4 bg-white rounded-2xl p-3.5 sm:p-5 shadow-[0_6px_28px_rgba(43,27,23,0.06)]">
              <div className="mb-3 sm:mb-4 pb-2.5 sm:pb-3 border-b border-[#F4E9DC] flex items-center justify-between gap-2 lg:block">
                <div>
                  <h4 className="text-sm sm:text-base font-bold text-[#2B1B17]">
                    Explore by Category
                  </h4>
                  <p className="text-[11px] sm:text-xs text-[#6E554B] mt-0.5">
                    Discover your favourite dishes.
                  </p>
                </div>
                <span className="lg:hidden text-[10px] font-semibold uppercase tracking-wider text-[#8C6D62] shrink-0">
                  Swipe →
                </span>
              </div>

              <div className="flex lg:flex-col gap-2 overflow-x-auto pb-1.5 lg:pb-0 lg:overflow-visible snap-x snap-mandatory lg:space-y-2 lg:gap-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {validCategories.map((category) => {
                  const catId = category._id || category.id;
                  const isActive =
                    activeCategory &&
                    ((activeCategory._id &&
                      activeCategory._id.toString() === catId.toString()) ||
                      (activeCategory.id &&
                        activeCategory.id.toString() === catId.toString()));
                  const itemCount = category.items?.length || 0;
                  const catImageUrl = resolveImageUrl(category.image || category.imageUrl);

                  return (
                    <button
                      key={catId}
                      type="button"
                      onClick={() => setActiveCategoryId(catId)}
                      className={`group shrink-0 lg:shrink lg:w-full snap-start flex items-center justify-between gap-2.5 sm:gap-3 px-3 py-2 sm:py-2.5 rounded-xl text-left transition-all duration-300 cursor-pointer ${
                        isActive
                          ? "bg-[#FDF5EA] text-[#2B1B17] font-bold shadow-xs ring-2 ring-[#8B1D1D]/70 lg:translate-x-0.5"
                          : "bg-[#FFFDF9] text-[#4E3A32] hover:bg-[#FDF5EA]/70 lg:hover:translate-x-1 font-medium"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                        <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg overflow-hidden bg-[#F6E8D8] flex items-center justify-center shrink-0">
                          {catImageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={catImageUrl}
                              alt={category.name}
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                            />
                          ) : (
                            <UtensilsCrossed
                              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                                isActive ? "text-[#8B1D1D]" : "text-[#8C6D62]"
                              }`}
                            />
                          )}
                        </span>
                        <span className="text-xs sm:text-sm whitespace-nowrap lg:whitespace-normal lg:truncate">
                          {category.name}
                        </span>
                      </span>
                      <span
                        className={`text-[11px] sm:text-xs font-bold px-2 py-0.5 rounded-full shrink-0 transition-colors ${
                          isActive
                            ? "bg-[#8B1D1D] text-white"
                            : "bg-[#F6E8D8]/70 text-[#6E554B]"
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

          {/* Right Dish Cards Grid (Borderless smooth animated cards) */}
          <div
            className={
              validCategories.length > 0 ? "lg:col-span-8" : "lg:col-span-12"
            }
          >
            {displayItems && displayItems.length > 0 ? (
              <div
                key={activeCategoryId || "all"}
                className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4"
              >
                {displayItems.map((item) => {
                  const imageUrl = resolveImageUrl(item.image);

                  return (
                    <div
                      key={item._id || item.id}
                      className="group bg-white rounded-2xl p-3 flex items-center gap-3 sm:gap-3.5 shadow-[0_4px_20px_rgba(43,27,23,0.06)] hover:shadow-[0_12px_28px_rgba(139,29,29,0.14)] hover:-translate-y-1 transition-all duration-300"
                    >
                      {/* Square Rounded Thumbnail */}
                      <div className="relative w-16 h-16 sm:w-18 sm:h-16 rounded-xl overflow-hidden bg-[#FDF5EA] shrink-0 flex items-center justify-center">
                        {imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={imageUrl}
                            alt={item.name}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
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
                        <h4 className="text-xs sm:text-sm font-semibold text-[#2B1B17] truncate group-hover:text-[#8B1D1D] transition-colors">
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
              <div className="bg-white p-10 rounded-2xl shadow-[0_6px_24px_rgba(43,27,23,0.06)] text-center space-y-2.5">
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
