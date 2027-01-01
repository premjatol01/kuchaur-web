"use client";

import React, { useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import {
  Tag,
  CheckCircle,
  MessageSquare,
  History,
  TrendingUp,
  Calendar,
  Sparkles,
  RefreshCw,
  Gift,
  ArrowRight,
  ChevronDown,
} from "lucide-react";
import { useMenuOrder, useTableQuote } from "@/store/menuOrderStore";
import { money, offerBadge } from "@/utils/money";
import PageHeader from "@/components/menuComp/PageHeader";
import { toast } from "sonner";

const getIconForType = (type) => {
  switch (type) {
    case "repeat_order":
      return History;
    case "order_value":
      return TrendingUp;
    case "low_traffic":
      return Calendar;
    default:
      return Sparkles;
  }
};

const OffersRewards = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const {
    mobile,
    cartItems,
    offerList: offers,
    quote,
    quoteStatus,
    refreshQuote,
    chooseOffer,
    openOffersModal,
    setActiveTab,
  } = useMenuOrder();

  useTableQuote();
  const [showComparison, setShowComparison] = useState(true);
  const [busy, setBusy] = useState(false);
  const loading = quoteStatus === "loading";
  const tableSpend = quote?.subtotal || 0;
  const isPhoneReady = Boolean(mobile?.verified);
  // The server marks the offer that saves the most on this table
  const bestOffer = offers.find((o) => o.isBestOffer) || null;

  const handleBack = () => {
    setActiveTab("Home");
    const newParams = new URLSearchParams(searchParams.toString());
    newParams.set("tab", "home");
    router.push(`${pathname}?${newParams.toString()}`, { scroll: false });
  };

  const handleAvailOffer = async (offer) => {
    if (!isPhoneReady) {
      toast.info("Please verify your mobile number to apply this offer.");
      openOffersModal("offers");
      return;
    }
    if (!offer.isEligible) {
      toast.info(offer.eligibilityText || "This offer does not apply to your order yet.");
      return;
    }

    setBusy(true);
    const result = await chooseOffer("manual", offer._id || offer.id);
    setBusy(false);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(`"${offer.name}" applied. You save ${money(offer.potentialDiscount)}.`);
    const targetTab = cartItems.length > 0 ? "Cart" : "Table";
    setActiveTab(targetTab);
    if (pathname) {
      const newParams = new URLSearchParams(searchParams?.toString() || "");
      newParams.set("tab", targetTab.toLowerCase());
      router.push(`${pathname}?${newParams.toString()}`, { scroll: false });
    }
  };

  const isCurrentOfferApplied = (offer) => {
    const applied = quote?.appliedOffer;
    if (!applied) return false;
    return String(applied.offerId || applied._id || applied.id) === String(offer._id || offer.id);
  };

  return (
    <div className="px-4 pt-4 pb-28 space-y-4">
      <div className="flex items-center justify-between">
        <PageHeader
          title="Offers & Rewards"
          subtitle="Best offers calculated automatically for your table"
          showBack={true}
          onBack={handleBack}
        />
        <button
          type="button"
          onClick={() => refreshQuote()}
          disabled={loading}
          className="p-2 text-text-muted hover:text-primary transition-colors active:scale-95 rounded-full hover:bg-surface-soft cursor-pointer"
          title="Refresh offers"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {/* Login Alert if no verified mobile */}
      {!isPhoneReady && (
        <div className="bg-warning-light border border-warning/30 rounded-2xl p-4 flex items-start gap-3 shadow-xs">
          <div className="w-8 h-8 rounded-full bg-warning/20 flex items-center justify-center shrink-0 mt-0.5">
            <MessageSquare size={16} className="text-warning" />
          </div>
          <div className="flex-1 text-left">
            <h3 className="text-sm font-bold text-text-primary">
              Mobile Number Required to Avail Offers
            </h3>
            <p className="text-text-secondary text-[11px] mt-1 mb-3 leading-relaxed">
              Discounts can only be availed with a verified mobile number. Enter your number to unlock instant table savings.
            </p>
            <button
              type="button"
              onClick={() => openOffersModal("offers")}
              className="text-xs font-bold text-white bg-warning hover:opacity-90 px-4 py-2 rounded-xl active:scale-95 transition-all shadow-xs cursor-pointer"
            >
              Enter / Verify Mobile
            </button>
          </div>
        </div>
      )}

      {/* Current Spend Context */}
      <div className="bg-surface rounded-2xl p-3.5 border border-border-light flex items-center justify-between text-xs text-text-secondary shadow-xs">
        <span className="flex items-center gap-1.5 font-medium">
          <Gift size={15} className="text-primary" />
          Current Table Order Value:
        </span>
        <span className="font-bold text-text-primary text-sm">
          {money(tableSpend)}
        </span>
      </div>

      {/* Loading state */}
      {loading && offers.length === 0 && (
        <div className="p-12 text-center text-text-muted text-sm flex items-center justify-center gap-2">
          <RefreshCw size={16} className="animate-spin text-primary" />
          Evaluating best offers...
        </div>
      )}

      {/* Empty State when restaurant admin didn't add any offer */}
      {!loading && offers.length === 0 && (
        <div className="p-10 text-center bg-surface rounded-2xl border border-border-light space-y-2">
          <div className="w-12 h-12 rounded-full bg-surface-soft flex items-center justify-center mx-auto text-text-muted">
            <Tag size={20} />
          </div>
          <h3 className="text-sm font-bold text-text-primary">No Active Offers Currently</h3>
          <p className="text-xs text-text-muted max-w-xs mx-auto">
            This restaurant hasn&apos;t listed any promotional offers right now. Check back soon for fresh deals!
          </p>
        </div>
      )}

      {/* Best Offer & Comparison Section */}
      {bestOffer && (
        <div className="bg-gradient-to-br from-amber-500/10 via-primary/5 to-surface rounded-2xl p-4 border border-amber-500/30 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-700 bg-amber-100/90 dark:bg-amber-950/40 px-2.5 py-1 rounded-full border border-amber-300/40">
              <Sparkles size={12} className="text-amber-600" />
              Best Offer Available
            </span>
            {bestOffer.potentialDiscount > 0 && (
              <span className="text-xs font-black text-primary bg-surface px-2.5 py-0.5 rounded-lg border border-primary/20 shadow-xs">
                Save {money(bestOffer.potentialDiscount)}
              </span>
            )}
          </div>

          <div>
            <h3 className="text-base font-extrabold text-text-primary">
              {bestOffer.name} ({offerBadge(bestOffer)})
            </h3>
            <p className="text-xs text-text-muted mt-0.5 leading-relaxed">
              {bestOffer.terms || "Maximum savings offer calculated for your meal."}
            </p>
          </div>

          {/* Avail Best Offer Button */}
          <div className="pt-1">
            {isCurrentOfferApplied(bestOffer) ? (
              <div className="w-full bg-success-light text-primary font-bold text-xs py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 border border-primary/20">
                <CheckCircle size={15} />
                Best Offer Applied to Order
              </div>
            ) : (
              <button
                type="button"
                disabled={busy} onClick={() => handleAvailOffer(bestOffer)}
                className="w-full bg-primary hover:bg-primary-hover active:scale-[0.98] text-white font-bold text-xs py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
              >
                <span>Avail Best Offer Now</span>
                <ArrowRight size={14} />
              </button>
            )}
          </div>

          {/* Offer Comparison Toggle */}
          {offers.length > 1 && (
            <div className="pt-2 border-t border-border-light/60">
              <button
                type="button"
                onClick={() => setShowComparison(!showComparison)}
                className="w-full flex items-center justify-between text-xs font-bold text-text-secondary hover:text-primary transition-colors cursor-pointer"
              >
                <span>Compare All {offers.length} Offers</span>
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-200 ${showComparison ? "rotate-180" : ""}`}
                />
              </button>

              {showComparison && (
                <div className="mt-3 space-y-2">
                  {offers.map((offer) => {
                    const isBest = offer.isBestOffer;
                    const applied = isCurrentOfferApplied(offer);

                    return (
                      <div
                        key={offer.id || offer._id || offer.name}
                        className={`flex items-center justify-between p-2.5 rounded-xl border text-xs ${
                          applied
                            ? "bg-primary/10 border-primary"
                            : isBest
                            ? "bg-amber-500/5 border-amber-300/40"
                            : "bg-surface border-border-light"
                        }`}
                      >
                        <div className="min-w-0 flex-1 pr-2">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-text-primary truncate">
                              {offer.name}
                            </span>
                            {isBest && (
                              <span className="text-[9px] font-bold text-amber-600 bg-amber-100 px-1.5 py-0.2 rounded">
                                Best
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-text-muted truncate">
                            {offerBadge(offer)} · {offer.terms || "Standard terms"}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-extrabold text-primary">
                            -{money(offer.potentialDiscount)}
                          </span>
                          {applied ? (
                            <span className="text-[10px] font-bold text-primary bg-primary/20 px-2 py-1 rounded-md">
                              Applied
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={busy} onClick={() => handleAvailOffer(offer)}
                              className="text-[10px] font-bold text-white bg-primary hover:bg-primary-hover px-2.5 py-1 rounded-md active:scale-95 transition-all cursor-pointer"
                            >
                              Avail
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Detailed Offers List */}
      {offers.length > 0 && (
        <div className="space-y-3 pt-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">
            All Available Promotions
          </h3>

          {offers.map((offer) => {
            const Icon = getIconForType(offer.type);
            const applied = isCurrentOfferApplied(offer);
            const isEligible = offer.isEligible;
            const dealCode =
              (offer.name || "OFFER")
                .replace(/[^A-Za-z0-9]/g, "")
                .toUpperCase()
                .slice(0, 12) || "SPECIAL";

            return (
              <article
                key={offer.id || offer._id || offer.name}
                className={`rounded-2xl border p-4 shadow-2xs transition-all ${
                  applied
                    ? "border-primary bg-orange-50/70"
                    : isEligible
                    ? "border-[#EDE6DA] bg-gradient-to-br from-[#FFFDF9] to-[#FDF6EC]"
                    : "border-border bg-white opacity-80"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#DCEAC8] px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-[#1F4E16]">
                      <Icon size={10} className="text-primary" />
                      {offer.name}
                    </span>
                    <h4 className="mt-1.5 font-display text-lg font-extrabold text-[#1F4E16]">
                      {offer.benefit?.type === "flat" ? "Flat " : "Save "}
                      <span className="text-primary">
                        {offer.benefit?.type === "flat"
                          ? `₹${offer.benefit.value}`
                          : `${offer.benefit?.value || 0}%`}
                      </span>{" "}
                      OFF
                    </h4>
                    <p className="text-xs text-text-secondary mt-0.5 leading-relaxed">
                      {offer.terms || "Special promotional offer applied to eligible orders."}
                    </p>
                  </div>

                  {applied ? (
                    <span className="text-[11px] font-bold text-primary bg-white border border-primary/30 px-3 py-1.5 rounded-xl inline-flex items-center gap-1 shrink-0">
                      <CheckCircle size={13} />
                      Applied
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={busy} onClick={() => handleAvailOffer(offer)}
                      className="offer-cta-glossy rounded-xl px-3.5 py-2 text-[11px] font-bold text-white shrink-0 active:scale-95 transition cursor-pointer"
                    >
                      Apply
                    </button>
                  )}
                </div>

                <div className="mt-3 pt-2.5 border-t border-dashed border-orange-300/70 flex items-center justify-between text-[10px]">
                  <span className="font-semibold text-text-muted">
                    DEAL:{" "}
                    <strong className="font-mono text-primary text-xs">
                      {dealCode}
                    </strong>
                  </span>
                  <span className="text-emerald-700 font-semibold">
                    {offer.isEligible ? `Savings: ${money(offer.potentialDiscount)}` : offer.eligibilityText}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OffersRewards;
