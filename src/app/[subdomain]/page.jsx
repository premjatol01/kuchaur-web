import React from "react";
import Link from "next/link";
import PublicMapView from "./components/PublicMapView";
import InquiryForm from "./components/InquiryForm";
import PublicFooter from "./components/PublicFooter";
import PopularMenuSection from "./components/PopularMenuSection";
import PublicReviewsSection from "./components/PublicReviewsSection";
import GalleryCarousel from "./components/GalleryCarousel";
import BackToMenuButton from "./components/BackToMenuButton";
import MaintenanceScreen from "@/components/MaintenanceScreen";
import {
  Utensils,
  MapPin,
  Clock,
  ArrowRight,
  MessageCircle,
  Search,
  Home,
  Phone,
  Navigation,
  Star,
  Calendar,
  Tag,
} from "lucide-react";

const SERIF_FONT = {
  fontFamily: '"Playfair Display", Georgia, "Times New Roman", serif',
};

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "");
const resolveMediaUrl = (url) => {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) return url;
  return `${API_BASE}${url.startsWith("/") ? url : `/${url}`}`;
};

async function getRestaurantData(subdomain, previewToken) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
  try {
    const url = previewToken
      ? `${apiUrl}/restaurants/portfolio/${subdomain}?preview=${previewToken}`
      : `${apiUrl}/restaurants/portfolio/${subdomain}`;
    const res = await fetch(url, { cache: "no-store" });

    if (!res.ok) {
      const errJson = await res.json().catch(() => null);
      if (errJson?.isMaintenance) {
        return {
          isMaintenance: true,
          message: errJson?.message,
          platformName: errJson?.platformName,
          logoUrl: errJson?.logoUrl,
        };
      }
      if (errJson?.isInactive) {
        return { isInactive: true, message: errJson?.message };
      }
      if (errJson?.isUnpublished) {
        return { isUnpublished: true };
      }
      return null;
    }

    const json = await res.json();
    return json?.success ? json.data : null;
  } catch {
    return null;
  }
}

function formatTime12h(time24) {
  if (!time24 || typeof time24 !== "string") return "";
  const [hStr, mStr] = time24.split(":");
  const h = parseInt(hStr, 10);
  if (isNaN(h)) return time24;
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, "0")}:${mStr || "00"} ${period}`;
}

function formatWhatsAppUrl(raw) {
  if (!raw) return null;
  const clean = String(raw).replace(/[^0-9]/g, "");
  if (!clean) return null;
  return `https://wa.me/${clean.length === 10 ? `91${clean}` : clean}`;
}

export default async function RestaurantPortfolioPage({ params, searchParams }) {
  const { subdomain } = await params;
  const { preview } = (await searchParams) || {};
  const restaurant = await getRestaurantData(subdomain, preview);

  if (restaurant?.isMaintenance) {
    return (
      <MaintenanceScreen
        message={restaurant.message}
        platformName={restaurant.platformName}
        logoUrl={restaurant.logoUrl}
      />
    );
  }

  if (!restaurant || restaurant.isUnpublished || restaurant.isInactive) {
    const isInactive = restaurant?.isInactive;
    const isUnpublished = restaurant?.isUnpublished;
    return (
      <div className="min-h-screen bg-[#FDF5EA] text-[#2B1B17] flex flex-col justify-between p-6">
        <header className="max-w-6xl mx-auto w-full py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#8B1D1D] flex items-center justify-center text-white font-bold shadow-md">
              <Utensils className="w-5 h-5 stroke-[2.5]" />
            </div>
            <span className="font-bold text-lg text-[#2B1B17]">KuchAur</span>
          </Link>
        </header>

        <main className="max-w-md mx-auto text-center space-y-6 py-16">
          <div className="w-20 h-20 rounded-2xl bg-white border border-[#E8D6C3] flex items-center justify-center mx-auto text-[#8B1D1D] shadow-lg">
            <Search className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#8B1D1D] bg-[#F5E4D3] px-3.5 py-1 rounded-full border border-[#8B1D1D]/20">
              {isInactive
                ? "Temporarily Inactive"
                : isUnpublished
                ? "Unpublished • Not Available"
                : "404 • Not Found"}
            </span>
            <h1 style={SERIF_FONT} className="text-3xl font-extrabold text-[#2B1B17] mt-3">
              {isInactive
                ? "Restaurant Currently Closed"
                : isUnpublished
                ? "Website Currently Unavailable"
                : "Restaurant Not Found"}
            </h1>
            <p className="text-sm text-[#6E554B] leading-relaxed">
              {isInactive
                ? "This restaurant is currently closed and not taking visitors or orders at this time. Please check back later."
                : isUnpublished
                ? `The website for ${subdomain} is currently unpublished or undergoing maintenance by the restaurant owner.`
                : `We couldn't find an active restaurant portfolio for ${subdomain}. The restaurant may not exist or its subdomain may have changed.`}
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#9E1F1F] hover:bg-[#821818] text-white font-semibold text-sm transition-all shadow-lg"
            >
              <Home className="w-4 h-4" />
              <span>Go to KuchAur Homepage</span>
            </Link>
          </div>
        </main>

        <footer className="text-center text-xs text-[#8C6D62] py-4">
          &copy; {new Date().getFullYear()} KuchAur Platform. All rights reserved.
        </footer>
      </div>
    );
  }

  const {
    name = "Restaurant",
    tagline,
    shortDescription,
    fullDescription,
    establishmentYear,
    coverImage,
    logo,
    detailedAddress,
    address,
    contact = {},
    businessHours = [],
    googleReviewLink,
    sections = [],
    popularCategories = [],
    popularItems = [],
    activeOffers = [],
    reviews = [],
    reviewStats = {},
  } = restaurant;

  const isSectionEnabled = (id) => {
    const sec = sections?.find((s) => s.sectionId === id || s.type === id || s.id === id);
    return Boolean(sec && sec.enabled !== false);
  };

  const heroSection = sections?.find((s) => s.sectionId === "hero" || s.type === "hero");
  const aboutSection = sections?.find((s) => s.sectionId === "about" || s.type === "about");
  const menuSection = sections?.find((s) => s.sectionId === "menu" || s.type === "menu");
  const offersSection = sections?.find((s) => s.sectionId === "offers" || s.type === "offers");
  const googleReviewSection = sections?.find(
    (s) => s.sectionId === "googleReview" || s.type === "googleReview" || s.id === "googleReview"
  );
  const gallerySection = sections?.find((s) => s.sectionId === "gallery" || s.type === "gallery");
  const reviewsSection = sections?.find((s) => s.sectionId === "reviews" || s.type === "reviews");
  const hoursSection = sections?.find((s) => s.sectionId === "hours" || s.type === "hours");
  const mapSection = sections?.find((s) => s.sectionId === "map" || s.type === "map");
  const inquirySection = sections?.find((s) => s.sectionId === "inquiry" || s.type === "inquiry");
  const footerSection = sections?.find(
    (s) => (s.sectionId === "footer" || s.type === "footer") && s.enabled !== false
  );

  const heroHeading = heroSection?.content?.heading || `Welcome to ${name}`;
  const heroDescription =
    heroSection?.content?.description ||
    shortDescription ||
    fullDescription ||
    "Experience delicious food made with fresh ingredients. Join us for an unforgettable culinary journey.";
  const heroButtonText = heroSection?.content?.buttonText || "View Menu";
  const heroCover = heroSection?.content?.imageUrl || coverImage;

  const aboutTitle = aboutSection?.content?.title || "About Our Kitchen";
  const aboutDescription =
    aboutSection?.content?.description ||
    fullDescription ||
    shortDescription ||
    "";
  const aboutImage = aboutSection?.content?.imageUrl || aboutSection?.content?.image;

  const formatFullAddress = (detAddr, addr, mapLoc, isPreviewMode = false) => {
    const loc = mapLoc || {};
    const hasMapLoc = Boolean(loc.city || loc.street || loc.houseNumber || loc.addressLine);
    const effectiveDet =
      isPreviewMode && hasMapLoc
        ? {
            line1: loc.houseNumber || loc.line1,
            line2: loc.street || loc.line2,
            area: loc.area,
            landmark: loc.landmark,
            city: loc.city,
            state: loc.state,
            pincode: loc.pincode,
            country: loc.country || "India",
          }
        : detAddr && (detAddr.line1 || detAddr.city)
        ? detAddr
        : {
            line1: loc.houseNumber || loc.line1,
            line2: loc.street || loc.line2,
            area: loc.area,
            landmark: loc.landmark,
            city: loc.city,
            state: loc.state,
            pincode: loc.pincode,
            country: loc.country || "India",
          };

    if (effectiveDet && typeof effectiveDet === "object") {
      const parts = [
        effectiveDet.line1,
        effectiveDet.line2,
        effectiveDet.area,
        effectiveDet.landmark ? `Near ${effectiveDet.landmark}` : null,
        effectiveDet.city,
        effectiveDet.state,
        effectiveDet.pincode,
        effectiveDet.country || "India",
      ].filter((p) => Boolean(p && String(p).trim()));
      if (parts.length > 0) return parts.join(", ");
    }
    if (addr && typeof addr === "object") {
      if (addr.fullAddress && addr.fullAddress.trim()) return addr.fullAddress.trim();
      const parts = [addr.city, addr.state, addr.pincode, addr.country || "India"].filter((p) =>
        Boolean(p && String(p).trim())
      );
      if (parts.length > 0) return parts.join(", ");
    }
    return addr?.city ? `${addr.city}, India` : "";
  };

  const isPreview = Boolean(preview);
  const displayCity =
    isPreview && mapSection?.content?.location?.city
      ? mapSection.content.location.city
      : detailedAddress?.city || mapSection?.content?.location?.city || address?.city || "Your City";
  const displayAddress = formatFullAddress(
    detailedAddress,
    address,
    mapSection?.content?.location,
    isPreview
  );

  const mapLat = parseFloat(mapSection?.content?.location?.latitude);
  const mapLng = parseFloat(mapSection?.content?.location?.longitude);
  const hasMapCoords = !isNaN(mapLat) && !isNaN(mapLng) && mapLat !== 0 && mapLng !== 0;
  const directionsUrl = hasMapCoords
    ? `https://www.google.com/maps/dir/?api=1&destination=${mapLat},${mapLng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        displayAddress || name || ""
      )}`;

  const whatsappUrl = formatWhatsAppUrl(contact?.whatsapp);
  const primaryPhone = contact?.primaryPhone || contact?.phone;
  const resolvedHours =
    hoursSection?.content?.businessHours?.length > 0
      ? hoursSection.content.businessHours
      : businessHours || [];

  const showReviews = isSectionEnabled("reviews") || isSectionEnabled("googleReview");

  const subCaptionParts = [
    establishmentYear ? `EST. ${establishmentYear}` : null,
    displayCity ? displayCity.toUpperCase() : null,
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-[#FDF5EA] text-[#2B1B17] font-sans antialiased flex flex-col">
      {/* Preview Mode Banner */}
      {preview && (
        <div className="sticky top-0 z-50 bg-[#9E1F1F] text-white text-center text-xs font-semibold py-2 px-4 flex items-center justify-center gap-2 border-b border-white/15">
          <span className="w-2 h-2 rounded-full bg-amber-300 animate-pulse" />
          Preview Mode — These are your unpublished draft changes. Publish to make them live.
        </div>
      )}

      {/* ───────────────── TOP NAV ───────────────── */}
      <header className="sticky top-0 z-40 bg-[#1D0505]/95 backdrop-blur-md border-b border-white/10 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a href="#hero" className="flex items-center gap-3 min-w-0">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={resolveMediaUrl(logo)}
                alt={name}
                className="w-9 h-9 rounded-full object-cover border border-white/25 shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-[#9E1F1F] border border-white/20 flex items-center justify-center text-white font-bold text-xs shrink-0">
                <Utensils className="w-4 h-4" />
              </div>
            )}
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold leading-tight text-white truncate">
                {name}
              </h1>
              {subCaptionParts.length > 0 && (
                <p className="text-[10px] tracking-widest uppercase text-white/65 truncate">
                  {subCaptionParts.join(" • ")}
                </p>
              )}
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-[11px] font-semibold tracking-wider uppercase text-white/80">
            {isSectionEnabled("menu") && (
              <a href="#menu" className="hover:text-white transition-colors">
                Menu
              </a>
            )}
            {isSectionEnabled("offers") && (
              <a href="#offers" className="hover:text-white transition-colors">
                Offers
              </a>
            )}
            {isSectionEnabled("about") && (
              <a href="#about" className="hover:text-white transition-colors">
                About
              </a>
            )}
            {isSectionEnabled("gallery") && gallerySection?.content?.images?.length > 0 && (
              <a href="#gallery" className="hover:text-white transition-colors">
                Gallery
              </a>
            )}
            {showReviews && (
              <a href="#reviews" className="hover:text-white transition-colors">
                Reviews
              </a>
            )}
            {isSectionEnabled("map") && (
              <a href="#map" className="hover:text-white transition-colors">
                Location
              </a>
            )}
            {isSectionEnabled("inquiry") && (
              <a href="#inquiry" className="hover:text-white transition-colors">
                Contact
              </a>
            )}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <BackToMenuButton subdomain={subdomain} />
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#9E1F1F] hover:bg-[#821818] text-white font-semibold text-xs transition-colors shadow-xs"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            )}
          </div>
        </div>
      </header>

      {/* ───────────────── 1. HERO SECTION ───────────────── */}
      {isSectionEnabled("hero") && (
        <section
          id="hero"
          className="relative overflow-hidden bg-[#1D0505] text-white py-20 sm:py-28 lg:py-32"
        >
          {heroCover && (
            <div className="absolute inset-0 z-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolveMediaUrl(heroCover)}
                alt={name}
                className="w-full h-full object-cover opacity-55"
              />
            </div>
          )}
          <div
            className="absolute inset-0 z-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(22, 4, 4, 0.92) 0%, rgba(29, 5, 5, 0.75) 52%, rgba(29, 5, 5, 0.35) 100%)",
            }}
          />

          <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10 flex items-center justify-between gap-8">
            <div className="max-w-xl space-y-5">
              <h2
                style={SERIF_FONT}
                className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] text-white"
              >
                {heroHeading}
              </h2>

              <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-lg">
                {heroDescription}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                {isSectionEnabled("menu") && (
                  <a
                    href="#menu"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#9E1F1F] hover:bg-[#821818] text-white font-semibold text-xs sm:text-sm transition-all shadow-lg"
                  >
                    <span>{heroButtonText || "View Menu"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                )}
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-white/40 bg-black/25 hover:bg-white/10 text-white text-xs sm:text-sm font-semibold transition-colors"
                  >
                    <span>WhatsApp Us</span>
                    <MessageCircle className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>

            {establishmentYear && (
              <div className="hidden lg:flex w-28 h-28 rounded-full border border-white/25 bg-black/25 backdrop-blur-xs flex-col items-center justify-center text-center p-3 shrink-0">
                <span className="text-[9px] uppercase tracking-widest text-white/75">
                  Established
                </span>
                <span className="text-lg font-bold text-white mt-0.5">{establishmentYear}</span>
                <span className="text-[9px] uppercase tracking-widest text-white/75 truncate max-w-full">
                  {displayCity}
                </span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ───────────────── 2. ABOUT SECTION (No Feature Chips) ───────────────── */}
      {isSectionEnabled("about") && (
        <section id="about" className="py-16 sm:py-20 bg-[#FDF5EA] text-[#2B1B17]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div
              className={`grid grid-cols-1 ${
                aboutImage ? "lg:grid-cols-12" : "max-w-3xl"
              } gap-10 lg:gap-14 items-center`}
            >
              {aboutImage && (
                <div className="lg:col-span-5 relative flex justify-center">
                  <div className="relative w-full max-w-sm">
                    <div className="absolute -inset-3 rounded-[2rem] bg-[#F3DCC4] -rotate-3" />
                    <div className="relative aspect-square rounded-[1.75rem] overflow-hidden border-4 border-white shadow-xl bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={resolveMediaUrl(aboutImage)}
                        alt={aboutTitle}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className={aboutImage ? "lg:col-span-7 space-y-4" : "space-y-4"}>
                <h3
                  style={SERIF_FONT}
                  className="text-3xl sm:text-4xl font-bold tracking-tight text-[#2B1B17]"
                >
                  {aboutTitle}
                </h3>
                {aboutDescription && (
                  <p className="text-sm sm:text-base text-[#5E463D] leading-relaxed whitespace-pre-line">
                    {aboutDescription}
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ───────────────── 3. SPECIAL OFFERS SECTION ───────────────── */}
      {isSectionEnabled("offers") && (
        <section
          id="offers"
          className="py-16 sm:py-20 bg-[#8B1D1D] text-white relative overflow-hidden"
        >
          {/* Decorative background curves */}
          <svg
            aria-hidden="true"
            className="absolute inset-0 w-full h-full pointer-events-none opacity-15"
            viewBox="0 0 1200 400"
            preserveAspectRatio="none"
          >
            <path
              d="M0,120 Q350,20 750,180 T1200,100"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <path
              d="M0,320 Q450,200 850,340 T1200,260"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
          </svg>

          <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
            <div className="mb-8">
              <h3
                style={SERIF_FONT}
                className="text-3xl sm:text-4xl font-bold tracking-tight text-white"
              >
                {offersSection?.content?.title || "Special Offers"}
              </h3>
              <p className="text-xs sm:text-sm text-[#F5DDD5] mt-1.5">
                {offersSection?.content?.description ||
                  "Enjoy tasty savings on your favourite meals."}
              </p>
            </div>

            {activeOffers && activeOffers.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {activeOffers.map((offer) => {
                  const isPct = offer.benefit?.type === "percentage";
                  const benefitLabel = isPct
                    ? `${offer.benefit?.value || 0}% off`
                    : `₹${offer.benefit?.value || 0} off`;
                  const badgeLabel = (offer.type || "Dine-in Deal").replace(/_/g, " ");

                  return (
                    <div
                      key={offer._id}
                      className="bg-white text-[#2B1B17] rounded-2xl p-5 shadow-lg flex flex-col justify-between gap-4 relative overflow-hidden"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-[#FBE9E7] text-[#8B1D1D]">
                          {badgeLabel}
                        </span>
                        <Star className="w-4 h-4 text-[#C6A89A]" />
                      </div>

                      <div className="space-y-1.5">
                        <p className="text-2xl sm:text-3xl font-extrabold text-[#2B1B17] tracking-tight">
                          {benefitLabel}
                        </p>
                        <p className="text-xs sm:text-sm font-semibold text-[#3E2A23]">
                          {offer.name}
                        </p>
                        {offer.terms ? (
                          <p className="text-xs text-[#6E554B] line-clamp-2 leading-relaxed">
                            {offer.terms}
                          </p>
                        ) : offer.minimumOrderAmount > 0 ? (
                          <p className="text-xs text-[#6E554B]">
                            Valid on orders above ₹{offer.minimumOrderAmount}
                          </p>
                        ) : null}
                      </div>

                      <div className="pt-2 border-t border-[#F2E6D8] flex items-center justify-between gap-2">
                        {offer.code ? (
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#6E554B]">
                            <span>Use Code:</span>
                            <span className="px-2 py-0.5 rounded bg-[#E6EFF8] text-[#2A5380] font-bold tracking-wider uppercase">
                              {offer.code}
                            </span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8B1D1D]">
                            <Tag className="w-3.5 h-3.5" />
                            <span>Applied on Table QR</span>
                          </span>
                        )}

                        {offer.minimumOrderAmount > 0 && (
                          <span className="text-[11px] text-[#8C6D62]">
                            Min ₹{offer.minimumOrderAmount}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white/10 border border-white/20 rounded-2xl p-8 text-center">
                <p className="text-sm text-[#F5DDD5]">
                  Special offers and discounts will appear here. Dine in and scan your table QR code
                  to unlock exclusive promotions!
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ───────────────── 4. MENU / EXPLORE BY CATEGORY ───────────────── */}
      {isSectionEnabled("menu") && (
        <PopularMenuSection
          menuSection={menuSection}
          popularCategories={popularCategories}
          fallbackItems={popularItems}
        />
      )}

      {/* ───────────────── 5. GALLERY CAROUSEL ───────────────── */}
      {isSectionEnabled("gallery") && gallerySection?.content?.images?.length > 0 && (
        <GalleryCarousel
          title={gallerySection.content?.title || gallerySection.title || "Our Gallery"}
          description={
            gallerySection.content?.description ||
            gallerySection.description ||
            "A little taste of what's on the table."
          }
          images={gallerySection.content.images}
          apiBase={API_BASE}
        />
      )}

      {/* ───────────────── 6. CUSTOMER REVIEWS + GOOGLE REVIEW BUTTON ───────────────── */}
      {showReviews && (
        <PublicReviewsSection
          reviewsSection={reviewsSection}
          googleReviewSection={googleReviewSection}
          googleReviewLink={googleReviewLink}
          reviews={reviews}
          reviewStats={reviewStats}
        />
      )}

      {/* ───────────────── 7. FIND US / MAP & LOCATION ───────────────── */}
      {isSectionEnabled("map") && (
        <section id="map" className="py-16 sm:py-20 bg-[#FDF5EA] text-[#2B1B17]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* Left Column: Location Details & Actions */}
              <div className="lg:col-span-5 space-y-5">
                <div>
                  <h3
                    style={SERIF_FONT}
                    className="text-3xl sm:text-4xl font-bold tracking-tight text-[#2B1B17]"
                  >
                    {mapSection?.content?.title && mapSection.content.title !== "Find Us"
                      ? mapSection.content.title
                      : `Find Us in ${displayCity}`}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5E463D] mt-2 leading-relaxed">
                    {mapSection?.content?.description ||
                      `Dine in with us at our ${displayCity} outlet. Great food, warm ambience and easy to reach.`}
                  </p>
                </div>

                {displayAddress && (
                  <div className="bg-white rounded-xl border border-[#E8D6C3] p-4 flex items-start gap-3 shadow-xs">
                    <div className="w-9 h-9 rounded-lg bg-[#FDF5EA] text-[#8B1D1D] flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#2B1B17]">{name}</p>
                      <p className="text-xs text-[#6E554B] mt-0.5 leading-relaxed">
                        {displayAddress}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  {mapSection?.content?.showDirections !== false && (
                    <a
                      href={directionsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#9E1F1F] hover:bg-[#821818] text-white text-xs sm:text-sm font-semibold transition-colors shadow-sm"
                    >
                      <span>Get Directions</span>
                      <Navigation className="w-3.5 h-3.5" />
                    </a>
                  )}

                  {primaryPhone && (
                    <a
                      href={`tel:${primaryPhone.replace(/[^0-9+]/g, "")}`}
                      className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-white border border-[#E8D6C3] hover:border-[#8B1D1D]/50 transition-colors shadow-xs"
                    >
                      <Phone className="w-4 h-4 text-[#8B1D1D] shrink-0" />
                      <div className="text-left">
                        <span className="block text-[10px] text-[#6E554B] font-medium leading-none">
                          Call Us
                        </span>
                        <span className="block text-xs font-bold text-[#2B1B17] mt-0.5">
                          {primaryPhone}
                        </span>
                      </div>
                    </a>
                  )}
                </div>
              </div>

              {/* Right Column: Interactive Map */}
              <div className="lg:col-span-7">
                <PublicMapView
                  latitude={mapSection?.content?.location?.latitude}
                  longitude={mapSection?.content?.location?.longitude}
                  address={displayAddress}
                  restaurantName={name}
                  showDirections={mapSection?.content?.showDirections !== false}
                  compact
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ───────────────── 8. CONTACT / INQUIRY SECTION ───────────────── */}
      {isSectionEnabled("inquiry") && (
        <section id="inquiry" className="py-16 sm:py-20 bg-[#8B1D1D]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <InquiryForm
              subdomain={subdomain}
              content={inquirySection?.content}
              restaurantName={name}
              contactInfo={{
                phone: contact?.primaryPhone || contact?.phone,
                alternatePhone: contact?.alternatePhone,
                supportPhone: contact?.supportPhone,
                whatsapp: contact?.whatsapp,
                email: contact?.email,
                alternateEmail: contact?.alternateEmail,
                address: displayAddress,
              }}
            />
          </div>
        </section>
      )}

      {/* ───────────────── 9. OPENING HOURS ───────────────── */}
      {isSectionEnabled("hours") && (
        <section id="hours" className="py-16 sm:py-20 bg-[#FDF5EA] text-[#2B1B17]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Left Heading */}
              <div className="lg:col-span-4 space-y-3">
                <h3
                  style={SERIF_FONT}
                  className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight text-[#2B1B17]"
                >
                  {hoursSection?.content?.title || hoursSection?.title || "Opening Hours"}
                </h3>
                <p className="text-xs sm:text-sm text-[#5E463D] leading-relaxed">
                  {hoursSection?.content?.description ||
                    hoursSection?.description ||
                    "Check our daily timings and plan your dine-in, takeaway or delivery."}
                </p>
              </div>

              {/* Right 7-Day Schedule Table */}
              <div className="lg:col-span-8 space-y-2.5">
                {resolvedHours.map((slot, index) => {
                  const firstSlot = slot.slots?.[0];
                  const timeText =
                    slot.isOpen && firstSlot
                      ? `${formatTime12h(firstSlot.open)} – ${formatTime12h(firstSlot.close)}`
                      : slot.isOpen
                      ? "Open"
                      : "Closed";

                  return (
                    <div
                      key={index}
                      className={`rounded-xl border px-4 py-3 flex items-center justify-between gap-3 transition-colors ${
                        slot.isOpen
                          ? "bg-white border-[#E8D6C3] shadow-2xs"
                          : "bg-[#FBF0E2] border-[#E8D6C3]/80"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-[110px]">
                        <span className="w-7 h-7 rounded-lg bg-[#FDF5EA] border border-[#E8D6C3] flex items-center justify-center text-[#8B1D1D] shrink-0">
                          <Calendar className="w-3.5 h-3.5" />
                        </span>
                        <span className="text-xs sm:text-sm font-semibold text-[#2B1B17]">
                          {slot.day}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#4E3A32]">
                        <Clock className="w-3.5 h-3.5 text-[#8C6D62] shrink-0" />
                        <span>{timeText}</span>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                          slot.isOpen
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-red-50 text-red-700 border border-red-200"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            slot.isOpen ? "bg-emerald-600" : "bg-red-600"
                          }`}
                        />
                        <span>{slot.isOpen ? "Open" : "Closed"}</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ───────────────── 10. FOOTER ───────────────── */}
      {footerSection && (
        <PublicFooter
          footerSection={footerSection}
          restaurantName={name}
          restaurantTagline={tagline}
          restaurantDescription={shortDescription || fullDescription}
          logo={logo}
          address={displayAddress}
          directionsUrl={directionsUrl}
          contact={contact}
          businessHours={resolvedHours}
          sections={sections}
        />
      )}
    </div>
  );
}
