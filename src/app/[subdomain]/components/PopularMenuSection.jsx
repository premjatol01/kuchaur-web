"use client";

import { getApiUrl } from "@/utils/apiUrl";
import React, { useState, useMemo } from "react";
import { Utensils, Star } from "lucide-react";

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
      const withItems = validCategories.find((c) => Array.isArray(c.items) && c.items.length > 0);
      return (withItems || validCategories[0])._id || (withItems || validCategories[0]).id;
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
    if (activeCategory && Array.isArray(activeCategory.items) && activeCategory.items.length > 0) {
      return activeCategory.items;
    }
    if (validCategories.length === 0 && Array.isArray(fallbackItems) && fallbackItems.length > 0) {
      return fallbackItems;
    }
    return activeCategory?.items || [];
  }, [activeCategory, validCategories, fallbackItems]);

  const getItemImageUrl = (image) => {
    if (!image || typeof image !== "string") return null;
    if (image.startsWith("http://") || image.startsWith("https://") || image.startsWith("data:")) {
      return image;
    }
    const apiUrl = getApiUrl();
    const baseUrl = apiUrl.replace(/\/api\/?$/, "");
    return `${baseUrl}${image.startsWith("/") ? "" : "/"}${image}`;
  };

  const sectionHeading = activeCategory?.name || menuSection?.content?.title || "Popular Menu";
  const activeCount = displayItems?.length || 0;

  // Respect optional per-section menu colors when explicitly customized beyond defaults
  const menuColors = menuSection?.content?.colors || {};
  const accentColor = menuColors.accent && menuColors.accent !== "#2a7c13" ? menuColors.accent : "var(--theme-text)";
  const accentTextColor = menuColors.accentText || "var(--theme-background)";
  const priceColor = menuColors.priceText || "var(--theme-text)";

  return (
    <section
      id="menu"
      className="py-12 sm:py-16"
      style={{ backgroundColor: "var(--theme-background)" }}
    >
      <div className="portfolio-container">
        {/* Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="portfolio-section-title">{sectionHeading}</h2>
            <span
              className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold"
              style={{
                backgroundColor: "var(--theme-secondary-soft)",
                color: "var(--theme-text)",
                border: "1px solid var(--theme-border-subtle)",
              }}
            >
              {activeCount} {activeCount === 1 ? "Item" : "Items"}
            </span>
          </div>

          <span
            className="text-xs font-medium px-3 py-1 rounded-full border"
            style={{
              backgroundColor: "var(--theme-surface)",
              borderColor: "var(--theme-border-subtle)",
              color: "var(--theme-text-muted)",
            }}
          >
            Scan table QR to order
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[248px_1fr] gap-6 items-start">
          {/* Category Sidebar */}
          {validCategories.length > 0 && (
            <aside
              aria-label="Explore by Category"
              className="rounded-xl border p-4"
              style={{
                backgroundColor: "var(--theme-surface)",
                borderColor: "var(--theme-border)",
              }}
            >
              <h3
                className="text-base font-extrabold tracking-tight"
                style={{ color: "var(--theme-text)" }}
              >
                Explore by Category
              </h3>
              <p
                className="text-xs mt-0.5 mb-3.5"
                style={{ color: "var(--theme-text-muted)" }}
              >
                {menuSection?.content?.description || "Discover your favourite dishes."}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-2">
                {validCategories.map((category) => {
                  const catId = category._id || category.id;
                  const isActive =
                    activeCategory &&
                    ((activeCategory._id && activeCategory._id.toString() === catId.toString()) ||
                      (activeCategory.id && activeCategory.id.toString() === catId.toString()));
                  const itemCount = category.items?.length || 0;

                  return (
                    <button
                      key={catId}
                      type="button"
                      onClick={() => setActiveCategoryId(catId)}
                      style={{
                        backgroundColor: isActive ? accentColor : "var(--theme-background)",
                        borderColor: isActive ? accentColor : "var(--theme-border)",
                        color: isActive ? accentTextColor : "var(--theme-text)",
                      }}
                      className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer hover:opacity-90"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <Utensils className="w-3.5 h-3.5 shrink-0 opacity-85" />
                        <span className="truncate">{category.name}</span>
                      </span>
                      <span className="text-[11px] font-bold opacity-85 shrink-0">{itemCount}</span>
                    </button>
                  );
                })}
              </div>
            </aside>
          )}

          {/* Menu Items Grid */}
          <div className={validCategories.length === 0 ? "lg:col-span-2" : ""}>
            {activeCategory?.description && (
              <p
                className="text-xs sm:text-sm mb-4"
                style={{ color: "var(--theme-text-muted)" }}
              >
                {activeCategory.description}
              </p>
            )}

            {displayItems && displayItems.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5">
                {displayItems.map((item) => {
                  const imageUrl = getItemImageUrl(item.image);

                  return (
                    <article
                      key={item._id || item.id}
                      style={{
                        backgroundColor: "var(--theme-surface)",
                        borderColor: "var(--theme-border)",
                      }}
                      className="flex flex-col sm:flex-row sm:items-center gap-2.5 p-2 sm:pr-3 rounded-xl border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div className="relative w-full sm:w-20 h-24 sm:h-16 rounded-lg overflow-hidden shrink-0 bg-black/5">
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
                          <div className="w-full h-full flex items-center justify-center opacity-30">
                            <Utensils className="w-6 h-6" />
                          </div>
                        )}

                        {item.foodType && (
                          <span
                            title={item.foodType}
                            className="absolute top-1.5 left-1.5 w-3.5 h-3.5 rounded bg-white/95 flex items-center justify-center shadow-xs"
                          >
                            <span
                              className={`w-2 h-2 rounded-full ${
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

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-1">
                          <h4
                            className="text-xs sm:text-[13px] font-bold leading-snug line-clamp-1"
                            style={{ color: "var(--theme-text)" }}
                            title={item.name}
                          >
                            {item.name}
                          </h4>
                          {(item.isBestseller || item.isPopular) && (
                            <Star
                              className="w-3 h-3 shrink-0 mt-0.5 fill-amber-400 text-amber-500"
                              aria-label="Popular"
                            />
                          )}
                        </div>

                        {item.description && (
                          <p
                            className="text-[11px] line-clamp-1 mt-0.5"
                            style={{ color: "var(--theme-text-muted)" }}
                          >
                            {item.description}
                          </p>
                        )}

                        <div className="mt-1 flex items-baseline gap-1.5">
                          <span
                            className="text-lg sm:text-xl font-extrabold leading-none tracking-tight"
                            style={{ color: priceColor }}
                          >
                            ₹{item.price}
                          </span>
                          {item.mrp && item.mrp > item.price && (
                            <span
                              className="text-[11px] line-through"
                              style={{ color: "var(--theme-text-faint)" }}
                            >
                              ₹{item.mrp}
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div
                style={{
                  backgroundColor: "var(--theme-surface)",
                  borderColor: "var(--theme-border)",
                }}
                className="p-10 rounded-xl border text-center space-y-2.5"
              >
                <Utensils className="w-7 h-7 mx-auto opacity-45" />
                <p style={{ color: "var(--theme-text)" }} className="text-sm font-semibold">
                  {activeCategory
                    ? `No dishes found under "${activeCategory.name}"`
                    : "No popular dishes listed"}
                </p>
                <p style={{ color: "var(--theme-text-muted)" }} className="text-xs max-w-sm mx-auto">
                  Explore our full menu by scanning the QR code at your table.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
