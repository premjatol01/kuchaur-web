"use client";

import React from "react";
import { UtensilsCrossed, Armchair, Heart, LayoutGrid, TicketPercent } from "lucide-react";
import { useMenuOrder } from "@/store/menuOrderStore";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

export default function Footer() {
  const { activeTab, setActiveTab, offers, favorites } = useMenuOrder();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const hasOffers = Array.isArray(offers) && offers.length > 0;

  const currentNavItems = [
    { id: "Menu", label: "Menu", icon: UtensilsCrossed },
    { id: "Table", label: "Table", icon: Armchair },
    { id: "Favorites", label: "Favorites", icon: Heart, badge: favorites?.length || 0 },
    { id: "Categories", label: "Categories", icon: LayoutGrid },
    ...(hasOffers ? [{ id: "Offers", label: "Offers", icon: TicketPercent }] : []),
  ];

  const handleTabClick = (tabId) => {
    setActiveTab(tabId);
    if (pathname) {
      const newParams = new URLSearchParams(searchParams?.toString() || "");
      newParams.set("tab", tabId.toLowerCase());
      router.push(`${pathname}?${newParams.toString()}`, { scroll: false });
    }
  };

  return (
    <footer className="fixed bottom-0 left-0 right-0 z-30 max-w-md mx-auto border-t border-border bg-white/95 backdrop-blur-lg pb-safe">
      <nav
        className={`grid ${hasOffers ? "grid-cols-5" : "grid-cols-4"} px-1 pt-1.5 pb-2`}
        aria-label="Main navigation"
      >
        {currentNavItems.map((item) => {
          const isActive =
            activeTab === item.id ||
            (activeTab === "Home" && item.id === "Menu");
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleTabClick(item.id)}
              aria-label={item.label}
              className={`relative flex flex-col items-center gap-1 rounded-xl py-1.5 transition-colors active:scale-95 ${
                isActive ? "text-primary" : "text-text-muted hover:text-text-primary"
              }`}
            >
              <div className="relative">
                <Icon
                  size={20}
                  strokeWidth={isActive ? 2.2 : 1.9}
                  fill={item.id === "Favorites" && isActive ? "currentColor" : "none"}
                />
                {item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-primary text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
                    {item.badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[9.5px] leading-none ${
                  isActive ? "font-bold" : "font-semibold"
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </footer>
  );
}
