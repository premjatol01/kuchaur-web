import React from "react";
import { Star, MessageSquareQuote, ShieldCheck, ExternalLink } from "lucide-react";
import { formatTableName } from "@/utils/formatTableName";

const SERIF_FONT = {
  fontFamily: '"Playfair Display", Georgia, "Times New Roman", serif',
};

function GoogleGIcon({ className = "w-5 h-5" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export default function PublicReviewsSection({
  reviewsSection,
  googleReviewSection,
  googleReviewLink = "",
  reviews = [],
  reviewStats = {},
}) {
  const title = reviewsSection?.content?.title || "Customer Reviews";
  const description =
    reviewsSection?.content?.description ||
    "What our guests say about their dining experience";

  const showGoogleBtn =
    reviewsSection?.content?.showGoogleReviewButton !== undefined
      ? Boolean(reviewsSection.content.showGoogleReviewButton)
      : true;

  const resolvedGoogleLink =
    reviewsSection?.content?.googleReviewLink ||
    googleReviewSection?.content?.googleReviewLink ||
    googleReviewLink ||
    "";
  const googleButtonText =
    reviewsSection?.content?.googleReviewButtonText ||
    googleReviewSection?.content?.buttonText ||
    "Review Us on Google";

  const totalReviews = reviewStats.totalReviews || reviews.length;
  const averageRating =
    reviewStats.averageRating ||
    (reviews.length > 0
      ? Number(
          (
            reviews.reduce((acc, r) => acc + (Number(r.rating) || 5), 0) /
            reviews.length
          ).toFixed(1)
        )
      : 5.0);

  return (
    <section
      id="reviews"
      className="py-12 sm:py-20 bg-[#F9EFE2] border-t border-[#E8D6C3] text-[#2B1B17]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Section Header + Aggregate Rating + Beautiful Google Review Button */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 mb-8 sm:mb-10">
          <div>
            <h3
              style={SERIF_FONT}
              className="text-2xl sm:text-4xl font-bold tracking-tight text-[#2B1B17]"
            >
              {title}
            </h3>
            {description && (
              <p className="text-xs sm:text-sm text-[#6E554B] mt-1.5 sm:mt-2 max-w-xl">
                {description}
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 shrink-0">
            {reviews.length > 0 && (
              <div className="px-4 py-3 rounded-2xl bg-white border border-[#E8D6C3] shadow-xs flex items-center justify-center sm:justify-start gap-3.5">
                <span className="text-2xl sm:text-3xl font-black leading-none text-[#2B1B17]">
                  {averageRating}
                </span>
                <div>
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= Math.round(Number(averageRating))
                            ? "fill-amber-400 text-amber-500"
                            : "text-[#DFD0C0]"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-[11px] text-[#6E554B] mt-0.5">
                    {totalReviews} verified{" "}
                    {totalReviews === 1 ? "review" : "reviews"}
                  </p>
                </div>
              </div>
            )}

            {showGoogleBtn && resolvedGoogleLink && (
              <a
                href={resolvedGoogleLink}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative inline-flex items-center justify-center sm:justify-start gap-3 px-5 py-3 rounded-2xl bg-gradient-to-r from-[#8B1D1D] via-[#9E1F1F] to-[#B42828] text-white shadow-[0_10px_28px_-6px_rgba(139,29,29,0.55)] hover:shadow-[0_16px_34px_-6px_rgba(139,29,29,0.7)] hover:-translate-y-0.5 transition-all duration-300"
              >
                <span className="w-8 h-8 rounded-xl bg-white flex items-center justify-center shadow-xs shrink-0 transition-transform duration-300 group-hover:scale-105">
                  <GoogleGIcon className="w-4 h-4" />
                </span>
                <span className="text-left">
                  <span className="flex items-center gap-0.5 mb-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className="w-2.5 h-2.5 fill-amber-300 text-amber-300"
                      />
                    ))}
                  </span>
                  <span className="block text-xs sm:text-sm font-bold leading-tight">
                    {googleButtonText}
                  </span>
                </span>
                <ExternalLink className="w-3.5 h-3.5 opacity-85 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            )}
          </div>
        </div>

        {/* Reviews Cards Grid */}
        {reviews && reviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {reviews.map((r, idx) => {
              const displayName = r.name || r.customerName || "Diner Guest";
              const initials =
                displayName
                  .split(" ")
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((w) => w[0].toUpperCase())
                  .join("") || "G";

              return (
                <div
                  key={r.id || r._id || idx}
                  className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E8D6C3] shadow-xs flex flex-col justify-between transition-all duration-300 hover:shadow-md hover:-translate-y-1"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-[#F5E6D6] text-[#8B1D1D] font-bold flex items-center justify-center shrink-0 text-sm">
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-bold text-sm text-[#2B1B17] truncate">
                            {displayName}
                          </h4>
                          <div className="flex items-center gap-1.5 flex-wrap text-[11px] text-emerald-700 font-medium">
                            <span className="flex items-center gap-1">
                              <ShieldCheck className="w-3 h-3" />
                              <span>
                                {r.tableName
                                  ? `${formatTableName(r.tableName)} • Dine-in`
                                  : "Verified Guest"}
                              </span>
                            </span>
                            {r.selectedForPortfolio && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FDF5EA] text-[#8B1D1D] border border-[#E8D6C3]">
                                <Star className="w-2.5 h-2.5 fill-current" />
                                <span>Featured</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-0.5 text-amber-500 shrink-0">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= (Number(r.rating) || 5)
                                ? "fill-amber-400 text-amber-500"
                                : "text-[#DFD0C0]"
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    {r.comment ? (
                      <p className="text-xs sm:text-sm text-[#4E3A32] leading-relaxed line-clamp-4 italic">
                        &ldquo;{r.comment}&rdquo;
                      </p>
                    ) : (
                      <p className="text-xs text-[#8C6D62] italic">
                        Left a {r.rating}-star rating for their dining
                        experience.
                      </p>
                    )}
                  </div>

                  <div className="pt-3 mt-4 border-t border-[#F2E6D8] flex items-center justify-between text-[11px]">
                    <span className="text-[#6E554B]">
                      {r.createdAt
                        ? new Date(r.createdAt).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })
                        : "Recent visit"}
                    </span>
                    <span className="font-semibold text-[10px] uppercase tracking-wider text-[#8B1D1D]">
                      Dine-in Experience
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white p-10 rounded-2xl border border-[#E8D6C3] text-center space-y-3 max-w-lg mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-[#FDF5EA] text-[#8B1D1D] flex items-center justify-center mx-auto">
              <MessageSquareQuote className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-base text-[#2B1B17]">
              No customer reviews yet
            </h4>
            <p className="text-xs text-[#6E554B] leading-relaxed max-w-sm mx-auto">
              Verified reviews from diners will appear here. Have you dined with
              us? Share your feedback on Google!
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
