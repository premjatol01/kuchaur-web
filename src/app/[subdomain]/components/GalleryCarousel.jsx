"use client";

import React, { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const SERIF_FONT = {
  fontFamily: '"Playfair Display", Georgia, "Times New Roman", serif',
};

export default function GalleryCarousel({
  title = "Our Gallery",
  description = "A little taste of what's on the table.",
  images = [],
  apiBase = "",
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartXRef = useRef(null);

  if (!Array.isArray(images) || images.length === 0) return null;

  const resolveUrl = (url) => {
    if (!url) return "";
    if (
      url.startsWith("http://") ||
      url.startsWith("https://") ||
      url.startsWith("data:")
    ) {
      return url;
    }
    return `${apiBase}${url.startsWith("/") ? url : `/${url}`}`;
  };

  const total = images.length;
  const currentIdx = ((activeIndex % total) + total) % total;

  const handlePrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const handleNext = () => setActiveIndex((prev) => (prev + 1) % total);

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartXRef.current === null || total <= 1) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartXRef.current;
    const delta = touchStartXRef.current - endX;
    touchStartXRef.current = null;
    if (Math.abs(delta) > 40) {
      if (delta > 0) handleNext();
      else handlePrev();
    }
  };

  // Compute relative circular offset (-1, 0, +1, or hidden) for smooth CSS transforms
  const getRelativeOffset = (idx) => {
    if (total === 1) return 0;
    let diff = idx - currentIdx;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  return (
    <section
      id="gallery"
      className="py-12 sm:py-20 lg:py-24 bg-[#240606] text-[#FFFDF9] relative overflow-hidden"
    >
      {/* Subtle warm radial spotlight behind center slide */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 50% 58%, rgba(180, 62, 28, 0.34) 0%, rgba(36, 6, 6, 0) 62%)",
        }}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-12">
          <div>
            <h3
              style={SERIF_FONT}
              className="text-2xl sm:text-4xl font-bold tracking-tight text-white"
            >
              {title}
            </h3>
            {description && (
              <p className="text-xs sm:text-sm text-[#EAD8CE] mt-1.5 sm:mt-2 max-w-xl">
                {description}
              </p>
            )}
          </div>

          {total > 1 && (
            <div className="flex items-center gap-2.5 self-end sm:self-auto shrink-0">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous gallery image"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-all duration-200 hover:scale-105 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next gallery image"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white hover:bg-[#FDF5EA] text-[#240606] flex items-center justify-center transition-all duration-200 hover:scale-105 shadow-md cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Smooth Center-Spotlight Slider Stage (with touch swipe support) */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative h-[230px] sm:h-[340px] md:h-[390px] flex items-center justify-center select-none touch-pan-y"
        >
          {images.map((img, idx) => {
            const offset = getRelativeOffset(idx);
            const absOffset = Math.abs(offset);
            const isCenter = offset === 0;
            const isAdjacent = absOffset === 1 && total >= 2;
            const isFarEdge = absOffset === 2 && total >= 5;

            if (!isCenter && !isAdjacent && !isFarEdge) {
              return (
                <div
                  key={idx}
                  aria-hidden="true"
                  className="absolute w-[76%] sm:w-[54%] md:w-[44%] aspect-[4/3] opacity-0 pointer-events-none transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{
                    transform: `translateX(${offset > 0 ? "125%" : "-125%"}) scale(0.72)`,
                  }}
                />
              );
            }

            const translatePct =
              offset === 0
                ? "0%"
                : offset === -1
                ? "-74%"
                : offset === 1
                ? "74%"
                : offset < 0
                ? "-138%"
                : "138%";

            const scaleVal = isCenter ? 1 : isAdjacent ? 0.84 : 0.7;
            const opacityVal = isCenter ? 1 : isAdjacent ? 0.55 : 0.22;
            const zIdx = isCenter ? 30 : isAdjacent ? 20 : 10;

            return (
              <button
                key={idx}
                type="button"
                onClick={() => !isCenter && setActiveIndex(idx)}
                aria-label={img.caption || `Gallery image ${idx + 1}`}
                className={`absolute w-[78%] sm:w-[58%] md:w-[46%] max-w-[460px] aspect-[4/3] rounded-2xl overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isCenter
                    ? "border-2 border-[#E08A44]/85 shadow-[0_0_48px_rgba(224,138,68,0.32),0_20px_50px_rgba(0,0,0,0.6)] cursor-default"
                    : "border border-white/15 hover:opacity-80 cursor-pointer"
                } ${isFarEdge ? "hidden md:block" : ""}`}
                style={{
                  transform: `translateX(${translatePct}) scale(${scaleVal})`,
                  opacity: opacityVal,
                  zIndex: zIdx,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={resolveUrl(img.url)}
                  alt={img.caption || `Gallery ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
                {isCenter && img.caption && (
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent px-3 sm:px-4 py-2.5 sm:py-3 text-left">
                    <p className="text-[11px] sm:text-xs text-white/95 font-medium truncate">
                      {img.caption}
                    </p>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Pagination Dots */}
        {total > 1 && (
          <div className="flex items-center justify-center gap-2 mt-6 sm:mt-8">
            {images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Go to image ${idx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === currentIdx
                    ? "w-7 bg-white"
                    : "w-2 bg-white/30 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
