"use client";

import React from "react";
import SearchBar from "../components/SearchBar";
import MenuCategories from "../components/MenuCategories";
import AllItems from "../components/AllItems";
import OfferCarousel from "../components/OfferCarousel";
import FloatingCartBar from "../components/FloatingCartBar";
import PopularItems from "../components/PopularItems";
import RecentlyOrders from "../components/RecentlyOrders";
import ComboSection from "../components/ComboSection";
import GuestWifiCard from "../components/GuestWifiCard";
import FollowCampaignBanner from "../components/FollowCampaignBanner";
import { Gamepad2, ChevronRight } from "lucide-react";
import { useMenuOrder } from "@/store/menuOrderStore";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

export default function Home() {
  const { setActiveTab, verifiedRestaurant, selectedCategoryId } = useMenuOrder();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const portalSettings = verifiedRestaurant?.portalSettings;
  const gamesEnabled = portalSettings?.operations?.enableGames !== false;
  const floatingCartEnabled = portalSettings?.operations?.enableFloatingCart !== false;
  const isAllCategories = !selectedCategoryId || selectedCategoryId === "all";

  const handleOpenGames = () => {
    setActiveTab("Games");
    if (pathname) {
      const newParams = new URLSearchParams(searchParams?.toString() || "");
      newParams.set("tab", "games");
      router.push(`${pathname}?${newParams.toString()}`, { scroll: false });
    }
  };

  return (
    <div className="px-3.5 pt-3 pb-32 space-y-4">
      {/* 1. Cream & Green Curved Offer Carousel */}
      <OfferCarousel />

      {/* 2. Search Launcher & Filter Sheet Trigger */}
      <SearchBar />

      {/* 3. Quick Category Pills */}
      <MenuCategories />

      {/* 4. All Menu Items (Horizontal Dish Cards) */}
      <AllItems />

      {/* 5. Combos Section */}
      {isAllCategories && <ComboSection />}

      {/* 6. Bestseller / Popular Dishes */}
      {isAllCategories && <PopularItems />}

      {/* 7. Order Again (from active/previous rounds) */}
      <RecentlyOrders />

      {/* 8. Optional Table Engagement Widgets (Follow Campaign, Wi-Fi, Table Games) */}
      <div className="space-y-3 pt-1">
        <FollowCampaignBanner />
        <GuestWifiCard />
        {gamesEnabled && (
          <button
            type="button"
            onClick={handleOpenGames}
            className="w-full bg-white rounded-2xl p-3.5 border border-border shadow-2xs flex items-center justify-between gap-3 text-left hover:border-purple-400/50 active:scale-[0.98] transition-all cursor-pointer group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                <Gamepad2 size={18} />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-bold text-text-primary leading-tight">
                  Play Table Games
                </h3>
                <p className="text-[10px] text-text-muted mt-0.5 truncate">
                  Trivia, Spin &amp; Tic-Tac-Toe while your food prepares
                </p>
              </div>
            </div>
            <ChevronRight size={16} className="text-text-muted group-hover:text-purple-600 shrink-0" />
          </button>
        )}
      </div>

      {/* 9. Floating Gradient Cart Bar */}
      {floatingCartEnabled && <FloatingCartBar />}
    </div>
  );
}
