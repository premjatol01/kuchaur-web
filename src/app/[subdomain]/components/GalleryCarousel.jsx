"use client";

import React, { useState } from "react";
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

  if (!Array.isArray(images) || images.length === 0) return null;

  const resolveUrl = (url) => {
    if (!url) return "";
    if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
      return url;
    }
    return `${apiBase}${url.startsWith("/") ? url : `/${url}`}`;
  };

  const total = images.length;
  const currentIdx = ((activeIndex % total) + total) % total;
  const prevIdx = (currentIdx - 1 + total) % total;
  const nextIdx = (currentIdx + 1) % total;

  const handlePrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const handleNext = () => setActiveIndex((prev) => (prev + 1) % total);

  const currentImg = images[currentIdx];
  const prevImg = total > 1 ? images[prevIdx] : null;
  const nextImg = total > 2 ? images[nextIdx] : total === 2 ? images[nextIdx] : null;

  return (
    <section
      id="gallery"
      className="py-16 sm:py-20 bg-[#240606] text-[#FFFDF9] relative overflow-hidden"
    >
      {/* Subtle warm radial glow behind active image */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 50% 60%, rgba(158, 31, 31, 0.35) 0%, rgba(36, 6, 6, 0) 65%)",
        }}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Header Row */}
        <div className="flex items-end justify-between gap-4 mb-10">
          <div>
            <h3
              style={SERIF_FONT}
              className="text-3xl sm:text-4xl font-bold tracking-tight text-white"
            >
              {title}
            </h3>
            {description && (
              <p className="text-xs sm:text-sm text-[#EAD8CE] mt-2 max-w-xl">
                {description}
              </p>
            )}
          </div>

          {total > 1 && (
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous gallery image"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next gallery image"
                className="w-9 h-9 rounded-full bg-white hover:bg-[#FDF5EA] text-[#240606] flex items-center justify-center transition-colors shadow-md cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Spotlight Carousel */}
        <div className="flex items-center justify-center gap-4 sm:gap-6">
          {/* Left peek image */}
          {prevImg && (
            <button
              type="button"
              onClick={handlePrev}
              aria-label="View previous image"
              className="hidden md:block w-1/4 aspect-[4/3] rounded-2xl overflow-hidden border border-white/10 opacity-45 hover:opacity-75 scale-90 transition-all duration-300 shrink-0 cursor-pointer"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolveUrl(prevImg.url)}
                alt={prevImg.caption || "Previous gallery item"}
                className="w-full h-full object-cover"
              />
            </button>
          )}

          {/* Center spotlight image */}
          <div className="w-full md:w-1/2 max-w-xl aspect-[4/3] rounded-2xl overflow-hidden border-2 border-[#C87D4B]/70 shadow-[0_20px_50px_rgba(0,0,0,0.55)] bg-[#1A0404] relative shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={resolveUrl(currentImg.url)}
              alt={currentImg.caption || `Gallery image ${currentIdx + 1}`}
              className="w-full h-full object-cover transition-opacity duration-300"
            />
            {currentImg.caption && (
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent px-4 py-3">
                <p className="text-xs text-white/90 font-medium truncate">
                  {currentImg.caption}
                </p>
              </div>
            )}
          </div>

          {/* Right peek image */}
          {nextImg && (
            <button
              type="button"
              onClick={handleNext}
              aria-label="View next image"
              className="hidden md:block w-1/4 aspect-[4/3] rounded-2xl overflow-hidden border border-white/10 opacity-45 hover:opacity-75 scale-90 transition-all duration-300 shrink-0 cursor-pointer"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolveUrl(nextImg.url)}
                alt={nextImg.caption || "Next gallery item"}
                className="w-full h-full object-cover"
              />
            </button>
          )}
        </div>

        {/* Pagination Dots */}
        {total > 1 && (
          <div className="flex items-center justify-center gap-2 mt-8">
            {images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Go to image ${idx + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === currentIdx
                    ? "w-6 bg-white"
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
