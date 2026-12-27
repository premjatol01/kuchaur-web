import React from "react";
import { Star, MessageSquareQuote, ShieldCheck, ExternalLink } from "lucide-react";
import { formatTableName } from "@/utils/formatTableName";

const SERIF_FONT = {
  fontFamily: '"Playfair Display", Georgia, "Times New Roman", serif',
};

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

  const resolvedGoogleLink =
    googleReviewSection?.content?.googleReviewLink || googleReviewLink || "";
  const googleButtonText =
    googleReviewSection?.content?.buttonText || "Review Us on Google";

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
      className="py-16 sm:py-20 bg-[#F9EFE2] border-t border-[#E8D6C3] text-[#2B1B17]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Section Header + Aggregate Rating + Google Review CTA Button */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <h3
              style={SERIF_FONT}
              className="text-3xl sm:text-4xl font-bold tracking-tight text-[#2B1B17]"
            >
              {title}
            </h3>
            {description && (
              <p className="text-xs sm:text-sm text-[#6E554B] mt-2 max-w-xl">
                {description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            {reviews.length > 0 && (
              <div className="px-4 py-3 rounded-2xl bg-white border border-[#E8D6C3] shadow-xs flex items-center gap-3.5">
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

            {resolvedGoogleLink ? (
              <a
                href={resolvedGoogleLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#9E1F1F] hover:bg-[#821818] text-white font-semibold text-xs sm:text-sm shadow-md transition-all hover:-translate-y-0.5"
              >
                <Star className="w-4 h-4 fill-amber-300 text-amber-300" />
                <span>{googleButtonText}</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-90" />
              </a>
            ) : (
              <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#E8D6C3] text-xs font-semibold text-[#6E554B]">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                <span>5-Star Diner Experiences</span>
              </span>
            )}
          </div>
        </div>

        {/* Reviews Cards Grid */}
        {reviews && reviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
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
                  className="bg-white p-5 rounded-2xl border border-[#E8D6C3] shadow-xs flex flex-col justify-between transition-all hover:shadow-md hover:-translate-y-0.5"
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
