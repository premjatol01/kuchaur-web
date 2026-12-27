"use client";

import React, { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function PublicGalleryCarousel({
  title = "Our Gallery",
  description = "A little taste of what's on the table.",
  images = [],
}) {
  const validImages = useMemo(
    () => (Array.isArray(images) ? images.filter((img) => img && img.url) : []),
    [images]
  );

  const [currentOffset, setCurrentOffset] = useState(0);

  if (validImages.length === 0) {
    return null;
  }

  const slotClasses = [
    "portfolio-slot-far-left",
    "portfolio-slot-left",
    "portfolio-slot-center",
    "portfolio-slot-right",
    "portfolio-slot-far-right",
  ];

  // For < 5 images, show up to 5 slots when >= 3 images, or clean centered cards for 1-2 images
  const showFullStage = validImages.length >= 3;
  const total = validImages.length;

  const handlePrev = () => setCurrentOffset((prev) => (prev - 1 + total) % total);
  const handleNext = () => setCurrentOffset((prev) => (prev + 1) % total);

  return (
    <section id="gallery" className="portfolio-gallery-section py-14 sm:py-16">
      <div className="portfolio-gallery-glow" aria-hidden="true" />

      <div className="portfolio-container relative z-10 flex items-start justify-between gap-4 mb-7">
        <div>
          <h2 className="portfolio-serif text-3xl sm:text-4xl font-semibold text-[#fffaf2]">
            {title}
          </h2>
          {description && (
            <p className="mt-1.5 text-sm text-[#c7b6ae]">{description}</p>
          )}
        </div>

        {total > 1 && (
          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous photo"
              className="w-9 h-9 rounded-full bg-white/10 border border-white/25 text-[#f4ebe5] grid place-items-center hover:scale-105 transition-transform cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next photo"
              className="w-9 h-9 rounded-full bg-[#f8f1eb] text-[#21100c] grid place-items-center hover:scale-105 transition-transform cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {showFullStage ? (
        <>
          <div className="portfolio-gallery-stage" aria-label="Restaurant photo gallery">
            {slotClasses.map((slotClass, slotIdx) => {
              const itemIndex = (slotIdx + currentOffset + total) % total;
              const img = validImages[itemIndex];
              return (
                <div
                  key={`${slotIdx}-${itemIndex}`}
                  onClick={() => {
                    if (slotIdx < 2) {
                      setCurrentOffset((prev) => (prev - (2 - slotIdx) + total) % total);
                    } else if (slotIdx > 2) {
                      setCurrentOffset((prev) => (prev + (slotIdx - 2)) % total);
                    }
                  }}
                  className={`portfolio-gallery-card ${slotClass}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.resolvedUrl || img.url}
                    alt={img.caption || `Gallery photo ${itemIndex + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              );
            })}
          </div>

          <div className="relative z-10 mt-3 flex items-center justify-center gap-2" role="tablist">
            {validImages.map((_, idx) => {
              const centerIdx = (currentOffset + 2) % total;
              const isActive = idx === centerIdx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentOffset((idx - 2 + total) % total)}
                  aria-label={`Slide ${idx + 1}`}
                  aria-selected={isActive}
                  className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                    isActive ? "w-6 bg-[#f9f2eb]" : "w-1.5 bg-white/35"
                  }`}
                />
              );
            })}
          </div>
        </>
      ) : (
        <div className="portfolio-container relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-3xl">
          {validImages.map((img, idx) => (
            <div
              key={idx}
              className="rounded-2xl overflow-hidden h-64 border-2"
              style={{ borderColor: "var(--theme-primary)" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.resolvedUrl || img.url}
                alt={img.caption || `Gallery photo ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
