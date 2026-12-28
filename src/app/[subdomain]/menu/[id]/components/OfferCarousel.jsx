"use client";

import { getApiUrl } from "@/utils/apiUrl";
import { useState, useEffect } from "react";
import { useParams, useRouter, usePathname, useSearchParams } from "next/navigation";
import { Copy, Crown, Sparkles } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay } from "swiper/modules";
import { useMenuOrder } from "@/store/menuOrderStore";
import { toast } from "sonner";

import "swiper/css";
import "swiper/css/pagination";

const FALLBACK_DISH_IMAGES = [
  "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=260&q=85",
  "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=260&q=85",
  "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=260&q=85",
];

function mapOfferToCarousel(offer, idx, dishImages = []) {
  const isFlat = offer.benefit?.type === "flat";
  const value = Number(offer.benefit?.value || 0);
  const highlight = isFlat ? `₹${value}` : `${value}%`;

  let badgeLabel = "Table Special Offer";
  let headlinePrefix = isFlat ? "Flat" : "Save";
  let subline = offer.terms?.trim() || "";
  let tagCode = (offer.name || "OFFER")
    .replace(/[^A-Za-z0-9]/g, "")
    .toUpperCase()
    .slice(0, 12) || "SPECIAL";

  if (offer.type === "repeat_order") {
    badgeLabel = "Repeat Customer Deal";
    subline =
      offer.terms?.trim() ||
      `Valid on return orders (past ₹${(offer.previousOrderAmount || 0).toLocaleString("en-IN")}+)`;
  } else if (offer.type === "order_value") {
    const minAmt = Number(offer.minimumOrderAmount || 0);
    badgeLabel = "Table Welcome Offer";
    subline =
      offer.terms?.trim() ||
      (minAmt > 0 ? `Instant savings on orders ₹${minAmt.toLocaleString("en-IN")}+` : "Instant savings on your dining order");
  } else if (offer.type === "low_traffic") {
    badgeLabel = offer.dayOfWeek ? `${offer.dayOfWeek} Special` : "Today's Special";
    subline =
      offer.terms?.trim() ||
      (offer.menuItemName
        ? `Special savings on ${offer.menuItemName}`
        : "Limited time dine-in savings");
  } else if (!subline) {
    subline = offer.name || "Tap to unlock & apply to your order";
  }

  const bowlImage =
    dishImages[idx % Math.max(1, dishImages.length)] ||
    FALLBACK_DISH_IMAGES[idx % FALLBACK_DISH_IMAGES.length];

  return {
    id: offer.id || offer._id || `offer-${idx}`,
    rawOffer: offer,
    badgeLabel,
    headlinePrefix,
    highlight,
    subline,
    tagCode,
    bowlImage,
  };
}

export default function OfferCarousel() {
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const {
    offers: storeOffers,
    verifiedRestaurant,
    menuItems,
    setAppliedOffer,
    setActiveTab,
  } = useMenuOrder();
  const subdomain = params?.subdomain || verifiedRestaurant?.subdomain;

  const [paginationEl, setPaginationEl] = useState(null);
  const [fetchedOffers, setFetchedOffers] = useState([]);

  useEffect(() => {
    if (Array.isArray(storeOffers) && storeOffers.length > 0) return;
    if (!subdomain) return;
    const apiUrl = getApiUrl();
    fetch(`${apiUrl}/public/offers/${encodeURIComponent(subdomain)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.success && Array.isArray(json.data)) {
          setFetchedOffers(json.data);
        }
      })
      .catch(() => {});
  }, [subdomain, storeOffers]);

  const rawOffers =
    Array.isArray(storeOffers) && storeOffers.length > 0 ? storeOffers : fetchedOffers;

  const dishImages = (menuItems || [])
    .map((m) => m.imageUrl)
    .filter(Boolean)
    .slice(0, 6);

  const carouselOffers = (rawOffers || []).map((o, idx) =>
    mapOfferToCarousel(o, idx, dishImages)
  );

  if (carouselOffers.length === 0) return null;

  const handleApplyOrView = (item) => {
    if (item.rawOffer) {
      setAppliedOffer(item.rawOffer);
      toast.success(`Offer "${item.rawOffer.name}" selected!`);
    }
    setActiveTab("Offers");
    if (pathname) {
      const newParams = new URLSearchParams(searchParams?.toString() || "");
      newParams.set("tab", "offers");
      router.push(`${pathname}?${newParams.toString()}`, { scroll: false });
    }
  };

  return (
    <section aria-label="Special offers">
      <div className="relative">
        <Swiper
          modules={[Pagination, Autoplay]}
          spaceBetween={12}
          slidesPerView={1}
          loop={carouselOffers.length > 1}
          autoplay={
            carouselOffers.length > 1
              ? { delay: 4000, disableOnInteraction: false }
              : false
          }
          pagination={
            paginationEl
              ? { el: paginationEl, clickable: true }
              : false
          }
          className="w-full"
        >
          {carouselOffers.map((item) => (
            <SwiperSlide key={item.id}>
              <article className="relative h-[138px] overflow-hidden rounded-2xl border border-[#EDE6DA] bg-gradient-to-br from-[#FFFDF9] to-[#FDF6EC] px-3.5 py-2.5 shadow-sm flex items-center justify-between">
                {/* Organic Bottom-Right Cream & Forest-Green Wave SVG */}
                <svg
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  viewBox="0 0 360 138"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M168,138 C184,96 226,64 275,68 C312,71 335,54 360,30 L360,138 Z"
                    fill="#F4E2D0"
                    opacity="0.85"
                  />
                  <path
                    d="M188,138 C216,102 272,88 326,80 C342,78 352,70 360,58 L360,138 Z"
                    fill="#4D7A2A"
                  />
                </svg>

                {/* Left Offer Copy & Pill */}
                <div className="relative z-10 flex flex-col justify-between h-full py-0.5 max-w-[61%]">
                  <span className="inline-flex w-fit items-center gap-1 rounded-full bg-[#DCEAC8] px-2 py-0.5 text-[8.5px] font-extrabold uppercase tracking-wider text-[#1F4E16]">
                    <Crown size={10} className="text-[#EA6513]" />
                    <span className="truncate">{item.badgeLabel}</span>
                  </span>

                  <div className="relative mt-0.5">
                    <h2 className="font-display text-[19px] font-extrabold leading-none tracking-tight text-[#1F4E16]">
                      {item.headlinePrefix}{" "}
                      <span className="text-[#EA6513]">{item.highlight}</span> OFF
                    </h2>
                    <p className="mt-1 text-[10px] font-medium text-text-secondary line-clamp-1">
                      {item.subline}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleApplyOrView(item)}
                    className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-full border border-dashed border-[#EA6513] bg-white/90 px-2.5 py-1 text-[9.5px] active:scale-95 transition cursor-pointer"
                  >
                    <span className="text-text-muted font-medium">Deal:</span>
                    <strong className="font-extrabold tracking-wide text-[#EA6513] truncate max-w-[90px]">
                      {item.tagCode}
                    </strong>
                    <Copy size={11} className="text-[#1F4E16] shrink-0" />
                  </button>
                </div>

                {/* Right Metallic Dish Bowl & Glossy Orange CTA */}
                <div className="relative z-10 flex flex-col items-center justify-between h-full py-0.5">
                  <div className="relative mt-0.5">
                    <div className="offer-bowl-ring">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.bowlImage}
                        alt={item.rawOffer?.name || "Special Offer"}
                        className="h-full w-full rounded-full object-cover"
                      />
                    </div>
                    <Sparkles
                      size={14}
                      className="pointer-events-none absolute -top-1 -right-1.5 text-[#1F4E16]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleApplyOrView(item)}
                    className="offer-cta-glossy rounded-full px-3 py-1 text-[9.5px] font-bold text-white flex items-center gap-1 whitespace-nowrap active:scale-95 transition cursor-pointer"
                  >
                    <span>Claim Offer</span>
                    <span>→</span>
                  </button>
                </div>
              </article>
            </SwiperSlide>
          ))}
        </Swiper>

        {carouselOffers.length > 1 && (
          <div
            ref={setPaginationEl}
            className="offer-pagination mt-2 flex items-center justify-center gap-1.5"
          />
        )}
      </div>
    </section>
  );
}
