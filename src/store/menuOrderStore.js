"use client";

import { getApiUrl } from "@/utils/apiUrl";
import { useEffect, useMemo } from "react";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { toast } from "sonner";
import { readDinerToken, saveDinerToken, tableApi } from "@/services/tableApi";

const STORAGE_KEY = "menu-order-v1";

// A cart left on the phone is kept through a refresh, but not until the next visit.
const CART_KEEP_MS = 3 * 60 * 60 * 1000;

const initialMobile = {
  number: "", // this phone's own number
  masked: "", // the hidden form of the number that owns the table's bill
  otpSent: false,
  verified: false, // may order at this table
  joined: false, // ordering on a bill that another guest's number opened
};

const AUTO_OFFER = { mode: "auto", offerId: null };

/**
 * Works out who this phone is for the table it is at. A number counts as verified only with
 * the server's OTP proof, or when the table already has a verified guest to order with.
 */
function resolveMobile(session, current = initialMobile) {
  const diner = readDinerToken();
  const joined = !diner && Boolean(session?.hasVerifiedOwner);
  return {
    ...current,
    number: diner?.number || current.number || "",
    masked: session?.customerMobile || "",
    verified: Boolean(diner) || joined,
    joined,
  };
}

/** Drops dishes that left the menu and takes the current price for the rest. */
function reconcileCart(items, menuItems, combos) {
  const byId = new Map([...menuItems, ...combos].map((d) => [String(d.id), d]));
  const next = {};
  const removed = [];
  let repriced = false;
  Object.entries(items || {}).forEach(([key, line]) => {
    const dish = byId.get(String(line.id));
    const variant = dish?.hasVariants && line.variantName
      ? dish.variants.find((v) => v.name === line.variantName)
      : null;
    if (!dish || variant?.status === "unavailable" || (dish.hasVariants && line.variantName && !variant)) {
      removed.push(line.title || line.name);
      return;
    }
    const price = Number(variant ? variant.price : line.variantName ? line.price : dish.hasVariants ? line.price : dish.price);
    if (price !== line.price) repriced = true;
    next[key] = price === line.price ? line : { ...line, price };
  });
  return { items: next, removed, repriced };
}

function sanitizeOrderHistory(history) {
  if (!Array.isArray(history)) return [];
  const seen = new Set();
  return history.filter((order) => {
    if (!order) return false;
    const key = order.sessionId || order.id;
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * Derives completed orders strictly belonging to the active table session.
 * Never leaks previous session orders into a new session.
 */
function deriveSessionOrderHistory(orders) {
  if (!Array.isArray(orders)) return [];
  return orders
    .filter((o) =>
      (o.items || []).every(
        (i) => i.status === "served" || i.status === "cancelled"
      )
    )
    .map((o) => ({
      id: o.orderNumber ? `ORD-${o.orderNumber.replace("#", "")}` : String(o._id || o.id),
      sessionId: o.sessionId,
      items: (o.items || [])
        .filter((i) => (i.quantity || 0) - (i.cancelledQty || 0) > 0)
        .map((i) => ({
          id: i.menuItemId || i._id || i.name,
          title: i.name,
          name: i.name,
          price: i.price,
          variantName: i.variantName || null,
          quantity: (i.quantity || 0) - (i.cancelledQty || 0),
          imageUrl: i.imageUrl || "",
        })),
      total: o.total,
      subtotal: o.subtotal,
      discount: o.discount || 0,
      status: "Completed",
      placedAt: o.createdAt,
      completedAt: o.updatedAt,
    }))
    .filter((o) => o.items.length > 0);
}

/**
 * Derives the active order for the Current Order section.
 * Represents a single specific order (not all orders across the entire session).
 * By default selects the latest in-progress order (or latest order placed),
 * or the order specified by selectedOrderId.
 */
function deriveActiveOrder(session, orders, acknowledgedOrderIds = [], selectedOrderId = null) {
  if (!session || !orders || !Array.isArray(orders) || orders.length === 0) return null;

  // Filter valid live orders (ignore completely cancelled orders)
  const validOrders = orders.filter((o) => {
    if (!o) return false;
    if (o.status === "cancelled") return false;
    const hasLiveItems = (o.items || []).some(
      (i) => Math.max(0, (i.quantity || 0) - (i.cancelledQty || 0)) > 0
    );
    return hasLiveItems;
  });

  if (validOrders.length === 0) return null;

  // Find target order
  let targetOrder = null;
  if (selectedOrderId) {
    targetOrder = validOrders.find(
      (o) => String(o._id || o.id) === String(selectedOrderId)
    );
  }

  if (!targetOrder) {
    // Pick the latest in-progress order (i.e. not yet fully served, or served but not acknowledged)
    const inProgressOrders = validOrders.filter((o) => {
      const liveItems = (o.items || []).filter(
        (i) => Math.max(0, (i.quantity || 0) - (i.cancelledQty || 0)) > 0
      );
      const isServed = liveItems.length > 0 && liveItems.every((i) => i.status === "served");
      const isAcked = (acknowledgedOrderIds || []).includes(String(o._id || o.id));
      return liveItems.length > 0 && (!isServed || !isAcked);
    });

    if (inProgressOrders.length > 0) {
      targetOrder = inProgressOrders[inProgressOrders.length - 1];
    } else {
      // If all orders are delivered/served, show the latest order placed
      targetOrder = validOrders[validOrders.length - 1];
    }
  }

  if (!targetOrder) return null;

  // Extract ONLY the items belonging to this particular order
  const orderItems = (targetOrder.items || [])
    .filter((i) => Math.max(0, (i.quantity || 0) - (i.cancelledQty || 0)) > 0)
    .map((item) => {
      const liveQty = Math.max(0, (item.quantity || 0) - (item.cancelledQty || 0));
      return {
        id: item.menuItemId || item.itemId || item._id || item.id || item.name,
        _id: item._id || item.id,
        menuItemId: item.menuItemId || item.itemId,
        title: item.name || item.title,
        name: item.name || item.title,
        price: Number(item.price) || 0,
        variantName: item.variantName || null,
        quantity: liveQty,
        imageUrl: item.imageUrl || "",
        status: item.status || "pending",
      };
    });

  if (orderItems.length === 0) return null;

  // Determine timeline status for this particular order
  let orderStatus = "ready";
  if (orderItems.some((i) => i.status === "pending")) {
    orderStatus = "received";
  } else if (orderItems.some((i) => i.status === "processing")) {
    orderStatus = "preparing";
  } else {
    // All items served
    const isAcked = (acknowledgedOrderIds || []).includes(String(targetOrder._id || targetOrder.id));
    if (isAcked) {
      orderStatus = "delivered";
    } else {
      orderStatus = "ready";
    }
  }

  // Calculate this particular order's subtotal and total
  const orderSubtotal = targetOrder.subtotal !== undefined
    ? Number(targetOrder.subtotal)
    : orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const orderDiscount = Number(targetOrder.discount) || 0;
  const orderTotal = targetOrder.total !== undefined
    ? Number(targetOrder.total)
    : Math.max(0, orderSubtotal - orderDiscount);

  // Find round number index in the whole session
  const orderIndex = orders.findIndex(
    (o) => String(o._id || o.id) === String(targetOrder._id || targetOrder.id)
  );
  const roundNumber = orderIndex >= 0 ? orderIndex + 1 : 1;

  return {
    id: targetOrder.orderNumber
      ? `ORD-${targetOrder.orderNumber.replace("#", "")}`
      : String(targetOrder._id || targetOrder.id),
    orderId: String(targetOrder._id || targetOrder.id),
    orderNumber: targetOrder.orderNumber || `#${roundNumber}`,
    roundNumber,
    sessionId: targetOrder.sessionId || session._id,
    items: orderItems,
    subtotal: orderSubtotal,
    discount: orderDiscount,
    total: orderTotal,
    appliedOffer: targetOrder.appliedOffer || null,
    status: orderStatus,
    placedAt: targetOrder.createdAt || session.startedAt,
    totalRounds: orders.length,
  };
}

let quoteTicket = 0;

const cartPayload = (items) =>
  Object.values(items || {}).map(({ id, title, name, price, quantity, variantName }) => ({
    id,
    title: title || name,
    price,
    quantity,
    variantName: variantName || null,
  }));

export const useMenuOrderStore = create(
  persist(
    (set, get) => ({
      // ---------------------------------------------------------------
      // State
      // ---------------------------------------------------------------
      items: {}, // cart items keyed by id -> { ...item, quantity }
      favorites: [], // array of item ids
      activeTab: "Menu",
      selectedCategoryId: "all",
      searchQuery: "",
      filters: { veg: false, nonveg: false, bestseller: false, under250: false },
      sortBy: "recommended",
      searchOpen: false,
      filterSheetOpen: false,
      notificationsOpen: false,
      detailDishId: null,
      notifications: [],
      isCartExpanded: true,
      tableId: null,
      tableName: null,
      verifiedRestaurant: null,
      verifiedTable: null,
      verificationStatus: "idle", // 'idle' | 'loading' | 'success' | 'error'
      verificationError: null,

      currentSession: null, // live active table session from backend
      sessionOrders: [], // all orders placed during this session
      selectedOrderId: null, // ID of the specific order currently being viewed/tracked
      activeOrder: null, // derived active order view for that specific order
      acknowledgedOrderIds: [], // IDs of served orders acknowledged by customer ("I've received my order")
      orderHistory: [], // completed historical orders
      isSubmittingOrder: false,

      // Mobile Device Geolocation & Geofence Verification Status
      locationStatus: {
        checked: false,
        enabled: false,
        verified: false,
        distance: null,
        coords: null,
        message: null,
      },
      setLocationStatus: (status) =>
        set((state) => ({
          locationStatus: { ...state.locationStatus, ...status },
        })),

      // Live menu data fetched from the restaurant's dashboard
      categories: [],
      menuItems: [],
      combos: [],
      offers: [],
      menuLoading: false,

      offersModalOpen: false,
      offersModalContext: "offers",
      waiterModalOpen: false,
      gamesModalOpen: false,
      mobile: initialMobile,
      pendingTableShift: null, // { fromTableId, fromTableName, toTableId, toTableName }
      setPendingTableShift: (data) => set({ pendingTableShift: data }),
      clearPendingTableShift: () => set({ pendingTableShift: null }),
      offerChoice: AUTO_OFFER, // kept on the phone until the first order, then on the table's bill
      offerList: [], // every running offer with what it saves on this table
      quote: null, // the server's bill for the table plus this cart
      quoteStatus: "idle", // 'idle' | 'loading' | 'ready' | 'error'
      cartScope: null, // { restaurantId, at } the restaurant this cart belongs to

      reviews: [],
      reviewsLoading: false,

      // ---------------------------------------------------------------
      // Offer actions
      // ---------------------------------------------------------------
      // The server decides what an offer is worth, on the whole table's bill.
      refreshQuote: async () => {
        const state = get();
        const restaurantId = state.verifiedRestaurant?.subdomain || state.verifiedRestaurant?.id;
        if (!restaurantId || !state.tableId) return;
        const ticket = ++quoteTicket;
        set({ quoteStatus: state.quote ? "ready" : "loading" });
        const { ok, json } = await tableApi("/public/offers/check-eligibility", {
          method: "POST",
          body: {
            restaurantId,
            tableId: state.tableId,
            items: cartPayload(state.items),
            offerChoice: state.offerChoice,
          },
        });
        if (ticket !== quoteTicket) return; // a newer cart is already being priced
        if (!ok) {
          set({ quote: null, quoteStatus: "error" });
          return;
        }
        set({ offerList: json.data || [], quote: json.preview || null, quoteStatus: "ready" });
      },

      chooseOffer: async (mode, offerId = null) => {
        const choice = { mode, offerId };
        const state = get();
        if (state.currentSession) {
          const { ok, json } = await tableApi("/orders/public/session/offer", {
            method: "POST",
            body: { subdomain: state.verifiedRestaurant?.subdomain, tableId: state.tableId, ...choice },
          });
          if (!ok) return { ok: false, error: json?.message || "Could not change the offer. Please try again." };
          if (json.data?.session) get().updateLiveSession(json.data.session, json.data.orders);
        }
        set({ offerChoice: choice });
        await get().refreshQuote();
        return { ok: true };
      },

      // ---------------------------------------------------------------
      // Cart actions
      // ---------------------------------------------------------------
      addItem: (item, quantity = 1, variant = null) =>
        set((state) => {
          const variantName = variant?.name || item.variantName || null;
          const price = variant?.price !== undefined ? Number(variant.price) : Number(item.price) || 0;
          const cartKey = item.cartKey || (variantName ? `${item.id}_${variantName}` : item.id);
          const existing = state.items[cartKey];
          return {
            items: {
              ...state.items,
              [cartKey]: {
                ...item,
                id: item.id,
                cartKey,
                variantName,
                price,
                quantity: (existing?.quantity ?? 0) + quantity,
              },
            },
          };
        }),

      setQuantity: (cartKeyOrId, quantity) =>
        set((state) => {
          const key = state.items[cartKeyOrId] ? cartKeyOrId : Object.keys(state.items).find((k) => state.items[k].id === cartKeyOrId);
          if (!key) return {};
          const existing = state.items[key];
          if (quantity <= 0) {
            const { [key]: _removed, ...rest } = state.items;
            return { items: rest };
          }
          return { items: { ...state.items, [key]: { ...existing, quantity } } };
        }),

      increment: (item, variant = null) => {
        const variantName = variant?.name || item.variantName || null;
        const cartKey = item.cartKey || (variantName ? `${item.id}_${variantName}` : item.id);
        const existing = get().items[cartKey];
        if (existing) {
          get().setQuantity(cartKey, existing.quantity + 1);
        } else {
          get().addItem(item, 1, variant);
        }
      },

      decrement: (cartKeyOrId) => {
        const existing = get().items[cartKeyOrId];
        if (existing) {
          get().setQuantity(cartKeyOrId, existing.quantity - 1);
        } else {
          const found = Object.values(get().items).find((i) => i.id === cartKeyOrId);
          if (found) {
            get().setQuantity(found.cartKey || found.id, found.quantity - 1);
          }
        }
      },

      removeItem: (cartKeyOrId) =>
        set((state) => {
          const key = state.items[cartKeyOrId] ? cartKeyOrId : Object.keys(state.items).find((k) => state.items[k].id === cartKeyOrId);
          if (!key) return {};
          const { [key]: _removed, ...rest } = state.items;
          return { items: rest };
        }),

      clearCart: () => set({ items: {} }),

      handleFavoritesUpdated: (favorites) =>
        set({ favorites: Array.isArray(favorites) ? favorites.map(String) : [] }),

      toggleFavorite: async (id) => {
        if (!id) return;
        const itemId = String(id);
        const previousFavorites = get().favorites || [];
        const isCurrentlyFav = previousFavorites.some((favId) => String(favId) === itemId);
        const nextFavorites = isCurrentlyFav
          ? previousFavorites.filter((favId) => String(favId) !== itemId)
          : [...previousFavorites, itemId];

        // Optimistic update so UI reflects immediately
        set({ favorites: nextFavorites });

        const state = get();
        const subdomain =
          state.verifiedRestaurant?.subdomain ||
          (typeof window !== "undefined" ? window.location.pathname.split("/")[1] : "");
        const tableId =
          state.verifiedTable?.tableId ||
          state.verifiedTable?.id ||
          state.verifiedTable?._id ||
          state.tableId;
        const sessionId = state.currentSession?._id;

        // Before the first order the phone keeps favourites and sends them with that order.
        if (!sessionId) return;
        const { ok, json } = await tableApi("/orders/public/session/favorite", {
          method: "POST",
          body: { subdomain, tableId, itemId },
        });
        if (!ok) {
          set({ favorites: previousFavorites });
          return;
        }
        if (json.data?.persisted && Array.isArray(json.data.favorites)) {
          set({ favorites: json.data.favorites.map(String) });
        }
      },

      // ---------------------------------------------------------------
      // Navigation / UI state
      // ---------------------------------------------------------------
      setActiveTab: (tab) => set({ activeTab: tab, isCartExpanded: true }),
      setSelectedCategoryId: (id) => set({ selectedCategoryId: id }),
      setSearchQuery: (query) => set({ searchQuery: query }),
      setCartExpanded: (value) => set({ isCartExpanded: value }),
      setTableId: (id) => set({ tableId: id }),
      setTableName: (name) => set({ tableName: name }),

      setSelectedOrderId: (id) => {
        const cleanId = id ? String(id) : null;
        const { currentSession, sessionOrders, acknowledgedOrderIds = [] } = get();
        const derived = deriveActiveOrder(currentSession, sessionOrders, acknowledgedOrderIds, cleanId);
        set({
          selectedOrderId: cleanId,
          activeOrder: derived,
        });
      },

      setVerifiedSession: ({ restaurant, table, session, orders, otherActiveTable }) => {
        const acknowledgedIds = get().acknowledgedOrderIds || [];
        const previousSessionId = get().currentSession?._id;
        const currentSessionId = session?._id;
        const isNewSession = !currentSessionId || (previousSessionId && String(previousSessionId) !== String(currentSessionId));
        const selectedId = isNewSession ? null : get().selectedOrderId;
        const derived = deriveActiveOrder(session, orders, acknowledgedIds, selectedId);
        const resolvedMobile = resolveMobile(session, get().mobile);

        // Ask for the number as soon as the QR is scanned, unless this table can already order
        const shouldOpenOffersModal = !resolvedMobile.verified && (resolvedMobile.number || "").length < 10;

        // Keep what was picked at this restaurant earlier in this visit
        const restaurantId = String(restaurant?.id || restaurant?._id || "");
        const scope = get().cartScope;
        const sameVisit = scope?.restaurantId === restaurantId && Date.now() - scope.at < CART_KEEP_MS;

        // Derive completed order history strictly from the current table session's orders
        const sessionHistory = deriveSessionOrderHistory(orders);

        // Resolve friendly table name configured by restaurant admin
        const resolvedTableName =
          table?.tableName ||
          table?.tableNo ||
          table?.name ||
          (table?.tableId && table.tableId.length !== 24 ? table.tableId : null);

        const newTableId = table?.id || table?.tableId || table?._id || null;
        const previousTableId = get().tableId;
        const prevSession = get().currentSession;
        const prevOrders = get().sessionOrders;
        const hasPrevOrders = prevSession && prevSession.status === 'active' && Array.isArray(prevOrders) && prevOrders.length > 0;

        // Check if customer moved tables with active orders
        let shiftData = null;
        if (hasPrevOrders && previousTableId && newTableId && String(previousTableId) !== String(newTableId)) {
          shiftData = {
            fromTableId: previousTableId,
            fromTableName: get().tableName || 'Previous Table',
            toTableId: newTableId,
            toTableName: resolvedTableName || 'New Table',
            orders: prevOrders,
            session: prevSession
          };
        } else if (otherActiveTable) {
          shiftData = {
            fromTableId: otherActiveTable.tableId,
            fromTableName: otherActiveTable.tableName,
            toTableId: newTableId,
            toTableName: resolvedTableName || 'New Table',
            orderCount: otherActiveTable.orderCount
          };
        }

        const keepPrevSession = hasPrevOrders && previousTableId && newTableId && String(previousTableId) !== String(newTableId);

        set({
          verifiedRestaurant: restaurant,
          verifiedTable: table,
          tableId: newTableId,
          tableName: resolvedTableName || get().tableName || null,
          currentSession: keepPrevSession ? prevSession : (session || null),
          sessionOrders: keepPrevSession ? prevOrders : (orders || []),
          selectedOrderId: selectedId || (derived ? derived.orderId : null),
          activeOrder: derived,
          orderHistory: sessionHistory,
          items: sameVisit ? get().items : {},
          offerChoice: sameVisit && !session ? get().offerChoice || AUTO_OFFER : AUTO_OFFER,
          cartScope: { restaurantId, at: Date.now() },
          quote: null,
          offerList: [],
          favorites: session ? (session.favorites || []).map(String) : sameVisit ? get().favorites || [] : [],
          acknowledgedOrderIds: isNewSession && !hasPrevOrders ? [] : acknowledgedIds,
          mobile: resolvedMobile,
          offersModalOpen: shouldOpenOffersModal,
          pendingTableShift: shiftData,
          verificationStatus: "success",
          verificationError: null,
        });
      },

      setVerificationError: (err) =>
        set({
          verificationStatus: "error",
          verificationError: err,
        }),

      setVerificationLoading: () =>
        set({
          verificationStatus: "loading",
          verificationError: null,
        }),

      updateLiveSession: (session, orders) => {
        const acknowledgedIds = get().acknowledgedOrderIds || [];
        const selectedId = get().selectedOrderId;
        const derived = deriveActiveOrder(session, orders, acknowledgedIds, selectedId);
        const sessionHistory = deriveSessionOrderHistory(orders);

        set((state) => ({
          currentSession: session || null,
          sessionOrders: orders || [],
          selectedOrderId: selectedId || (derived ? derived.orderId : null),
          activeOrder: derived,
          orderHistory: sessionHistory,
          favorites: session?.favorites !== undefined ? (session.favorites || []).map(String) : state.favorites,
          mobile: resolveMobile(session, state.mobile),
          // Another phone at the table may have opened the bill while this one was asking for a number
          offersModalOpen: session?.hasVerifiedOwner && state.offersModalContext !== "review" ? false : state.offersModalOpen,
        }));
      },

      endLiveSession: () => {
        set({
          currentSession: null,
          sessionOrders: [],
          selectedOrderId: null,
          activeOrder: null,
          acknowledgedOrderIds: [],
          orderHistory: [],
          items: {},
          favorites: [],
          mobile: resolveMobile(null, initialMobile),
          offerChoice: AUTO_OFFER,
          quote: null,
          offerList: [],
        });
      },

      // ---------------------------------------------------------------
      // Polling & Live Session Sync
      // ---------------------------------------------------------------
      pollTableSession: async (subdomain, tableId) => {
        const resolvedSubdomain = subdomain || get().verifiedRestaurant?.subdomain;
        const resolvedTableId =
          tableId ||
          get().verifiedTable?.tableId ||
          get().verifiedTable?.id ||
          get().tableId;
        if (!resolvedSubdomain || !resolvedTableId) return;

        const { ok, json } = await tableApi(
          `/orders/public/session/${encodeURIComponent(resolvedSubdomain)}/${encodeURIComponent(resolvedTableId)}`
        );
        if (!ok) return; // tried again on the next tick
        const { session, orders } = json.data;
        if (session) get().updateLiveSession(session, orders);
        else if (get().currentSession) get().endLiveSession(); // the counter closed this bill
      },

      // ---------------------------------------------------------------
      // Fetch Live Menu Data (Categories, Items, Combos) from Dashboard
      // ---------------------------------------------------------------
      fetchMenuData: async (subdomain) => {
        const resolvedSubdomain = subdomain || get().verifiedRestaurant?.subdomain;
        if (!resolvedSubdomain) return;

        set({ menuLoading: true });
        const apiUrl = getApiUrl();
        const baseUrl = apiUrl.replace("/api", "");

        const resolveImage = (img, fallback = "") => {
          if (!img) return fallback;
          if (img.startsWith("http") || img.startsWith("data:") || img.startsWith("blob:")) return img;
          return `${baseUrl}${img.startsWith("/") ? "" : "/"}${img}`;
        };

        try {
          const res = await fetch(
            `${apiUrl}/menu/public/${encodeURIComponent(resolvedSubdomain)}`,
            { cache: "no-store" }
          );
          const json = await res.json().catch(() => null);

          if (res.ok && json?.success) {
            const rawCategories = json.data?.categories || [];
            const rawItems = json.data?.items || [];
            const rawCombos = json.data?.combos || [];
            const rawOffers = json.data?.offers || [];

            const EMOJIS = ["🍕", "🍔", "☕", "🍜", "🥗", "🍰", "🥤", "🍱", "🍛", "🌮", "🍦", "🥪"];

            const categories = rawCategories.map((cat, idx) => ({
              id: cat._id || cat.id,
              _id: cat._id || cat.id,
              name: cat.name,
              description: cat.description || "",
              image: resolveImage(cat.image, ""),
              imageUrl: resolveImage(cat.image, ""),
              emoji: EMOJIS[idx % EMOJIS.length],
              itemCount: rawItems.filter(
                (i) =>
                  String(i.categoryId?._id || i.categoryId) ===
                  String(cat._id || cat.id)
              ).length,
              status: cat.status,
              isTopCategory: Boolean(cat.isTopCategory),
            }));

            const menuItems = rawItems.map((item) => ({
              id: item._id || item.id,
              _id: item._id || item.id,
              title: item.name || item.title,
              name: item.name || item.title,
              price: Number(item.price) || 0,
              mrp: Number(item.mrp) || Number(item.price) || 0,
              categoryId: item.categoryId?._id
                ? String(item.categoryId._id)
                : item.categoryId
                ? String(item.categoryId)
                : "",
              description: item.description || "",
              imageUrl: resolveImage(
                item.image,
                "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80"
              ),
              foodType: item.foodType || "veg",
              rating: Number(item.rating) || 4.6,
              reviewsCount: Number(item.reviewsCount) || Number(item.reviews) || 120,
              hasVariants: Boolean(item.hasVariants),
              variants: Array.isArray(item.variants) ? item.variants : [],
              isPopular: !!item.isPopular,
              isBestseller: !!item.isBestseller || !!item.isPopular,
              status: item.status,
            }));

            const combos = rawCombos.map((combo) => ({
              id: combo._id || combo.id,
              _id: combo._id || combo.id,
              title: combo.name || combo.title,
              name: combo.name || combo.title,
              price: Number(combo.price) || 0,
              mrp:
                Number(combo.mrp) ||
                (Number(combo.price) ? Number(combo.price) + 100 : 0),
              badge: combo.badge || "SAVE MORE",
              imageUrl: resolveImage(
                combo.image,
                "https://images.unsplash.com/photo-1550547660-d9450f859349?w=600&auto=format&fit=crop&q=80"
              ),
              description: combo.description || "",
              itemIds: combo.itemIds || [],
              status: combo.status,
            }));

            const currentSelected = get().selectedCategoryId;
            const validCategory =
              currentSelected === "all" ||
              categories.some((c) => String(c.id) === String(currentSelected));

            const cart = reconcileCart(get().items, menuItems, combos);
            if (cart.removed.length) toast.info(`${cart.removed.join(", ")} is no longer available and was removed from your cart.`);
            if (cart.repriced) toast.info("Some prices changed. Your cart shows the new prices.");

            set({
              items: cart.items,
              categories,
              menuItems,
              combos,
              offers: rawOffers,
              verifiedRestaurant: json.data?.restaurant
                ? {
                    ...(get().verifiedRestaurant || {}),
                    ...json.data.restaurant,
                    portalSettings: {
                      ...((get().verifiedRestaurant?.portalSettings) || {}),
                      ...(json.data.restaurant.portalSettings || {}),
                    },
                    socialLinks: {
                      ...((get().verifiedRestaurant?.socialLinks) || {}),
                      ...(json.data.restaurant.socialLinks || {}),
                    },
                  }
                : get().verifiedRestaurant,
              selectedCategoryId: validCategory ? currentSelected : "all",
              menuLoading: false,
            });
          } else {
            set({ menuLoading: false });
          }
        } catch (err) {
          console.error("Failed to fetch public menu:", err);
          set({ menuLoading: false });
        }
      },

      // ---------------------------------------------------------------
      // Offers modal / mobile OTP login
      // ---------------------------------------------------------------
      openOffersModal: (context = "offers") =>
        set({ offersModalOpen: true, offersModalContext: context }),
      closeOffersModal: () =>
        set({ offersModalOpen: false, offersModalContext: "offers" }),
      setOffersModalContext: (context) => set({ offersModalContext: context }),

      openWaiterModal: () => set({ waiterModalOpen: true }),
      closeWaiterModal: () => set({ waiterModalOpen: false }),

      openGamesModal: () => set({ gamesModalOpen: true }),
      closeGamesModal: () => set({ gamesModalOpen: false }),

      openSearch: () => set({ searchOpen: true }),
      closeSearch: () => set({ searchOpen: false }),
      openFilterSheet: () => set({ filterSheetOpen: true }),
      closeFilterSheet: () => set({ filterSheetOpen: false }),
      openNotifications: () => set({ notificationsOpen: true }),
      closeNotifications: () => set({ notificationsOpen: false }),
      openDishDetail: (dishId) => set({ detailDishId: dishId }),
      closeDishDetail: () => set({ detailDishId: null }),

      toggleFilter: (key) =>
        set((state) => {
          const next = { ...(state.filters || {}) };
          if (key === "veg" && !next.veg) next.nonveg = false;
          if (key === "nonveg" && !next.nonveg) next.veg = false;
          next[key] = !next[key];
          return { filters: next };
        }),
      setSortBy: (sortBy) => set({ sortBy: sortBy || "recommended" }),
      resetFilters: () =>
        set({
          selectedCategoryId: "all",
          searchQuery: "",
          filters: { veg: false, nonveg: false, bestseller: false, under250: false },
          sortBy: "recommended",
        }),

      addPortalNotification: ({ id, title, body }) =>
        set((state) => {
          const notifId = id || `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
          if ((state.notifications || []).some((n) => n.id === notifId)) return state;
          return {
            notifications: [
              { id: notifId, title, body, time: "Just now", read: false },
              ...(state.notifications || []).slice(0, 29),
            ],
          };
        }),
      markAllNotificationsRead: () =>
        set((state) => ({
          notifications: (state.notifications || []).map((n) => ({ ...n, read: true })),
        })),

      setMobileNumber: (number) =>
        set((state) => {
          if (number === state.mobile.number) return state;
          // A new number needs its own code
          const diner = readDinerToken();
          if (diner && diner.number !== number) saveDinerToken(null);
          const mobile = resolveMobile(state.currentSession, { ...state.mobile, number, otpSent: false, devCode: undefined });
          return { mobile };
        }),

      sendOtp: async () => {
        const { number } = get().mobile;
        const cleanDigits = (number || "").replace(/\D/g, "").slice(-10);
        if (!/^[6-9]\d{9}$/.test(cleanDigits)) {
          return { ok: false, error: "Enter a valid 10-digit mobile number" };
        }

        const apiUrl = getApiUrl();

        try {
          const res = await fetch(`${apiUrl}/otp/send`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mobile: cleanDigits, channel: "whatsapp" }),
          });

          const json = await res.json().catch(() => null);

          if (!res.ok || !json?.success) {
            return {
              ok: false,
              error: json?.message || "Failed to send OTP. Please try again.",
            };
          }

          set((state) => ({
            mobile: {
              ...state.mobile,
              number: cleanDigits,
              otpSent: true,
              devCode: json.devCode,
            },
          }));

          return { ok: true, devCode: json.devCode, message: json.message };
        } catch (err) {
          console.error("sendOtp error:", err);
          return { ok: false, error: "Network error sending OTP. Please check your connection." };
        }
      },

      syncCustomerSession: async ({ name } = {}) => {
        const state = get();
        const { ok, json } = await tableApi("/orders/public/session/sync-customer", {
          method: "POST",
          body: {
            subdomain: state.verifiedRestaurant?.subdomain,
            tableId: state.tableId,
            name: name || undefined,
          },
        });
        if (!ok) {
          return { ok: false, errorType: json?.errorType, error: json?.message || "Could not link your number to this table. Please try again." };
        }
        const { session, customer, favorites, otherActiveTable } = json.data;
        set((s) => ({
          favorites: s.currentSession
            ? (favorites || []).map(String)
            : Array.from(new Set([...(s.favorites || []), ...(favorites || []).map(String)])),
          currentSession: session || s.currentSession,
          mobile: { ...resolveMobile(session, s.mobile), name: name || customer?.name || "", customerData: customer || null },
          pendingTableShift: otherActiveTable
            ? {
                fromTableId: otherActiveTable.tableId,
                fromTableName: otherActiveTable.tableName,
                toTableId: s.tableId,
                toTableName: s.tableName || "New Table",
                orderCount: otherActiveTable.orderCount,
              }
            : s.pendingTableShift,
          offersModalOpen: false,
        }));
        return { ok: true, data: json.data };
      },

      verifyOtp: async (code) => {
        const cleanCode = (code || "").trim();
        if (!cleanCode || cleanCode.length < 4) {
          return { ok: false, error: "Enter the verification code sent on WhatsApp" };
        }

        const cleanMobile = (get().mobile?.number || "").replace(/\D/g, "").slice(-10);
        const apiUrl = getApiUrl();

        try {
          const res = await fetch(`${apiUrl}/otp/verify`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mobile: cleanMobile, code: cleanCode }),
          });

          const json = await res.json().catch(() => null);

          if (!res.ok || !json?.success) {
            return {
              ok: false,
              error: json?.message || "Invalid or expired OTP. Please try again.",
            };
          }

          saveDinerToken(json.token);
          set((state) => ({
            mobile: { ...resolveMobile(state.currentSession, state.mobile), otpSent: false, devCode: undefined },
            offersModalOpen: false,
          }));

          // The number is verified now. Linking it to the table can also happen with the order.
          const linked = await get().syncCustomerSession();
          return { ok: true, data: linked.data };
        } catch (err) {
          console.error("verifyOtp error:", err);
          return { ok: false, error: "Network error verifying OTP." };
        }
      },

      skipLogin: () => set({ offersModalOpen: false }),

      logoutMobile: () => {
        saveDinerToken(null);
        set((state) => ({ mobile: resolveMobile(state.currentSession, initialMobile) }));
      },

      // ---------------------------------------------------------------
      // Change Table: Transfers active session and orders to new table
      // ---------------------------------------------------------------
      changeTable: async ({ subdomain, toTableId } = {}) => {
        const resolvedSubdomain = subdomain || get().verifiedRestaurant?.subdomain;
        const targetTableId = toTableId || get().pendingTableShift?.toTableId;
        const fromTableId = get().pendingTableShift?.fromTableId || get().tableId;
        const { ok, json } = await tableApi("/orders/public/change-table", {
          method: "POST",
          body: { subdomain: resolvedSubdomain, fromTableId, toTableId: targetTableId },
        });
        if (!ok) {
          return { ok: false, errorType: json?.errorType, error: json?.message || "Could not move your table. Please try again." };
        }

        const { session, orders, table } = json.data;
        const acknowledgedIds = get().acknowledgedOrderIds || [];
        const derived = deriveActiveOrder(session, orders, acknowledgedIds, get().selectedOrderId);
        const sessionHistory = deriveSessionOrderHistory(orders);

        const resolvedTableName =
          table?.tableName ||
          table?.tableNo ||
          table?.name ||
          get().pendingTableShift?.toTableName ||
          "Table";

        set({
          currentSession: session,
          sessionOrders: orders || [],
          activeOrder: derived,
          orderHistory: sessionHistory,
          tableId: table?._id || table?.id || targetTableId,
          tableName: resolvedTableName,
          verifiedTable: {
            ...get().verifiedTable,
            ...table,
            id: table?._id || table?.id || targetTableId,
            tableId: String(table?._id || table?.id || targetTableId),
            tableNo: table?.tableNo || resolvedTableName,
            tableName: resolvedTableName,
          },
          pendingTableShift: null,
        });

        return { ok: true, data: json.data };
      },

      // ---------------------------------------------------------------
      // Place Order: Posts to live backend API & links to table session
      // ---------------------------------------------------------------
      placeOrder: async ({ subdomain, tableId } = {}) => {
        const { items, verifiedRestaurant, isSubmittingOrder, offerChoice, currentSession, favorites } = get();
        if (isSubmittingOrder) return { ok: false, error: "Your order is already being sent." };
        if (Object.keys(items).length === 0) return { ok: false, error: "Your cart is empty" };
        if (verifiedRestaurant?.settings?.acceptOrders === false) {
          return { ok: false, error: "This restaurant is currently not accepting new orders." };
        }

        const mobile = resolveMobile(currentSession, get().mobile);
        if (!mobile.verified) {
          set({ mobile });
          return { ok: false, errorType: "MOBILE_NOT_VERIFIED", error: "Please verify your mobile number with OTP to place your order." };
        }

        set({ isSubmittingOrder: true });
        const resolvedSubdomain = subdomain || verifiedRestaurant?.subdomain;

        // The server checks the distance. It needs a position only when the restaurant set its map location.
        let coords = null;
        const geofence = verifiedRestaurant?.portalSettings?.operations?.geofencing;
        if (geofence?.enabled && verifiedRestaurant?.location?.latitude && typeof window !== "undefined" && navigator?.geolocation) {
          coords = await new Promise((resolve) => {
            navigator.geolocation.getCurrentPosition(
              (p) => resolve({ latitude: p.coords.latitude, longitude: p.coords.longitude }),
              () => resolve(get().locationStatus?.coords || null),
              { enableHighAccuracy: true, timeout: 5000, maximumAge: 60000 }
            );
          });
        }

        const { ok, status, json } = await tableApi("/orders/public/place-order", {
          method: "POST",
          body: {
            subdomain: resolvedSubdomain,
            tableId: tableId || get().tableId,
            items: cartPayload(items),
            customerLatitude: coords?.latitude,
            customerLongitude: coords?.longitude,
            ...(currentSession ? {} : { offerChoice, favorites }),
          },
        });
        set({ isSubmittingOrder: false });

        if (!ok) {
          const errorType = json?.errorType;
          if (errorType === "MOBILE_NOT_VERIFIED") {
            saveDinerToken(null);
            set((state) => ({ mobile: { ...state.mobile, verified: false, joined: false, otpSent: false } }));
          } else if (errorType === "ITEM_UNAVAILABLE" || errorType === "PRICE_CHANGED") {
            await get().fetchMenuData(resolvedSubdomain);
          } else if (errorType === "TABLE_CLOSED") {
            await get().pollTableSession(resolvedSubdomain, tableId);
          } else if (status === 0) {
            // The order may have reached the kitchen even though the reply was lost
            await get().pollTableSession(resolvedSubdomain, tableId);
            return { ok: false, error: "The connection dropped. Check the Table tab before sending the order again." };
          }
          return { ok: false, errorType, error: json?.message || "Failed to place order. Please try again." };
        }

        const { session, orders, order } = json.data;
        const acknowledgedIds = get().acknowledgedOrderIds || [];
        const newOrderId = order?._id
          ? String(order._id)
          : (orders && orders.length > 0 ? String(orders[orders.length - 1]._id || orders[orders.length - 1].id) : null);
        const derived = deriveActiveOrder(session, orders, acknowledgedIds, newOrderId);

        set((state) => ({
          items: {},
          isCartExpanded: true,
          currentSession: session,
          sessionOrders: orders,
          selectedOrderId: newOrderId,
          activeOrder: derived,
          orderHistory: deriveSessionOrderHistory(orders),
          favorites: (session?.favorites || []).map(String),
          mobile: resolveMobile(session, state.mobile),
          offerChoice: AUTO_OFFER,
          quote: null,
        }));

        get().addPortalNotification({
          id: `order_sent_${newOrderId || Date.now()}`,
          title: `Order ${order?.orderNumber || ""} sent to kitchen!`.trim(),
          body: `Total ₹${order?.total || 0} • We'll notify you as it cooks.`,
        });

        return { ok: true, data: json.data };
      },

      completeActiveOrder: (targetOrderId) => {
        const { currentSession, sessionOrders, activeOrder, acknowledgedOrderIds = [], selectedOrderId } = get();

        // If no active session (mock/demo fallback):
        if (!currentSession) {
          if (!activeOrder) return;
          const completed = {
            ...activeOrder,
            status: "Completed",
            completedAt: new Date().toISOString(),
          };
          set((state) => ({
            activeOrder: null,
            orderHistory: sanitizeOrderHistory([completed, ...state.orderHistory]),
          }));
          return;
        }

        // Live table session: acknowledge specific order as received/delivered
        const orderIdToAck = targetOrderId || activeOrder?.orderId || selectedOrderId;
        const updatedAcknowledged = orderIdToAck
          ? Array.from(new Set([...acknowledgedOrderIds, String(orderIdToAck)]))
          : acknowledgedOrderIds;

        const derived = deriveActiveOrder(currentSession, sessionOrders, updatedAcknowledged, selectedOrderId);
        const currentCompleted = deriveSessionOrderHistory(sessionOrders);

        set({
          acknowledgedOrderIds: updatedAcknowledged,
          activeOrder: derived,
          orderHistory: currentCompleted,
        });
      },

      reorder: (order) => {
        order.items.forEach((entry) => get().addItem(entry, entry.quantity));
        set({ activeTab: "Cart" });
      },

      // ---------------------------------------------------------------
      // Reviews
      // ---------------------------------------------------------------
      fetchPublicReviews: async (subdomain, customerMobile) => {
        if (!subdomain) return;
        const apiUrl = getApiUrl();
        const state = get();
        const mobileToUse = customerMobile || state.mobile?.number || (typeof window !== "undefined" ? localStorage.getItem("kuchaur_customer_mobile") || "" : "");
        const queryParam = mobileToUse ? `?customerMobile=${encodeURIComponent(mobileToUse)}` : "";
        try {
          const res = await fetch(`${apiUrl}/reviews/public/${subdomain}${queryParam}`);
          const json = await res.json();
          if (json.success && Array.isArray(json.data)) {
            set({ reviews: json.data });
          }
        } catch (err) {
          console.warn("Could not fetch public reviews:", err);
        }
      },

      submitReview: async ({ name, rating, comment, mobileNumber, subdomain }) => {
        const state = get();
        const resolvedSubdomain = subdomain || state.verifiedRestaurant?.subdomain || (typeof window !== "undefined" ? window.location.pathname.split("/")[1] : "");
        const rawMobile = mobileNumber || state.mobile?.number || (typeof window !== "undefined" ? localStorage.getItem("kuchaur_customer_mobile") || "" : "");
        const resolvedMobile = String(rawMobile).replace(/\D/g, "").slice(-10);

        if (!resolvedMobile || resolvedMobile.length !== 10) {
          return { ok: false, error: "Please enter a valid 10-digit mobile number to submit a review." };
        }

        // Save mobile number in store and local storage
        if (typeof window !== "undefined") {
          localStorage.setItem("kuchaur_customer_mobile", resolvedMobile);
        }
        if (!state.mobile?.number && get().setMobileNumber) {
          get().setMobileNumber(resolvedMobile);
        }

        const rawTable = state.verifiedTable?.tableName || state.verifiedTable?.tableNo || state.verifiedTable?.name || state.tableName || "";

        const payload = {
          subdomain: resolvedSubdomain,
          restaurantId: state.verifiedRestaurant?._id || state.verifiedRestaurant?.id,
          tableId: state.tableId || state.verifiedTable?._id || state.verifiedTable?.id,
          tableName: rawTable,
          sessionId: state.currentSession?._id,
          customerName: name ? name.trim() : (state.mobile?.name || ""),
          customerMobile: resolvedMobile,
          rating: Number(rating),
          comment: comment ? comment.trim() : ""
        };

        const apiUrl = getApiUrl();
        try {
          const res = await fetch(`${apiUrl}/reviews/public`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          });
          const json = await res.json();
          if (!json.success) {
            return { ok: false, error: json.message || "Failed to submit review" };
          }

          // Refresh reviews passing this customer's mobile number so their pending review shows immediately
          await get().fetchPublicReviews(resolvedSubdomain, resolvedMobile);

          return { ok: true, data: json.data };
        } catch (err) {
          console.error("Error submitting review:", err);
          return { ok: false, error: err.message || "Failed to submit review" };
        }
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({
        items: state.items,
        cartScope: state.cartScope,
        offerChoice: state.offerChoice,
        // Once a bill is open these live on the server. Before that the phone is the only copy.
        favorites: state.currentSession ? [] : state.favorites,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          // Guarantee clean initial state on startup/refresh: no stale mobile, reviews, favorites, or previous orders
          state.mobile = initialMobile;
          state.orderHistory = [];
          state.acknowledgedOrderIds = [];
          state.reviews = [];
          state.reviewsLoading = false;
        }
      },
    }
  )
);

export function useMenuOrder() {
  const state = useMenuOrderStore();

  const cartItems = useMemo(
    () => Object.values(state.items || {}),
    [state.items]
  );
  const totalItems = useMemo(
    () => cartItems.reduce((sum, i) => sum + i.quantity, 0),
    [cartItems]
  );
  const subtotal = useMemo(
    () => cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [cartItems]
  );
  const mrpTotal = useMemo(
    () => cartItems.reduce(
      (sum, i) => sum + (i.mrp ?? i.price) * i.quantity,
      0
    ),
    [cartItems]
  );

  const getItemsByCategory = (catId) =>
    (state.menuItems || []).filter(
      (i) => String(i.categoryId) === String(catId)
    );

  const getItemById = (id) =>
    (state.menuItems || []).find(
      (i) => String(i.id) === String(id) || String(i._id) === String(id)
    );

  const bestsellerItems = (state.menuItems || []).filter(
    (i) => i.isBestseller || i.isPopular
  );

  return {
    ...state,
    selectedOrderId: state.selectedOrderId,
    selectActiveOrder: state.setSelectedOrderId,
    cartItems,
    totalItems,
    subtotal,
    mrpTotal,
    finalTotal: subtotal,
    hasDiscount: mrpTotal > subtotal,
    getQuantity: (id) => {
      if (state.items[id]) return state.items[id].quantity;
      const matching = Object.values(state.items || {}).filter((i) => i.id === id);
      if (matching.length > 0) {
        return matching.reduce((sum, i) => sum + i.quantity, 0);
      }
      return 0;
    },
    isFavorite: (id) => (state.favorites || []).some((favId) => String(favId) === String(id)),
    getItemsByCategory,
    getItemById,
    bestsellerItems,
  };
}

/** Keeps the server's price for this table up to date while a screen that shows it is open. */
export function useTableQuote() {
  const items = useMenuOrderStore((s) => s.items);
  const session = useMenuOrderStore((s) => s.currentSession);
  const verified = useMenuOrderStore((s) => s.mobile?.verified);
  const tableId = useMenuOrderStore((s) => s.tableId);
  const key = JSON.stringify([
    tableId, verified, session?._id, session?.subtotal, session?.total, session?.offerMode,
    session?.appliedOffer?.name, cartPayload(items),
  ]);
  useEffect(() => {
    const timer = setTimeout(() => useMenuOrderStore.getState().refreshQuote(), 250);
    return () => clearTimeout(timer);
  }, [key]);
}
