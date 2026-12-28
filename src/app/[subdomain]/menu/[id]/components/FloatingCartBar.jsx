"use client";

import React from "react";
import { ChevronRight, ShoppingBag } from "lucide-react";
import { useMenuOrder } from "@/store/menuOrderStore";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

export default function FloatingCartBar() {
  const {
    totalItems,
    finalTotal,
    subtotal,
    setActiveTab,
    verifiedRestaurant,
  } = useMenuOrder();

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handleViewCart = () => {
    setActiveTab("Cart");
    if (pathname) {
      const newParams = new URLSearchParams(searchParams?.toString() || "");
      newParams.set("tab", "cart");
      router.push(`${pathname}?${newParams.toString()}`, { scroll: false });
    }
  };

  if (verifiedRestaurant?.portalSettings?.operations?.enableFloatingCart === false) return null;
  if (totalItems === 0) return null;

  const displayTotal = finalTotal ?? subtotal ?? 0;

  return (
    <div className="fixed bottom-[72px] inset-x-0 max-w-md mx-auto z-25 px-3.5">
      <AnimatePresence>
        <motion.button
          key="floating-cart-bar"
          type="button"
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 24, opacity: 0 }}
          transition={{ type: "spring", stiffness: 420, damping: 32 }}
          onClick={handleViewCart}
          className="w-full bg-gradient-to-r from-[#EA6513] to-red-600 text-white rounded-2xl px-3.5 py-2.5 shadow-xl shadow-orange-600/30 flex items-center justify-between active:scale-[0.99] transition cursor-pointer"
        >
          <div className="flex items-center gap-2.5 text-left min-w-0">
            <div className="bg-white/20 p-1.5 rounded-xl shrink-0">
              <ShoppingBag size={16} strokeWidth={2.2} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold text-orange-100 uppercase tracking-wider leading-tight">
                {totalItems} {totalItems === 1 ? "ITEM" : "ITEMS"} ADDED
              </p>
              <p className="font-display font-extrabold text-sm leading-tight">
                ₹{displayTotal.toLocaleString("en-IN")} total
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 font-bold text-xs bg-white/15 px-2.5 py-1.5 rounded-xl shrink-0">
            <span>View Cart</span>
            <ChevronRight size={14} strokeWidth={2.4} />
          </div>
        </motion.button>
      </AnimatePresence>
    </div>
  );
}
