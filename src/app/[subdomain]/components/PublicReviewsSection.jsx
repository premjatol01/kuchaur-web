import React from "react";
import { Star, MessageSquareQuote, ShieldCheck, ExternalLink } from "lucide-react";
import { formatTableName } from "@/utils/formatTableName";

export default function PublicReviewsSection({
  reviewsSection,
  googleReviewSection,
  googleReviewFallbackLink = "",
  reviews = [],
  reviewStats = {},
  showGoogleReviewCta = true,
}) {
  const title = reviewsSection?.content?.title || "Customer Reviews";
  const description =
    reviewsSection?.content?.description ||
    "What our guests say about their dining experience";

  const googleContent = googleReviewSection?.content || {};
  const googleButtonText = googleContent.buttonText || "Review Us on Google";
  const googleLink = googleContent.googleReviewLink || googleReviewFallbackLink || "";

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
      style={{
        backgroundColor: "var(--theme-surface-soft)",
        borderColor: "var(--theme-border-subtle)",
      }}
      className="py-14 sm:py-16 border-t"
    >
      <div className="portfolio-container">
        {/* Section Header + Aggregate Rating + Google Review Button */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-9">
          <div>
            <span
              style={{
                backgroundColor: "var(--theme-primary-soft)",
                color: "var(--theme-primary)",
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold mb-2.5"
            >
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>Guest Experiences</span>
            </span>
            <h2 className="portfolio-section-title">{title}</h2>
            {description && (
              <p
                style={{ color: "var(--theme-text-muted)" }}
                className="text-xs sm:text-sm mt-1.5 max-w-xl"
              >
                {description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3.5 shrink-0">
            {reviews.length > 0 && (
              <div
                style={{
                  backgroundColor: "var(--theme-surface)",
                  borderColor: "var(--theme-border)",
                }}
                className="px-4 py-3 rounded-xl border flex items-center gap-3"
              >
                <span
                  style={{ color: "var(--theme-text)" }}
                  className="text-2xl font-black leading-none"
                >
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
                            : "text-slate-300"
                        }`}
                      />
                    ))}
                  </div>
                  <p
                    style={{ color: "var(--theme-text-muted)" }}
                    className="text-[11px] mt-0.5"
                  >
                    {totalReviews} verified {totalReviews === 1 ? "review" : "reviews"}
                  </p>
                </div>
              </div>
            )}

            {showGoogleReviewCta &&
              (googleLink ? (
                <a
                  href={googleLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    backgroundColor: "var(--theme-primary)",
                    color: "var(--theme-primary-text)",
                    boxShadow:
                      "0 8px 20px -6px color-mix(in srgb, var(--theme-primary) 45%, transparent)",
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all hover:opacity-90 hover:-translate-y-0.5"
                >
                  <Star className="w-4 h-4 fill-current" />
                  <span>{googleButtonText}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <span
                  style={{
                    backgroundColor: "var(--theme-surface)",
                    borderColor: "var(--theme-border)",
                    color: "var(--theme-text-muted)",
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold"
                >
                  <Star className="w-3.5 h-3.5" style={{ color: "var(--theme-primary)" }} />
                  <span>{googleButtonText}</span>
                </span>
              ))}
          </div>
        </div>

        {/* Reviews Grid */}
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
                <article
                  key={r.id || r._id || idx}
                  style={{
                    backgroundColor: "var(--theme-surface)",
                    borderColor: "var(--theme-border)",
                  }}
                  className="p-5 rounded-xl border flex flex-col justify-between transition-all hover:shadow-md hover:-translate-y-0.5 duration-200"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          style={{
                            backgroundColor: "var(--theme-primary)",
                            color: "var(--theme-primary-text)",
                          }}
                          className="w-9 h-9 rounded-full font-bold flex items-center justify-center shrink-0 text-xs"
                        >
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <h4
                            style={{ color: "var(--theme-text)" }}
                            className="font-bold text-sm truncate"
                          >
                            {displayName}
                          </h4>
                          <div className="flex items-center gap-1.5 flex-wrap text-[11px] font-medium text-emerald-600">
                            <span className="flex items-center gap-1">
                              <ShieldCheck className="w-3 h-3" />
                              <span>
                                {r.tableName
                                  ? `${formatTableName(r.tableName)} • Dine-in`
                                  : "Verified Guest"}
                              </span>
                            </span>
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
                                : "text-slate-300"
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    {r.comment ? (
                      <p
                        style={{ color: "var(--theme-text)" }}
                        className="text-xs sm:text-sm leading-relaxed line-clamp-4 italic"
                      >
                        &ldquo;{r.comment}&rdquo;
                      </p>
                    ) : (
                      <p
                        style={{ color: "var(--theme-text-muted)" }}
                        className="text-xs italic"
                      >
                        Left a {r.rating}-star rating for their dining experience.
                      </p>
                    )}
                  </div>

                  <div
                    className="pt-3 mt-4 border-t flex items-center justify-between text-[11px]"
                    style={{ borderColor: "var(--theme-border-subtle)" }}
                  >
                    <span style={{ color: "var(--theme-text-muted)" }}>
                      {r.createdAt
                        ? new Date(r.createdAt).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })
                        : "Recent visit"}
                    </span>
                    <span
                      style={{ color: "var(--theme-primary)" }}
                      className="font-bold text-[10px] uppercase tracking-wider"
                    >
                      {r.selectedForPortfolio ? "Featured Pick" : "Dine-in Experience"}
                    </span>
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
            className="p-8 rounded-xl border text-center space-y-3 max-w-lg mx-auto"
          >
            <div
              style={{
                backgroundColor: "var(--theme-primary-soft)",
                color: "var(--theme-primary)",
              }}
              className="w-11 h-11 rounded-xl flex items-center justify-center mx-auto"
            >
              <MessageSquareQuote className="w-5 h-5" />
            </div>
            <h4 style={{ color: "var(--theme-text)" }} className="font-bold text-base">
              No customer reviews yet
            </h4>
            <p
              style={{ color: "var(--theme-text-muted)" }}
              className="text-xs leading-relaxed max-w-sm mx-auto"
            >
              Verified diner reviews submitted from the table menu portal will appear here automatically.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
