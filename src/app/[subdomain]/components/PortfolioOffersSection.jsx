"use client";

import React from "react";
import { Star, Percent, Sparkles } from "lucide-react";
import { toast } from "sonner";

export default function PortfolioOffersSection({ offersSection, activeOffers = [] }) {
  const [savedIds, setSavedIds] = React.useState({});

  const title = offersSection?.content?.title || "Special Offers";
  const description =
    offersSection?.content?.description || "Enjoy tasty savings on your favourite meals.";

  const handleSaveToggle = (id) => {
    setSavedIds((prev) => {
      const next = !prev[id];
      toast.success(next ? "Offer saved to favourites!" : "Offer removed from favourites");
      return { ...prev, [id]: next };
    });
  };

  const handleCopyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success(`Offer code "${code}" copied!`);
    } catch {
      toast.info(`Use code: ${code}`);
    }
  };

  return (
    <section id="offers" className="portfolio-band py-14 sm:py-16">
      <svg
        className="portfolio-crimson-pattern portfolio-crimson-pattern-tr"
        viewBox="0 0 500 500"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M120,-40 C260,30 160,180 340,220 C470,250 510,160 540,120"
          stroke="var(--theme-band-wave)"
          strokeOpacity="0.45"
          strokeWidth="76"
          strokeLinecap="round"
        />
        <path
          d="M220,-50 C340,60 410,10 530,90"
          stroke="var(--theme-band-wave)"
          strokeOpacity="0.32"
          strokeWidth="44"
          strokeLinecap="round"
        />
      </svg>
      <svg
        className="portfolio-crimson-pattern portfolio-crimson-pattern-bl"
        viewBox="0 0 420 340"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="80"
          cy="300"
          r="190"
          stroke="var(--theme-band-wave)"
          strokeOpacity="0.42"
          strokeWidth="64"
        />
      </svg>

      <div className="portfolio-container relative z-10">
        <div className="mb-7">
          <h2 className="portfolio-section-title-band">{title}</h2>
          <p
            className="mt-1.5 text-sm"
            style={{ color: "var(--theme-band-muted)" }}
          >
            {description}
          </p>
        </div>

        {activeOffers && activeOffers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {activeOffers.map((offer) => {
              const id = offer._id || offer.id;
              const isSaved = Boolean(savedIds[id]);
              const valueLabel =
                offer.benefit?.type === "percentage"
                  ? `${offer.benefit.value || 0}% off`
                  : `₹${offer.benefit?.value || 0} off`;
              const kicker = (offer.type || "SPECIAL DEAL").replace(/_/g, " ").toUpperCase();
              const subText =
                offer.minimumOrderAmount > 0
                  ? `On orders above ₹${offer.minimumOrderAmount}`
                  : offer.menuItemName
                  ? `Valid on ${offer.menuItemName}`
                  : offer.dayOfWeek
                  ? `Valid on ${offer.dayOfWeek}`
                  : "Dine-in table offer";
              const promoCode = offer.code || offer.promoCode;

              return (
                <article
                  key={id}
                  className="relative bg-white text-[#24140e] rounded-xl p-5 min-h-[196px] flex flex-col justify-between overflow-hidden shadow-[0_14px_32px_rgba(0,0,0,0.22)] transition-transform duration-200 hover:-translate-y-1"
                >
                  <div className="relative z-10 flex items-center justify-between">
                    <span
                      className="text-[10px] font-extrabold tracking-wider uppercase"
                      style={{ color: "var(--theme-primary)" }}
                    >
                      {kicker}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSaveToggle(id)}
                      aria-label="Save offer"
                      className="p-1 text-[#9e8a80] hover:text-amber-500 transition-colors cursor-pointer"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          isSaved ? "fill-amber-400 text-amber-500" : ""
                        }`}
                      />
                    </button>
                  </div>

                  <div className="relative z-10 mt-1 pr-14">
                    <div
                      className="text-2xl sm:text-[1.7rem] font-extrabold leading-tight tracking-tight"
                      style={{ color: "var(--theme-primary)" }}
                    >
                      {valueLabel}
                    </div>
                    <div className="mt-1 text-xs font-bold text-[#24140e]">
                      {offer.name}
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-[#6b5a52] line-clamp-2">
                      {offer.terms || subText}
                    </p>
                  </div>

                  <div className="relative z-10 mt-4 pt-3 border-t border-black/10 flex items-center justify-between gap-2 text-[11px] text-[#6b5a52]">
                    <span>{offer.minimumOrderAmount > 0 ? `Min ₹${offer.minimumOrderAmount}` : "Table QR Deal"}</span>
                    {promoCode ? (
                      <button
                        type="button"
                        onClick={() => handleCopyCode(promoCode)}
                        className="px-2.5 py-1 rounded-md bg-[#d9e7fa] text-[#27418a] font-extrabold text-[10px] tracking-wider uppercase hover:bg-[#c6dbf8] transition-colors cursor-pointer"
                        title={`Copy ${promoCode}`}
                      >
                        {promoCode}
                      </button>
                    ) : (
                      <span className="px-2.5 py-1 rounded-md bg-[#d9e7fa] text-[#27418a] font-bold text-[10px] tracking-wide uppercase">
                        Dine-in Offer
                      </span>
                    )}
                  </div>

                  <div
                    aria-hidden="true"
                    className="absolute -right-5 -bottom-5 w-24 h-24 rounded-full flex items-center justify-center opacity-10 pointer-events-none"
                    style={{ backgroundColor: "var(--theme-primary)" }}
                  >
                    <Percent className="w-10 h-10" style={{ color: "var(--theme-primary)" }} />
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl bg-white/95 text-[#24140e] p-8 text-center max-w-xl shadow-md">
            <Sparkles className="w-6 h-6 mx-auto mb-2" style={{ color: "var(--theme-primary)" }} />
            <p className="text-sm font-medium text-[#5b4a41]">
              Special offers and discounts will appear here. Dine in and scan your table QR code to unlock exclusive promotions!
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
