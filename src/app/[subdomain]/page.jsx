import { getApiUrl, getBackendOrigin } from "@/utils/apiUrl";
import React from "react";
import Link from "next/link";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./portfolio.css";
import PortfolioNavbar from "./components/PortfolioNavbar";
import PortfolioOffersSection from "./components/PortfolioOffersSection";
import PopularMenuSection from "./components/PopularMenuSection";
import PublicGalleryCarousel from "./components/PublicGalleryCarousel";
import PublicReviewsSection from "./components/PublicReviewsSection";
import PublicMapView from "./components/PublicMapView";
import InquiryForm from "./components/InquiryForm";
import PublicHoursBoard from "./components/PublicHoursBoard";
import PublicFooter from "./components/PublicFooter";
import MaintenanceScreen from "@/components/MaintenanceScreen";
import {
  Utensils,
  MapPin,
  ArrowRight,
  MessageCircle,
  Search,
  Home,
  Leaf,
  ChefHat,
  Heart,
  Navigation,
  Phone,
} from "lucide-react";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-serif",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
});

const API_BASE = getBackendOrigin();
const resolveMediaUrl = (url) => {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return url;
  }
  return `${API_BASE}${url.startsWith("/") ? url : `/${url}`}`;
};

async function getRestaurantData(subdomain, previewToken) {
  const apiUrl = getApiUrl();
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

function normalizeHex(hex) {
  if (!hex || typeof hex !== "string") return null;
  let clean = hex.trim().replace(/^#/, "");
  if (clean.length === 3) {
    clean = clean
      .split("")
      .map((c) => c + c)
      .join("");
  }
  return clean.length === 6 ? `#${clean.toLowerCase()}` : null;
}

function getContrastColor(hexColor) {
  const norm = normalizeHex(hexColor);
  if (!norm) return "#ffffff";
  const r = parseInt(norm.slice(1, 3), 16);
  const g = parseInt(norm.slice(3, 5), 16);
  const b = parseInt(norm.slice(5, 7), 16);
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 150 ? "#0f172a" : "#ffffff";
}

function isDarkColor(hexColor) {
  return getContrastColor(hexColor) === "#ffffff";
}

function formatFullAddress(detAddr, addr, mapLoc, isPreviewMode = false) {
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
      <div className="min-h-screen bg-[#fffaf5] text-[#2b2118] flex flex-col justify-between p-6">
        <header className="max-w-6xl mx-auto w-full py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#d9480f] flex items-center justify-center text-white font-bold shadow-md shadow-[#d9480f]/20">
              <Utensils className="w-5 h-5 stroke-[2.5]" />
            </div>
            <span className="font-bold text-lg text-[#2b2118]">KuchAur</span>
          </Link>
        </header>

        <main className="max-w-md mx-auto text-center space-y-6 py-16">
          <div className="w-20 h-20 rounded-2xl bg-white border border-[#ede4dc] flex items-center justify-center mx-auto text-[#d9480f] shadow-lg shadow-[#d9480f]/5">
            <Search className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#d9480f] bg-[#ffe8cc] px-3.5 py-1 rounded-full border border-[#d9480f]/20">
              {isInactive
                ? "Temporarily Inactive"
                : isUnpublished
                ? "Unpublished • Not Available"
                : "404 • Not Found"}
            </span>
            <h1 className="text-3xl font-extrabold text-[#2b2118] mt-3">
              {isInactive
                ? "Restaurant Currently Closed"
                : isUnpublished
                ? "Website Currently Unavailable"
                : "Restaurant Not Found"}
            </h1>
            <p className="text-sm text-[#786154] leading-relaxed">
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
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#d9480f] hover:bg-[#c93b07] text-white font-semibold text-sm transition-all shadow-lg shadow-[#d9480f]/25 hover:shadow-[#d9480f]/40 hover:-translate-y-0.5"
            >
              <Home className="w-4 h-4" />
              <span>Go to KuchAur Homepage</span>
            </Link>
          </div>
        </main>

        <footer className="text-center text-xs text-[#9c887e] py-4">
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
    restaurantType,
    cuisineTypes = [],
    establishmentYear,
    coverImage,
    logo,
    detailedAddress,
    address,
    contact = {},
    businessHours = [],
    googleReviewLink,
    websiteColors = {},
    sections = [],
    popularCategories = [],
    popularItems = [],
    activeOffers = [],
    reviews = [],
    reviewStats = {},
  } = restaurant;

  // Dynamic theme palette controlled from restaurant-panel > Website > Website Colors
  const primary = normalizeHex(websiteColors?.primary) || "#9c2325";
  const secondary = normalizeHex(websiteColors?.secondary) || "#f6c291";
  const background = normalizeHex(websiteColors?.background) || "#fdf1db";
  const text = normalizeHex(websiteColors?.text) || "#1f0f0b";

  const isDarkBg = isDarkColor(background);
  const primaryContrast = getContrastColor(primary);
  const secondaryContrast = getContrastColor(secondary);

  const themeVars = {
    "--theme-primary": primary,
    "--theme-primary-text": primaryContrast,
    "--theme-primary-dark": `color-mix(in srgb, ${primary} 72%, #000000)`,
    "--theme-primary-soft": `color-mix(in srgb, ${primary} 14%, transparent)`,
    "--theme-secondary": secondary,
    "--theme-secondary-text": secondaryContrast,
    "--theme-secondary-soft": `color-mix(in srgb, ${secondary} 28%, transparent)`,
    "--theme-background": background,
    "--theme-text": text,
    "--theme-text-muted": `color-mix(in srgb, ${text} 72%, transparent)`,
    "--theme-text-faint": `color-mix(in srgb, ${text} 48%, transparent)`,
    "--theme-surface": isDarkBg
      ? `color-mix(in srgb, ${text} 8%, ${background})`
      : `color-mix(in srgb, ${secondary} 22%, #ffffff)`,
    "--theme-surface-soft": isDarkBg
      ? `color-mix(in srgb, ${text} 12%, ${background})`
      : `color-mix(in srgb, ${secondary} 34%, ${background})`,
    "--theme-input": isDarkBg
      ? `color-mix(in srgb, ${text} 5%, ${background})`
      : `color-mix(in srgb, ${background} 75%, #ffffff)`,
    "--theme-border": `color-mix(in srgb, ${text} 24%, transparent)`,
    "--theme-border-subtle": `color-mix(in srgb, ${text} 12%, transparent)`,
    "--theme-band-bg": primary,
    "--theme-band-text": primaryContrast,
    "--theme-band-muted": `color-mix(in srgb, ${primaryContrast} 84%, transparent)`,
    "--theme-band-wave": `color-mix(in srgb, ${primary} 66%, #000000)`,
    "--theme-gallery-bg": isDarkBg
      ? `color-mix(in srgb, ${background} 90%, #000000)`
      : `color-mix(in srgb, ${primary} 14%, #140608)`,
    "--theme-footer-bg": isDarkBg
      ? `color-mix(in srgb, ${background} 86%, #000000)`
      : `color-mix(in srgb, ${primary} 18%, #160709)`,
    "--theme-nav-bg": isDarkBg
      ? `color-mix(in srgb, ${background} 84%, transparent)`
      : "rgba(24, 9, 12, 0.80)",
    "--theme-nav-bg-scrolled": isDarkBg
      ? `color-mix(in srgb, ${background} 96%, transparent)`
      : "rgba(22, 8, 10, 0.95)",
  };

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

  const heroHeading = heroSection?.content?.heading || name;
  const heroDescription =
    heroSection?.content?.description ||
    shortDescription ||
    fullDescription ||
    "Experience delicious food made with fresh ingredients. Join us for an unforgettable culinary journey.";
  const heroButtonText = heroSection?.content?.buttonText || "Explore Menu";
  const heroCover = heroSection?.content?.imageUrl || coverImage;

  const aboutTitle = aboutSection?.content?.title || "About Our Kitchen";
  const aboutDescription =
    aboutSection?.content?.description ||
    fullDescription ||
    shortDescription ||
    "We serve fresh, flavourful food made with quality ingredients and a passion for great taste.";
  const aboutImage = aboutSection?.content?.imageUrl || aboutSection?.content?.image || heroCover;

  const isPreview = Boolean(preview);
  const displayCity =
    isPreview && mapSection?.content?.location?.city
      ? mapSection.content.location.city
      : detailedAddress?.city || mapSection?.content?.location?.city || address?.city || "Local City";
  const displayAddress = formatFullAddress(
    detailedAddress,
    address,
    mapSection?.content?.location,
    isPreview
  );

  const cleanWa = contact?.whatsapp ? contact.whatsapp.replace(/[^0-9]/g, "") : "";
  const waHref = cleanWa
    ? `https://wa.me/${cleanWa.length === 10 ? `91${cleanWa}` : cleanWa}`
    : "";

  const displayPhone = contact?.primaryPhone || contact?.phone || contact?.supportPhone;

  const mapLat = mapSection?.content?.location?.latitude;
  const mapLng = mapSection?.content?.location?.longitude;
  const numLat = parseFloat(mapLat);
  const numLng = parseFloat(mapLng);
  const hasCoords = !isNaN(numLat) && !isNaN(numLng) && numLat !== 0 && numLng !== 0;
  const directionsUrl = hasCoords
    ? `https://www.google.com/maps/dir/?api=1&destination=${numLat},${numLng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        displayAddress || `${name} ${displayCity}`
      )}`;

  const showUnifiedReviews = isSectionEnabled("reviews") || isSectionEnabled("googleReview");
  const showGallery =
    isSectionEnabled("gallery") && (gallerySection?.content?.images?.length || 0) > 0;

  const navLinks = [
    isSectionEnabled("menu") && { id: "menu", label: "Menu", href: "#menu" },
    isSectionEnabled("offers") && { id: "offers", label: "Offers", href: "#offers" },
    isSectionEnabled("about") && { id: "about", label: "About", href: "#about" },
    showGallery && { id: "gallery", label: "Gallery", href: "#gallery" },
    showUnifiedReviews && { id: "reviews", label: "Reviews", href: "#reviews" },
    isSectionEnabled("map") && { id: "map", label: "Location", href: "#map" },
    isSectionEnabled("inquiry") && { id: "inquiry", label: "Contact", href: "#inquiry" },
  ].filter(Boolean);

  const resolvedGalleryImages = (gallerySection?.content?.images || []).map((img) => ({
    ...img,
    resolvedUrl: resolveMediaUrl(img.url),
  }));

  const stampText = `• ${name.toUpperCase().slice(0, 22)} • ${displayCity.toUpperCase().slice(0, 14)}`;

  return (
    <div
      style={themeVars}
      className={`portfolio-shell min-h-screen flex flex-col transition-colors duration-200 ${playfair.variable} ${plusJakarta.variable}`}
    >
      {/* Preview Mode Banner */}
      {preview && (
        <div className="sticky top-0 z-50 bg-orange-500 text-white text-center text-xs font-semibold py-2 px-4 flex items-center justify-center gap-2">
          <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
          Preview Mode — These are your unpublished draft changes. Publish to make them live.
        </div>
      )}

      {/* ───────────────── NAVBAR ───────────────── */}
      <PortfolioNavbar
        subdomain={subdomain}
        restaurantName={name}
        logoUrl={logo ? resolveMediaUrl(logo) : ""}
        establishmentYear={establishmentYear}
        displayCity={displayCity}
        tagline={tagline}
        whatsappNumber={contact?.whatsapp}
        navLinks={navLinks}
        menuEnabled={isSectionEnabled("menu")}
        inquiryEnabled={isSectionEnabled("inquiry")}
      />

      <main className="flex-1">
        {/* ───────────────── 1. HERO SECTION ───────────────── */}
        {isSectionEnabled("hero") && (
          <section className="portfolio-hero" id="hero">
            {heroCover && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={resolveMediaUrl(heroCover)}
                alt={name}
                className="portfolio-hero-bg"
              />
            )}
            <div className="portfolio-hero-overlay" />

            {/* Subtle Vintage Circular Stamp */}
            <div className="portfolio-hero-stamp hidden md:block" aria-hidden="true">
              <svg viewBox="0 0 120 120" width="96" height="96">
                <defs>
                  <path
                    id="heroStampCircle"
                    d="M60,60 m-40,0 a40,40 0 1,1 80,0 a40,40 0 1,1 -80,0"
                  />
                </defs>
                <circle
                  cx="60"
                  cy="60"
                  r="54"
                  fill="rgba(255,244,225,0.08)"
                  stroke="rgba(255,244,225,0.35)"
                  strokeWidth="1.2"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="30"
                  fill="none"
                  stroke="rgba(255,244,225,0.28)"
                  strokeWidth="0.9"
                  strokeDasharray="2 3"
                />
                <text
                  fill="rgba(255,244,225,0.55)"
                  fontSize="7.4"
                  fontWeight="700"
                  letterSpacing="1.6"
                >
                  <textPath href="#heroStampCircle" startOffset="4%">
                    {stampText}
                  </textPath>
                </text>
                <text
                  x="60"
                  y="56"
                  textAnchor="middle"
                  fill="rgba(255,244,225,0.6)"
                  fontSize="8"
                  fontWeight="700"
                >
                  EST.
                </text>
                <text
                  x="60"
                  y="69"
                  textAnchor="middle"
                  fill="rgba(255,244,225,0.72)"
                  fontSize="11"
                  fontWeight="800"
                >
                  {establishmentYear || new Date().getFullYear()}
                </text>
              </svg>
            </div>

            <div className="portfolio-container relative z-10 py-14 sm:py-16">
              <div className="max-w-xl">
                {(restaurantType || (cuisineTypes && cuisineTypes.length > 0)) && (
                  <div className="flex flex-wrap items-center gap-2 mb-4">
                    {restaurantType && (
                      <span
                        className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full"
                        style={{
                          backgroundColor: "var(--theme-primary)",
                          color: "var(--theme-primary-text)",
                        }}
                      >
                        {restaurantType}
                      </span>
                    )}
                    {cuisineTypes.slice(0, 3).map((cuisine, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-white/10 text-[#f4e9e2] border border-white/20 backdrop-blur-xs"
                      >
                        {cuisine}
                      </span>
                    ))}
                  </div>
                )}

                <h1 className="portfolio-serif text-4xl sm:text-5xl lg:text-[3.7rem] font-semibold leading-[1.07] tracking-tight text-[#fffcf7]">
                  {heroHeading}
                </h1>

                <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#f4e9e2]/90 max-w-md">
                  {heroDescription}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3.5">
                  {isSectionEnabled("menu") && (
                    <a
                      href="#menu"
                      style={{
                        backgroundColor: "var(--theme-primary)",
                        color: "var(--theme-primary-text)",
                        boxShadow:
                          "0 8px 20px color-mix(in srgb, var(--theme-primary) 40%, transparent)",
                      }}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold transition-all hover:opacity-90 hover:-translate-y-0.5"
                    >
                      <span>{heroButtonText}</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  )}

                  {waHref ? (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#14080a]/45 border border-white/50 text-[#fff9f4] text-sm font-medium backdrop-blur-xs hover:bg-white/15 transition-all hover:-translate-y-0.5"
                    >
                      <span>WhatsApp Us</span>
                      <MessageCircle className="w-4 h-4" />
                    </a>
                  ) : (
                    isSectionEnabled("inquiry") && (
                      <a
                        href="#inquiry"
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#14080a]/45 border border-white/50 text-[#fff9f4] text-sm font-medium backdrop-blur-xs hover:bg-white/15 transition-all hover:-translate-y-0.5"
                      >
                        <span>Reserve / Inquire</span>
                      </a>
                    )
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ───────────────── 2. ABOUT OUR KITCHEN ───────────────── */}
        {isSectionEnabled("about") && (
          <section
            id="about"
            className="py-16 sm:py-20"
            style={{ backgroundColor: "var(--theme-background)" }}
          >
            <div className="portfolio-container">
              <div
                className={`grid grid-cols-1 ${
                  aboutImage ? "lg:grid-cols-[0.92fr_1.15fr] gap-12 lg:gap-14" : "max-w-3xl"
                } items-center`}
              >
                {aboutImage && (
                  <div className="portfolio-about-visual">
                    <div className="portfolio-about-shape-primary" aria-hidden="true" />
                    <div className="portfolio-about-shape-secondary" aria-hidden="true" />
                    <div className="portfolio-about-shape-accent" aria-hidden="true" />
                    <div className="portfolio-about-photo-frame">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={resolveMediaUrl(aboutImage)}
                        alt={aboutTitle}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <h2 className="portfolio-section-title">{aboutTitle}</h2>
                  {aboutDescription && (
                    <p
                      className="mt-3.5 text-sm sm:text-[15px] leading-relaxed whitespace-pre-line max-w-xl"
                      style={{ color: "var(--theme-text-muted)" }}
                    >
                      {aboutDescription}
                    </p>
                  )}

                  <div className="mt-7 flex flex-wrap gap-6 sm:gap-7">
                    <div className="flex items-center gap-3">
                      <span
                        className="w-10 h-10 rounded-xl border grid place-items-center shrink-0"
                        style={{
                          backgroundColor: "var(--theme-surface)",
                          borderColor: "var(--theme-border)",
                          color: "var(--theme-primary)",
                        }}
                      >
                        <Leaf className="w-5 h-5" />
                      </span>
                      <span
                        className="text-xs font-bold leading-tight"
                        style={{ color: "var(--theme-text)" }}
                      >
                        Fresh
                        <br />
                        Ingredients
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className="w-10 h-10 rounded-xl border grid place-items-center shrink-0"
                        style={{
                          backgroundColor: "var(--theme-surface)",
                          borderColor: "var(--theme-border)",
                          color: "var(--theme-primary)",
                        }}
                      >
                        <ChefHat className="w-5 h-5" />
                      </span>
                      <span
                        className="text-xs font-bold leading-tight"
                        style={{ color: "var(--theme-text)" }}
                      >
                        Chef
                        <br />
                        Crafted
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className="w-10 h-10 rounded-xl border grid place-items-center shrink-0"
                        style={{
                          backgroundColor: "var(--theme-surface)",
                          borderColor: "var(--theme-border)",
                          color: "var(--theme-primary)",
                        }}
                      >
                        <Heart className="w-5 h-5" />
                      </span>
                      <span
                        className="text-xs font-bold leading-tight"
                        style={{ color: "var(--theme-text)" }}
                      >
                        Made
                        <br />
                        with Care
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ───────────────── 3. SPECIAL OFFERS BAND ───────────────── */}
        {isSectionEnabled("offers") && (
          <PortfolioOffersSection offersSection={offersSection} activeOffers={activeOffers} />
        )}

        {/* ───────────────── 4. INTERACTIVE MENU ───────────────── */}
        {isSectionEnabled("menu") && (
          <PopularMenuSection
            menuSection={menuSection}
            popularCategories={popularCategories}
            fallbackItems={popularItems}
          />
        )}

        {/* ───────────────── 5. OUR GALLERY 3D CAROUSEL ───────────────── */}
        {showGallery && (
          <PublicGalleryCarousel
            title={gallerySection.content?.title || gallerySection.title || "Our Gallery"}
            description={
              gallerySection.content?.description ||
              gallerySection.description ||
              "A little taste of what's on the table."
            }
            images={resolvedGalleryImages}
          />
        )}

        {/* ───────────────── 6. UNIFIED REVIEWS + GOOGLE REVIEW BUTTON ───────────────── */}
        {showUnifiedReviews && (
          <PublicReviewsSection
            reviewsSection={reviewsSection}
            googleReviewSection={googleReviewSection}
            googleReviewFallbackLink={googleReviewLink}
            reviews={reviews}
            reviewStats={reviewStats}
            showGoogleReviewCta={
              isSectionEnabled("googleReview") || Boolean(googleReviewLink)
            }
          />
        )}

        {/* ───────────────── 7. FIND US + DYNAMIC LEAFLET MAP ───────────────── */}
        {isSectionEnabled("map") && (
          <section
            id="map"
            className="py-14 sm:py-16 border-t"
            style={{
              backgroundColor: "var(--theme-background)",
              borderColor: "var(--theme-border-subtle)",
            }}
          >
            <div className="portfolio-container">
              <div className="grid grid-cols-1 lg:grid-cols-[0.86fr_1.14fr] gap-9 items-center">
                <div>
                  <h2 className="portfolio-section-title">
                    {mapSection?.content?.title || `Find Us in ${displayCity}`}
                  </h2>
                  <p
                    className="mt-3 text-sm leading-relaxed max-w-sm"
                    style={{ color: "var(--theme-text-muted)" }}
                  >
                    {mapSection?.content?.description ||
                      `Dine in with us at our ${displayCity} outlet. Great food, warm ambience and easy to reach.`}
                  </p>

                  {displayAddress && (
                    <div
                      className="mt-5 flex items-start gap-3 p-3.5 rounded-lg border"
                      style={{
                        backgroundColor: "var(--theme-surface)",
                        borderColor: "var(--theme-border)",
                      }}
                    >
                      <MapPin
                        className="w-5 h-5 shrink-0 mt-0.5"
                        style={{ color: "var(--theme-primary)" }}
                      />
                      <div>
                        <div
                          className="text-xs sm:text-sm font-bold"
                          style={{ color: "var(--theme-text)" }}
                        >
                          {name} — {displayCity}
                        </div>
                        <div
                          className="text-xs mt-0.5 leading-snug"
                          style={{ color: "var(--theme-text-muted)" }}
                        >
                          {displayAddress}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="mt-5 flex flex-wrap items-center gap-4">
                    {mapSection?.content?.showDirections !== false && (
                      <a
                        href={directionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          backgroundColor: "var(--theme-primary)",
                          color: "var(--theme-primary-text)",
                        }}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-xs sm:text-sm font-semibold transition-all hover:opacity-90 hover:-translate-y-0.5"
                      >
                        <span>Get Directions</span>
                        <Navigation className="w-3.5 h-3.5" />
                      </a>
                    )}

                    {displayPhone && (
                      <a
                        href={`tel:${displayPhone.replace(/[^0-9+]/g, "")}`}
                        className="inline-flex items-center gap-2.5"
                      >
                        <span
                          className="w-9 h-9 rounded-lg border grid place-items-center shrink-0"
                          style={{
                            backgroundColor: "var(--theme-surface)",
                            borderColor: "var(--theme-border)",
                            color: "var(--theme-primary)",
                          }}
                        >
                          <Phone className="w-4 h-4" />
                        </span>
                        <span>
                          <small
                            className="block text-[11px] leading-tight"
                            style={{ color: "var(--theme-text-muted)" }}
                          >
                            Call Us
                          </small>
                          <strong
                            className="block text-xs sm:text-sm font-bold"
                            style={{ color: "var(--theme-text)" }}
                          >
                            {displayPhone}
                          </strong>
                        </span>
                      </a>
                    )}
                  </div>
                </div>

                <div>
                  <PublicMapView
                    compact
                    latitude={mapLat}
                    longitude={mapLng}
                    address={displayAddress}
                    restaurantName={name}
                    showDirections={mapSection?.content?.showDirections !== false}
                  />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ───────────────── 8. CONTACT US / INQUIRY BAND ───────────────── */}
        {isSectionEnabled("inquiry") && (
          <section id="inquiry" className="portfolio-band py-14 sm:py-16">
            <svg
              className="portfolio-crimson-pattern portfolio-crimson-pattern-tr"
              viewBox="0 0 500 500"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M110,-60 C270,50 180,230 390,260 C510,275 540,180 560,120"
                stroke="var(--theme-band-wave)"
                strokeOpacity="0.45"
                strokeWidth="70"
                strokeLinecap="round"
              />
            </svg>
            <svg
              className="portfolio-crimson-pattern portfolio-crimson-pattern-bl"
              viewBox="0 0 420 340"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="60"
                cy="310"
                r="175"
                stroke="var(--theme-band-wave)"
                strokeOpacity="0.42"
                strokeWidth="58"
              />
            </svg>

            <div className="portfolio-container relative z-10">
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

        {/* ───────────────── 9. OPENING HOURS BOARD ───────────────── */}
        {isSectionEnabled("hours") && (
          <PublicHoursBoard
            title={hoursSection?.content?.title || hoursSection?.title || "Opening Hours"}
            description={
              hoursSection?.content?.description ||
              hoursSection?.description ||
              "Check our daily timings and plan your dine-in, takeaway or delivery."
            }
            businessHours={hoursSection?.content?.businessHours || businessHours}
          />
        )}
      </main>

      {/* ───────────────── 10. FOOTER ───────────────── */}
      {footerSection && (
        <PublicFooter
          footerSection={footerSection}
          restaurantName={name}
          restaurantTagline={tagline}
          restaurantDescription={shortDescription || fullDescription}
          address={displayAddress}
          city={displayCity}
          contact={contact}
          businessHours={hoursSection?.content?.businessHours || businessHours}
          sections={sections}
          directionsUrl={directionsUrl}
        />
      )}
    </div>
  );
}
