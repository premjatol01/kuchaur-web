"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import {
  Star,
  UtensilsCrossed,
  CheckCircle2,
  Users,
  ChefHat,
  Bell,
  CircleDot,
  Tag,
  Trash2,
  ShieldCheck,
  MessageCircle,
  Sparkles,
  BadgePercent,
  RotateCcw,
} from "lucide-react";
import { useMenuOrder, useMenuOrderStore } from "@/store/menuOrderStore";
import PageHeader from "@/components/menuComp/PageHeader";
import EmptyState from "@/components/menuComp/EmptyState";
import OrderAlertsBanner from "@/components/menuComp/OrderAlertsBanner";
import GuestWifiCard from "../components/GuestWifiCard";
import FollowCampaignBanner from "../components/FollowCampaignBanner";
import { motion } from "framer-motion";
import { formatTableName } from "@/utils/formatTableName";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

const STEPS = [
  {
    key: "received",
    label: "Order received",
    note: "Placed with the kitchen",
    icon: CircleDot,
  },
  {
    key: "preparing",
    label: "Preparing",
    note: "Kitchen is on it",
    icon: ChefHat,
  },
  {
    key: "ready",
    label: "Ready & Served",
    note: "Delivered to table",
    icon: Bell,
  },
];

const statusLabel = {
  received: "Received",
  preparing: "Preparing",
  ready: "Ready",
  delivered: "Delivered",
  served: "Delivered",
  pending: "Received",
  processing: "Preparing",
};

export default function TableSession() {
  const { 
    tableId, 
    tableName,
    verifiedTable,
    verifiedRestaurant,
    activeOrder, 
    sessionOrders,
    selectedOrderId,
    selectActiveOrder,
    currentSession,
    setActiveTab, 
    completeActiveOrder,
    addItem,
    getItemById,
    mobile,
    isOfferApplied,
    appliedOffer,
    removeOffer,
    applyOffer,
    openOffersModal,
    openWaiterModal,
    offers,
    submitReview,
  } = useMenuOrder();

  const [reorderConfirmOpen, setReorderConfirmOpen] = useState(false);
  const [inlineRating, setInlineRating] = useState(0);
  const [inlineNote, setInlineNote] = useState("");
  const [submittingRating, setSubmittingRating] = useState(false);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const rawTable = verifiedTable?.tableName || verifiedTable?.tableNo || verifiedTable?.name || (tableName && tableName.length !== 24 ? tableName : null);
  const displayTableName = formatTableName(rawTable, "Table");

  const currentIndex = activeOrder
    ? activeOrder.status === "delivered"
      ? 2
      : STEPS.findIndex((s) => s.key === activeOrder.status)
    : -1;

  // Real consolidated items total for this active table session (combines all rounds)
  const sessionItemsTotal = (sessionOrders || []).reduce(
    (sum, o) => sum + (Number(o.subtotal) || Number(o.total) || 0),
    0
  );
  const itemTotal = currentSession?.subtotal || sessionItemsTotal || activeOrder?.subtotal || activeOrder?.total || 0;
  
  const gstSettings = verifiedRestaurant?.gstSettings;
  const isGstEnabled = gstSettings?.enabled !== undefined ? Boolean(gstSettings.enabled) : (Boolean(currentSession?.gst && currentSession.gst > 0));
  const gstRate = Number(gstSettings?.percentage ?? 5);
  const chargeType = gstSettings?.chargeType || "exclusive";

  let gstAmount = 0;
  if (currentSession?.gst !== undefined && currentSession?.gst !== null) {
    gstAmount = currentSession.gst;
  } else if (isGstEnabled && gstRate > 0) {
    if (chargeType === "inclusive") {
      gstAmount = Math.round(Math.max(0, itemTotal) * (gstRate / (100 + gstRate)));
    } else {
      gstAmount = Math.round(Math.max(0, itemTotal) * (gstRate / 100));
    }
  }
  
  const offerToUse = currentSession?.appliedOffer || appliedOffer || activeOrder?.appliedOffer;
  const promoName = offerToUse ? offerToUse.name : "Special Offer";
  const promoDescription = offerToUse?.benefit?.type === "flat"
    ? `Flat ₹${offerToUse.benefit.value} off on your order`
    : `${offerToUse?.benefit?.value || 10}% off your order`;

  const discount = isOfferApplied && offerToUse
    ? (offerToUse.benefit?.type === "flat"
        ? Math.min(Number(offerToUse.benefit.value) || 0, itemTotal)
        : Math.round((itemTotal * (Number(offerToUse.benefit?.value) || 0)) / 100))
    : (currentSession?.discount || activeOrder?.discount || 0);

  const grandTotal = (currentSession?.total !== undefined && currentSession?.total !== null && !isOfferApplied)
    ? currentSession.total
    : Math.max(itemTotal + (chargeType === "inclusive" ? 0 : gstAmount) - discount, 0);
  const isMobileRequired = isOfferApplied;

  const handleApplyPromo = () => {
    if (!mobile.verified) {
      toast.info("Please verify your mobile number to avail offers.");
      openOffersModal();
      return;
    }
    applyOffer();
  };

  const handleReceiveOrder = () => {
    completeActiveOrder(activeOrder?.orderId);
    toast.success("Order acknowledged! Enjoy your meal 🍽️");
  };

  const handleConfirmReorder = () => {
    if (!activeOrder?.items || activeOrder.items.length === 0) return;
    let addedCount = 0;
    activeOrder.items.forEach((line) => {
      const catalogItem =
        getItemById(line.menuItemId) ||
        getItemById(line.id) || {
          id: line.menuItemId || line.id,
          title: line.title || line.name,
          name: line.name || line.title,
          price: Number(line.price) || 0,
          imageUrl: line.imageUrl || "",
        };
      const variant = line.variantName
        ? { name: line.variantName, price: Number(line.price) || catalogItem.price }
        : null;
      const qty = Math.max(1, Number(line.quantity) || 1);
      addItem(catalogItem, qty, variant);
      addedCount += qty;
    });
    setReorderConfirmOpen(false);
    if (addedCount > 0) {
      toast.success("Round dishes added to cart!");
      setActiveTab("Cart");
      if (pathname) {
        const newParams = new URLSearchParams(searchParams?.toString() || "");
        newParams.set("tab", "cart");
        router.push(`${pathname}?${newParams.toString()}`, { scroll: false });
      }
    }
  };

  const handleSubmitInlineRating = async () => {
    if (!inlineRating) {
      toast.error("Please select a star rating first");
      return;
    }
    const cleanMob = String(mobile?.number || "").replace(/\D/g, "").slice(-10);
    if (!cleanMob || cleanMob.length !== 10) {
      setActiveTab("Rating");
      if (pathname) {
        const newParams = new URLSearchParams(searchParams?.toString() || "");
        newParams.set("tab", "rating");
        router.push(`${pathname}?${newParams.toString()}`, { scroll: false });
      }
      toast.info("Please enter your mobile number to submit your review.");
      return;
    }
    setSubmittingRating(true);
    const res = await submitReview({
      rating: inlineRating,
      comment: inlineNote.trim(),
      mobileNumber: cleanMob,
    });
    setSubmittingRating(false);
    if (res?.ok) {
      toast.success(`Thanks for rating us ${inlineRating}★!`);
      setInlineRating(0);
      setInlineNote("");
    } else {
      toast.error(res?.error || "Could not submit review right now.");
    }
  };

  return (
    <div className="px-3.5 pt-3.5 pb-28 space-y-4">
      <PageHeader
        title={displayTableName}
        subtitle={
          activeOrder
            ? "Live rounds & order tracking"
            : "Everyone at this table shares one bill"
        }
        showBack={false}
        trailing={
          <button
            type="button"
            onClick={() => {
              setActiveTab("Menu");
              if (pathname) {
                const newParams = new URLSearchParams(searchParams?.toString() || "");
                newParams.set("tab", "menu");
                router.push(`${pathname}?${newParams.toString()}`, { scroll: false });
              }
            }}
            className="rounded-xl border border-orange-200 bg-orange-50 px-2.5 py-1.5 text-[11px] font-bold text-primary active:scale-95 transition cursor-pointer"
          >
            + Add More
          </button>
        }
      />

      {!activeOrder && (!sessionOrders || sessionOrders.length === 0) ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="No active order"
          description="Add a few dishes from the menu and place an order to see live status here."
          actionLabel="Browse menu"
          onAction={() => setActiveTab("Menu")}
        />
      ) : (
        <>
          {/* Live Mobile Order Alerts Opt-In */}
          <OrderAlertsBanner tableName={displayTableName} />

          {/* Info Box */}
          <div className="bg-success-light border border-primary-light/30 rounded-2xl p-3.5 flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-surface flex items-center justify-center shrink-0 mt-0.5">
              <Users size={14} className="text-primary" />
            </div>
            <p className="text-primary/90 text-xs leading-relaxed">
              Everyone ordering from this table QR is combined into one table
              session and one consolidated bill.
            </p>
          </div>

          {/* Order Round Tabs / Selector if multiple orders placed */}
          {sessionOrders && sessionOrders.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              <span className="text-[11px] font-bold text-text-muted uppercase tracking-wider shrink-0 mr-0.5">
                Rounds:
              </span>
              {sessionOrders.map((order, idx) => {
                const isSelected = String(order._id || order.id) === String(activeOrder?.orderId);
                const orderNum = order.orderNumber || `#${idx + 1}`;
                const isOrderServed = (order.items || []).every(
                  (i) => i.status === "served" || i.status === "cancelled"
                );
                return (
                  <button
                    key={order._id || idx}
                    type="button"
                    onClick={() => selectActiveOrder(order._id || order.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 active:scale-95 ${
                      isSelected
                        ? "bg-primary text-text-on-primary shadow-sm shadow-primary/20"
                        : "bg-surface border border-border-light text-text-secondary hover:text-text-primary hover:border-primary/40"
                    }`}
                  >
                    <span>Round #{idx + 1}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                        isSelected
                          ? "bg-black/20 text-white"
                          : isOrderServed
                          ? "bg-success-light text-primary"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {orderNum}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Order Card */}
          {activeOrder && (
            <div className="bg-surface rounded-2xl p-5 border border-border-light shadow-sm">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-text-primary mb-0.5">
                      Current order
                    </h2>
                    {activeOrder.orderNumber && (
                      <span className="text-[11px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                        {sessionOrders?.length > 1
                          ? `Round #${activeOrder.roundNumber || 1} • ${activeOrder.orderNumber}`
                          : activeOrder.orderNumber}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-text-muted">
                    {activeOrder.items.length}{" "}
                    {activeOrder.items.length === 1 ? "dish" : "dishes"}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="bg-success-light text-primary text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                    {activeOrder.status === "delivered" && <CheckCircle2 size={12} />}
                    {statusLabel[activeOrder.status] || "Active"}
                  </span>
                  <span className="text-xl font-extrabold text-text-primary">
                    ₹{activeOrder.total}
                  </span>
                </div>
              </div>

              {/* Timeline */}
              <div className="relative">
                {STEPS.map((step, index) => {
                  const isDone = index <= currentIndex;
                  const isActive = index === currentIndex && activeOrder.status !== "delivered";
                  const Icon = step.icon;

                  return (
                    <div key={step.key} className="flex items-start gap-4 relative">
                      {/* Connector line */}
                      {index < STEPS.length - 1 && (
                        <div
                          className={`absolute left-[19px] top-10 bottom-0 w-0.5 ${
                            index < currentIndex ? "bg-primary" : "bg-border"
                          }`}
                          style={{ height: "calc(100% - 8px)" }}
                        />
                      )}

                      {/* Icon */}
                      <div
                        className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                          isDone
                            ? "bg-primary text-text-on-primary"
                            : "bg-surface-soft text-text-muted"
                        }`}
                      >
                        {isDone && !isActive ? (
                          <CheckCircle2 size={18} />
                        ) : (
                          <Icon size={17} />
                        )}
                        {isActive && (
                          <span className="absolute inset-0 rounded-full bg-primary/30 animate-ping" />
                        )}
                      </div>

                      {/* Text */}
                      <div className="flex-1 flex justify-between items-start pt-1.5 pb-6">
                        <span
                          className={`text-sm font-semibold ${
                            isDone ? "text-text-primary" : "text-text-muted"
                          }`}
                        >
                          {step.label}
                        </span>
                        <span className="text-[11px] text-text-muted text-right max-w-[45%]">
                          {step.note}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Itemized List of Dishes */}
              <div className="mt-2 pt-4 border-t border-border-light space-y-2">
                <p className="text-xs font-bold text-text-primary mb-2">Dishes in this order</p>
                <div className="space-y-1.5 bg-surface-soft/40 rounded-xl p-3 border border-border-light/50">
                  {activeOrder.items.map((item, idx) => (
                    <div key={item.id ? `${item.id}_${item.variantName || idx}` : idx} className="flex justify-between items-center text-xs py-0.5">
                      <span className="text-text-secondary flex items-center gap-2 flex-1 pr-3">
                        <span className="font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded text-[11px]">
                          {item.quantity}x
                        </span>
                        <span className="leading-snug font-medium text-text-primary">
                          {item.title || item.name}
                        </span>
                        {item.variantName && (
                          <span className="text-[10px] font-semibold bg-primary/10 text-primary px-1.5 py-0.5 rounded">
                            {item.variantName}
                          </span>
                        )}
                      </span>
                      <span className="text-text-primary font-semibold shrink-0">
                        ₹{(item.price || 0) * (item.quantity || 1)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Status Actions & One-Tap Reorder */}
              <div className="mt-4 flex items-center gap-2">
                {activeOrder.status === "ready" ? (
                  <motion.button
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    type="button"
                    onClick={handleReceiveOrder}
                    className="flex-[1.6] bg-primary hover:bg-primary-hover active:scale-[0.98] text-white font-display font-bold text-xs rounded-2xl py-3 flex items-center justify-center gap-1.5 transition-all shadow-md shadow-orange-600/20"
                  >
                    <CheckCircle2 size={15} />
                    I&apos;ve received my order
                  </motion.button>
                ) : activeOrder.status === "delivered" ? (
                  <span className="flex-[1.6] rounded-2xl bg-emerald-50 border border-emerald-200 py-3 text-center text-xs font-bold text-emerald-700 inline-flex items-center justify-center gap-1.5">
                    <CheckCircle2 size={14} />
                    Received at Table
                  </span>
                ) : null}

                <button
                  type="button"
                  onClick={() => setReorderConfirmOpen(true)}
                  className="flex-1 rounded-2xl border border-orange-200 bg-orange-50 hover:bg-orange-100 py-3 text-xs font-bold text-primary active:scale-95 transition inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw size={13} />
                  <span>Reorder</span>
                </button>
              </div>
            </div>
          )}

          {/* Multiple Order Rounds at this Table */}
          {sessionOrders && sessionOrders.length > 1 && (
            <div className="bg-surface rounded-2xl p-5 border border-border-light shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-base font-bold text-text-primary">
                  Order Rounds
                </h2>
                <span className="text-xs text-text-muted font-medium bg-surface-soft border border-border-light px-2.5 py-0.5 rounded-full">
                  {sessionOrders.length} rounds placed
                </span>
              </div>
              <div className="space-y-4">
                {sessionOrders.map((order, idx) => {
                  const orderNum = order.orderNumber || idx + 1;
                  const isSelected = String(order._id || order.id) === String(activeOrder?.orderId);
                  const isOrderServed = (order.items || []).every(
                    (i) => i.status === "served" || i.status === "cancelled"
                  );
                  const isOrderPending = (order.items || []).some((i) => i.status === "pending");

                  return (
                    <div
                      key={order._id || idx}
                      onClick={() => selectActiveOrder(order._id || order.id)}
                      className={`cursor-pointer rounded-2xl p-3.5 border transition-all ${
                        isSelected
                          ? "border-primary bg-primary/5 shadow-sm ring-1 ring-primary/20"
                          : "border-border-light bg-surface hover:border-primary/40"
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2.5">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-text-primary">Round #{idx + 1} (Order #{orderNum})</p>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                            isOrderServed
                              ? "bg-success-light text-primary"
                              : isOrderPending
                              ? "bg-amber-100 text-amber-700"
                              : "bg-primary/10 text-primary"
                          }`}>
                            {isOrderServed ? "Served" : isOrderPending ? "Received" : "Preparing"}
                          </span>
                          {isSelected && (
                            <span className="text-[10px] font-bold text-primary bg-primary/15 px-2 py-0.5 rounded-full">
                              Viewing
                            </span>
                          )}
                        </div>
                        <span className="text-sm font-bold text-text-primary">₹{order.total}</span>
                      </div>
                      <div className="space-y-1.5 bg-surface-soft/40 rounded-xl p-3 border border-border-light/50">
                        {(order.items || []).map((item, itemIdx) => {
                          const liveQty = Math.max(0, (item.quantity || 0) - (item.cancelledQty || 0));
                          if (liveQty <= 0) return null;
                          return (
                            <div key={item._id || itemIdx} className="flex justify-between items-start text-xs">
                              <span className="text-text-secondary flex gap-2 flex-1 pr-3 items-center">
                                <span className="font-semibold text-primary">{liveQty}x</span>
                                <span className="leading-snug">{item.name || item.title}</span>
                                {item.variantName && (
                                  <span className="text-[10px] font-semibold bg-primary/10 text-primary px-1.5 py-0.5 rounded">
                                    {item.variantName}
                                  </span>
                                )}
                              </span>
                              <span className="text-text-primary font-medium shrink-0">
                                ₹{item.price * liveQty}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Offer Section — only shown if restaurant offers exist or offer is applied */}
          {isOfferApplied ? (
            <div className="bg-surface rounded-2xl p-4 border border-border-light shadow-sm">
              <div className="flex items-center gap-2.5 mb-2">
                <div className="w-9 h-9 rounded-xl bg-success-light flex items-center justify-center">
                  <Tag size={15} className="text-primary" />
                </div>
                <div className="flex-1">
                  <span className="text-[11px] font-bold text-primary uppercase tracking-wider">
                    {promoName} applied
                  </span>
                  <p className="text-[11px] text-text-muted">
                    {promoDescription}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-primary">
                    -₹{discount}
                  </span>
                  <button onClick={removeOffer} className="p-1.5 hover:bg-danger/10 text-text-muted hover:text-danger rounded-full transition-colors active:scale-95 cursor-pointer">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ) : Array.isArray(offers) && offers.length > 0 ? (
            <div className="bg-surface rounded-2xl p-4 border border-border-light shadow-sm flex justify-between items-center">
               <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                    <Sparkles size={16} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-text-primary">Available Table Offers</h3>
                    <p className="text-[11px] text-text-muted">Save on your total dining bill</p>
                  </div>
               </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("Offers");
                    if (pathname) {
                      const newParams = new URLSearchParams(searchParams?.toString() || "");
                      newParams.set("tab", "offers");
                      router.push(`${pathname}?${newParams.toString()}`, { scroll: false });
                    }
                  }}
                  className="text-primary text-xs font-bold px-3.5 py-2 bg-primary/10 hover:bg-primary/20 rounded-xl transition-all active:scale-95 cursor-pointer"
                >
                  View Offers
                </button>
            </div>
          ) : null}

          {/* Mobile Verification to Avail Offers */}
          <div className="bg-surface rounded-2xl p-4 border border-border-light shadow-sm">
            {!mobile.verified ? (
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles size={16} className="text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-bold text-text-primary">
                      Avail Offers &amp; Updates
                    </h3>
                    <p className="text-xs text-text-muted mt-0.5 leading-relaxed">
                      To apply discount offers and receive live order updates on WhatsApp, please add your mobile number.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={openOffersModal}
                  className="w-full bg-primary hover:bg-primary-hover active:scale-[0.98] text-text-on-primary font-bold text-xs rounded-xl py-3 flex items-center justify-center gap-2 transition-all shadow-md shadow-primary/20"
                >
                  <MessageCircle size={15} />
                  Add Mobile to Avail Offers
                </button>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="w-9 h-9 rounded-xl bg-success-light flex items-center justify-center">
                    <ShieldCheck size={16} className="text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-bold text-text-primary">
                      Mobile Verified
                    </h3>
                    <p className="text-xs font-semibold text-primary">
                      +91 {mobile.number}
                    </p>
                  </div>
                  <span className="text-[10px] font-bold text-primary bg-success-light px-2.5 py-1 rounded-full uppercase tracking-wider">
                    Linked
                  </span>
                </div>
                <p className="text-[11px] text-text-muted bg-success-light/50 rounded-xl p-2.5 text-center mt-2">
                  Order updates &amp; table offers are active on WhatsApp
                </p>
              </div>
            )}
          </div>

          {/* Bill Summary */}
          <div className="bg-surface rounded-2xl p-5 border border-border-light shadow-sm">
            <div className="flex items-center gap-2 mb-5">
              <BadgePercent size={16} className="text-text-muted" />
              <h3 className="text-sm font-bold text-text-primary">
                Bill Summary
              </h3>
            </div>

            <div className="space-y-3 mb-5">
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary font-medium">Items Total</span>
                <span className="font-semibold text-text-primary">₹{itemTotal}</span>
              </div>

              {isGstEnabled && gstAmount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">
                    Taxes (GST {gstRate}%{chargeType === "inclusive" ? " incl." : ""})
                  </span>
                  <span className="font-medium text-text-primary">₹{gstAmount}</span>
                </div>
              )}

              {isOfferApplied && discount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary flex items-center gap-1.5">
                    Offer discount
                    <Sparkles size={12} className="text-primary" />
                  </span>
                  <span className="font-semibold text-primary">-₹{discount}</span>
                </div>
              )}
            </div>

            <div className="border-t border-dashed border-border-light pt-4">
              <div className="flex justify-between items-center">
                <span className="text-base font-bold text-text-primary">
                  Total Bill
                </span>
                <span className="text-xl font-extrabold text-text-primary">
                  ₹{grandTotal}
                </span>
              </div>
              <p className="text-[11px] text-text-muted text-center pt-3 border-t border-dashed border-border-light/60 mt-3">
                Please pay at counter when you finish dining. Restaurant staff will close the session.
              </p>
            </div>
          </div>
        </>
      )}

      {/* "Follow & Win" Table Campaign Banner */}
      <FollowCampaignBanner />

      {/* Guest Wi-Fi Sharing Card */}
      <GuestWifiCard />

      {/* Request Waiter for Help */}
      {verifiedRestaurant?.portalSettings?.waiterRequest?.enabled !== false && (
        <button
          type="button"
          onClick={openWaiterModal}
          className="w-full bg-surface rounded-2xl p-4 border border-border-light shadow-sm flex items-center gap-3 active:scale-[0.98] transition-all text-left cursor-pointer hover:border-primary/40"
        >
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
            <Bell size={18} />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-bold text-text-primary">
              Request Waiter for Help
            </h3>
            <p className="text-[11px] text-text-muted mt-0.5">
              Need water, napkins, bill or assistance?
            </p>
          </div>
          <span className="text-primary text-xs font-bold">Call →</span>
        </button>
      )}

      {/* Inline Rate Experience Card (plus full Rating tab link) */}
      <div className="rounded-2xl border border-border bg-white p-4 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-sm font-bold text-text-primary">
              Rate your dining experience
            </h3>
            <p className="text-[10px] text-text-muted mt-0.5">
              Help {verifiedRestaurant?.name || "us"} serve you better
            </p>
          </div>
          {inlineRating > 0 && (
            <span className="text-xs font-bold text-primary">
              {["", "Poor", "Fair", "Good", "Great", "Loved it!"][inlineRating]}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setInlineRating(n)}
              className={`flex-1 rounded-xl border py-2 text-lg transition active:scale-90 cursor-pointer ${
                n <= inlineRating
                  ? "border-primary bg-orange-50 text-primary"
                  : "border-border bg-surface-soft text-stone-300"
              }`}
              aria-label={`Rate ${n} stars`}
            >
              ★
            </button>
          ))}
        </div>

        <textarea
          rows={2}
          maxLength={300}
          value={inlineNote}
          onChange={(e) => setInlineNote(e.target.value)}
          placeholder="Add a quick note (optional)..."
          className="w-full rounded-xl border border-border bg-surface-soft p-2.5 text-xs outline-none focus:border-primary"
        />

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={submittingRating}
            onClick={handleSubmitInlineRating}
            className="flex-1 rounded-xl bg-primary py-2.5 font-display text-xs font-bold text-white shadow-sm active:scale-95 transition disabled:opacity-60"
          >
            {submittingRating ? "Submitting..." : "Submit Rating"}
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("Rating");
              if (pathname) {
                const newParams = new URLSearchParams(searchParams?.toString() || "");
                newParams.set("tab", "rating");
                router.push(`${pathname}?${newParams.toString()}`, { scroll: false });
              }
            }}
            className="rounded-xl border border-border bg-white px-3 py-2.5 text-xs font-semibold text-text-secondary hover:text-primary active:scale-95 transition"
          >
            Reviews
          </button>
        </div>
      </div>

      {/* One-Tap Reorder Confirmation Modal */}
      {reorderConfirmOpen && activeOrder && (
        <div className="fixed inset-0 max-w-md mx-auto bg-stone-950/70 backdrop-blur-[2px] z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full p-5 text-center shadow-2xl">
            <div className="w-12 h-12 mx-auto rounded-full bg-orange-50 text-primary flex items-center justify-center mb-2.5">
              <RotateCcw size={20} />
            </div>
            <h3 className="font-display text-base font-bold text-text-primary">
              Reorder this round?
            </h3>
            <p className="text-xs text-text-muted mt-1">
              Add all dishes from {activeOrder.orderNumber || "this round"} (₹{activeOrder.total}) to your cart?
            </p>
            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setReorderConfirmOpen(false)}
                className="flex-1 rounded-xl border border-stone-300 py-2.5 text-xs font-bold text-text-secondary active:scale-95 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReorder}
                className="flex-1 rounded-xl bg-primary py-2.5 text-xs font-bold text-white shadow-sm active:scale-95 transition"
              >
                Yes, Reorder
              </button>
            </div>
          </div>
        </div>
      )}

      {/* All Social Media Channels from Admin Portal Handler */}
      {(() => {
        const rawSocial = verifiedRestaurant?.socialLinks || {};
        const ps = verifiedRestaurant?.portalSettings || {};
        const psSocial = ps.socialMedia || {};

        const normalize = (val, type) => {
          if (!val || typeof val !== "string") return "";
          const trimmed = val.trim();
          if (!trimmed) return "";
          if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return trimmed;
          if (type === "whatsapp") {
            const digits = trimmed.replace(/\D/g, "");
            return digits ? `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}` : "";
          }
          if (type === "instagram") return `https://instagram.com/${trimmed.replace(/^@/, "")}`;
          if (type === "facebook") return `https://facebook.com/${trimmed}`;
          if (type === "twitter") return `https://x.com/${trimmed.replace(/^@/, "")}`;
          if (type === "youtube") return trimmed.startsWith("@") ? `https://youtube.com/${trimmed}` : `https://youtube.com/@${trimmed}`;
          return `https://${trimmed}`;
        };

        const instagramUrl =
          normalize(rawSocial.instagram || psSocial.instagram?.url || ps.followCampaign?.instagramUrl, "instagram") ||
          (ps.followCampaign?.instagramHandle
            ? `https://instagram.com/${ps.followCampaign.instagramHandle.replace(/^@/, "")}`
            : "");

        const googleReviewUrl =
          verifiedRestaurant?.googleReviewLink ||
          rawSocial.googleReview ||
          rawSocial.google ||
          psSocial.googleReview?.reviewUrl ||
          "";

        const whatsappUrl = normalize(
          rawSocial.whatsapp ||
          verifiedRestaurant?.contact?.whatsapp ||
          psSocial.whatsapp?.number,
          "whatsapp"
        );

        const facebookUrl = normalize(rawSocial.facebook || psSocial.facebook?.url, "facebook");
        const twitterUrl = normalize(rawSocial.twitter || psSocial.twitter?.url, "twitter");
        const youtubeUrl = normalize(rawSocial.youtube || psSocial.youtube?.url, "youtube");

        const channels = [
          {
            key: "instagram",
            name: "Instagram",
            url: instagramUrl,
            icon: (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
              </svg>
            ),
            hoverClass: "hover:text-[#E1306C] hover:border-[#E1306C]/40 hover:bg-pink-50 dark:hover:bg-pink-950/20",
          },
          {
            key: "google",
            name: "Google Review",
            url: googleReviewUrl,
            icon: (
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
            ),
            hoverClass: "hover:border-blue-400/40 hover:bg-blue-50 dark:hover:bg-blue-950/20",
          },
          {
            key: "whatsapp",
            name: "WhatsApp Support",
            url: whatsappUrl,
            icon: (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
              </svg>
            ),
            hoverClass: "hover:text-[#25D366] hover:border-[#25D366]/40 hover:bg-green-50 dark:hover:bg-green-950/20",
          },
          {
            key: "facebook",
            name: "Facebook",
            url: facebookUrl,
            icon: (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
              </svg>
            ),
            hoverClass: "hover:text-[#1877F2] hover:border-[#1877F2]/40 hover:bg-blue-50 dark:hover:bg-blue-950/20",
          },
          {
            key: "twitter",
            name: "Twitter",
            url: twitterUrl,
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path>
              </svg>
            ),
            hoverClass: "hover:text-black dark:hover:text-white hover:border-gray-400/40 hover:bg-gray-100 dark:hover:bg-gray-800",
          },
          {
            key: "youtube",
            name: "YouTube",
            url: youtubeUrl,
            icon: (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"></path>
                <polygon points="10 15 15 12 10 9 10 15"></polygon>
              </svg>
            ),
            hoverClass: "hover:text-red-600 hover:border-red-600/40 hover:bg-red-50 dark:hover:bg-red-950/20",
          },
        ].filter((ch) => Boolean(ch.url));

        if (channels.length === 0) return null;

        return (
          <div className="pt-2 pb-6 flex flex-col items-center justify-center gap-3">
            <p className="text-[11px] font-semibold text-text-muted uppercase tracking-widest">
              Connect with us
            </p>
            <div className="flex items-center gap-3 flex-wrap justify-center">
              {channels.map((ch) => (
                <a
                  key={ch.key}
                  href={ch.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={ch.name}
                  title={ch.name}
                  className={`w-10 h-10 rounded-full bg-surface shadow-xs border border-border-light flex items-center justify-center text-text-muted ${ch.hoverClass} transition-all active:scale-95`}
                >
                  {ch.icon}
                </a>
              ))}
            </div>
          </div>
        );
      })()}
    </div>
  );
}