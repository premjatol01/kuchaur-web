"use client";

import React from "react";
import Link from "next/link";
import { Bell, UtensilsCrossed } from "lucide-react";
import { useMenuOrder } from "@/store/menuOrderStore";
import { getBackendOrigin } from "@/utils/apiUrl";
import { formatTableName } from "@/utils/formatTableName";
import { useParams } from "next/navigation";

export default function Header() {
  const {
    tableId,
    tableName,
    verifiedRestaurant,
    verifiedTable,
    locationStatus,
    openWaiterModal,
    openNotifications,
    notifications,
  } = useMenuOrder();
  const params = useParams();

  const subdomain = params?.subdomain || verifiedRestaurant?.subdomain || "";
  const currentTable = params?.id || tableId || verifiedTable?.id || "";

  const isPathMode =
    typeof window !== "undefined" &&
    window.location.pathname.startsWith(`/${subdomain}`);
  const baseWebsitePath = isPathMode ? `/${subdomain}` : "/";
  const websiteUrl = `${baseWebsitePath}${
    currentTable
      ? `?from=menu&table=${encodeURIComponent(currentTable)}`
      : "?from=menu"
  }`;

  const restaurantName = verifiedRestaurant?.name || "Restaurant";
  const rawTable =
    verifiedTable?.tableName ||
    verifiedTable?.tableNo ||
    verifiedTable?.name ||
    (tableName && tableName.length !== 24 ? tableName : null);
  const displayTable = formatTableName(rawTable, "Table");

  const waiterEnabled =
    verifiedRestaurant?.portalSettings?.waiterRequest?.enabled !== false;
  const hasUnreadNotifs = (notifications || []).some((n) => !n.read);

  return (
    <header className="fixed top-0 left-0 right-0 z-30 max-w-md mx-auto bg-white border-b border-border px-3.5 py-3 flex items-center justify-between gap-2">
      {/* Brand + Table-First Indicator (Click logo/title to visit restaurant website) */}
      <Link
        href={websiteUrl}
        title={`Visit ${restaurantName} website`}
        className="flex items-center gap-2.5 min-w-0 group cursor-pointer active:scale-[0.98] transition-transform text-left"
      >
        {verifiedRestaurant?.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={
              verifiedRestaurant.logo.startsWith("http://") ||
              verifiedRestaurant.logo.startsWith("https://")
                ? verifiedRestaurant.logo
                : `${getBackendOrigin()}${
                    verifiedRestaurant.logo.startsWith("/")
                      ? verifiedRestaurant.logo
                      : `/${verifiedRestaurant.logo}`
                  }`
            }
            alt={restaurantName}
            className="w-10 h-10 rounded-xl object-cover border border-border shadow-xs shrink-0"
          />
        ) : (
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shrink-0 shadow-sm shadow-orange-600/20">
            <UtensilsCrossed size={18} strokeWidth={2.2} />
          </div>
        )}

        <div className="min-w-0">
          <h1 className="font-display font-bold text-[15px] text-text-primary truncate leading-tight group-hover:text-primary transition-colors">
            {restaurantName}
          </h1>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                locationStatus?.verified ? "bg-emerald-500 animate-pulse" : "bg-emerald-500"
              }`}
              title={
                locationStatus?.verified
                  ? `Location verified (${locationStatus.distance ?? 0}m on-site)`
                  : "Dine-in session active"
              }
            />
            <span className="text-[11px] text-text-muted">Dine in</span>
            <span className="text-border">•</span>
            <span className="text-[11px] font-bold text-primary truncate">
              {displayTable}
            </span>
          </div>
        </div>
      </Link>

      {/* Right Actions: Waiter Quick Button + Notification Bell */}
      <div className="flex items-center gap-2 shrink-0">
        {waiterEnabled && (
          <button
            type="button"
            onClick={openWaiterModal}
            className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-border bg-white text-text-secondary text-[11px] font-semibold hover:border-primary/40 active:scale-95 transition"
          >
            <Bell size={14} strokeWidth={2.2} className="text-primary" />
            <span>Waiter</span>
          </button>
        )}

        <button
          type="button"
          onClick={openNotifications}
          aria-label="Notifications"
          className="relative flex items-center justify-center w-9 h-9 rounded-xl border border-border bg-white text-text-secondary hover:border-primary/40 active:scale-95 transition"
        >
          <Bell size={16} strokeWidth={2.1} />
          {hasUnreadNotifs && (
            <span className="absolute right-2 top-2 w-1.5 h-1.5 rounded-full bg-primary ring-2 ring-white" />
          )}
        </button>
      </div>
    </header>
  );
}
