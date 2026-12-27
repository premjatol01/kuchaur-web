import React from "react";
import Link from "next/link";
import { Utensils, MapPin, Clock, Navigation } from "lucide-react";

const SocialIcons = {
  instagram: ({ size = 15, className = "" }) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  ),
  facebook: ({ size = 15, className = "" }) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  ),
  twitter: ({ size = 15, className = "" }) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
      <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
    </svg>
  ),
  youtube: ({ size = 15, className = "" }) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <polygon points="10 15 15 12 10 9 10 15" />
    </svg>
  ),
  linkedin: ({ size = 15, className = "" }) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  ),
  whatsapp: ({ size = 15, className = "" }) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
    </svg>
  ),
};

const SOCIAL_CONFIGS = [
  { key: "instagram", name: "Instagram", icon: SocialIcons.instagram, prefix: "https://instagram.com/" },
  { key: "facebook", name: "Facebook", icon: SocialIcons.facebook, prefix: "https://facebook.com/" },
  { key: "twitter", name: "X / Twitter", icon: SocialIcons.twitter, prefix: "https://x.com/" },
  { key: "youtube", name: "YouTube", icon: SocialIcons.youtube, prefix: "https://youtube.com/" },
  { key: "linkedin", name: "LinkedIn", icon: SocialIcons.linkedin, prefix: "https://linkedin.com/" },
  { key: "whatsapp", name: "WhatsApp", icon: SocialIcons.whatsapp },
];

function formatSocialUrl(key, rawValue) {
  if (!rawValue) return null;
  const val = String(rawValue).trim();
  if (!val) return null;

  if (key === "whatsapp") {
    if (val.startsWith("http://") || val.startsWith("https://")) return val;
    const clean = val.replace(/[^0-9]/g, "");
    return `https://wa.me/${clean.length === 10 ? `91${clean}` : clean}`;
  }

  if (val.startsWith("http://") || val.startsWith("https://")) return val;
  const cleanHandle = val.replace(/^@/, "");
  const conf = SOCIAL_CONFIGS.find((c) => c.key === key);
  return conf ? `${conf.prefix}${cleanHandle}` : `https://${val}`;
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

function summarizeHours(businessHours = []) {
  if (!Array.isArray(businessHours) || businessHours.length === 0) {
    return ["Mon – Sun : Open for Dine-in"];
  }
  const openSlots = businessHours.filter((d) => d.isOpen && d.slots?.[0]);
  const closedDays = businessHours.filter((d) => !d.isOpen).map((d) => d.day);

  const lines = [];
  if (openSlots.length > 0) {
    const first = openSlots[0];
    const range = `${formatTime12h(first.slots[0].open)} – ${formatTime12h(first.slots[0].close)}`;
    if (openSlots.length === 7) {
      lines.push(`Mon – Sun : ${range}`);
    } else if (openSlots.length >= 2) {
      lines.push(`${openSlots[0].day.slice(0, 3)} – ${openSlots[openSlots.length - 1].day.slice(0, 3)} : ${range}`);
    } else {
      lines.push(`${first.day} : ${range}`);
    }
  }
  if (closedDays.length > 0) {
    lines.push(`${closedDays.join(", ")} : Closed`);
  }
  return lines;
}

export default function PublicFooter({
  footerSection,
  restaurantName = "Restaurant",
  restaurantTagline,
  restaurantDescription,
  logo,
  address,
  directionsUrl,
  contact = {},
  businessHours = [],
  sections = [],
}) {
  const content = footerSection?.content
    ? footerSection.content
    : footerSection && (footerSection.title || footerSection.sectionLinks || footerSection.socialLinks)
    ? footerSection
    : {};

  const isEnabled = footerSection ? footerSection.enabled !== false : false;
  if (!isEnabled) return null;

  const rawTitle = content?.title?.trim();
  const title =
    rawTitle && rawTitle !== "Restaurant Name" && rawTitle !== "Tasty Bites"
      ? rawTitle
      : restaurantName || "Restaurant";

  const rawDescription = content?.description?.trim();
  const description =
    rawDescription && rawDescription.toLowerCase() !== "description"
      ? rawDescription
      : restaurantDescription ||
        restaurantTagline ||
        "Great food, warm hospitality, and a relaxing space to dine with family and friends.";

  const socialLinksData = content.socialLinks || {};
  const activeSocials = SOCIAL_CONFIGS.map((conf) => {
    const rawVal = socialLinksData[conf.key] || (conf.key === "whatsapp" ? contact?.whatsapp : null);
    return { ...conf, url: formatSocialUrl(conf.key, rawVal) };
  }).filter((item) => Boolean(item.url));

  const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "");
  const logoSrc = logo
    ? logo.startsWith("http://") || logo.startsWith("https://")
      ? logo
      : `${API_BASE}${logo.startsWith("/") ? logo : `/${logo}`}`
    : null;

  const hoursLines = summarizeHours(businessHours);
  const mapDirectionsHref =
    directionsUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address || title)}`;

  const hasInquiry = sections?.some(
    (s) => (s.sectionId === "inquiry" || s.type === "inquiry" || s.id === "inquiry") && s.enabled !== false
  );

  return (
    <footer className="relative overflow-hidden bg-[#240606] text-[#FFFDF9] border-t border-white/10 mt-auto">
      {/* Static Bottom-Left Corner Decorative Silhouette */}
      <svg
        aria-hidden="true"
        viewBox="0 0 320 140"
        fill="none"
        className="pointer-events-none absolute bottom-0 left-0 w-44 sm:w-72 opacity-15 sm:opacity-20 text-[#E5A978]"
      >
        {/* Awning & Cafe Front Silhouette */}
        <path
          d="M12 140 V74 L30 56 H148 L166 74 V140"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M24 74 C24 85 40 85 40 74 C40 85 56 85 56 74 C56 85 72 85 72 74 C72 85 88 85 88 74 C88 85 104 85 104 74 C104 85 120 85 120 74 C120 85 136 85 136 74 C136 85 152 85 152 74"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <rect x="40" y="92" width="44" height="30" rx="3" stroke="currentColor" strokeWidth="1.4" />
        <rect x="102" y="92" width="32" height="48" rx="2" stroke="currentColor" strokeWidth="1.4" />
        {/* Botanical / Lamp Accent */}
        <path d="M198 140 V88" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="198" cy="82" r="7" stroke="currentColor" strokeWidth="1.4" />
        <path
          d="M236 140 C236 112 254 98 274 96 C264 114 256 128 236 140 Z"
          stroke="currentColor"
          strokeWidth="1.3"
        />
        <path
          d="M228 140 C222 120 210 108 194 106 C204 120 214 132 228 140 Z"
          stroke="currentColor"
          strokeWidth="1.3"
        />
      </svg>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-8 sm:pt-14 relative z-10">
        {/* Top 3 Columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10 items-start">
          {/* Column 1: Brand & Description */}
          <div className="space-y-3.5">
            <div className="flex items-center gap-3">
              {logoSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoSrc}
                  alt={title}
                  className="w-10 h-10 rounded-xl object-cover border border-white/20 shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-[#F3C89B] shrink-0">
                  <Utensils className="w-5 h-5" />
                </div>
              )}
              <h3 className="text-lg sm:text-xl font-bold text-white truncate">{title}</h3>
            </div>

            <p className="text-xs sm:text-sm text-[#D9C3B8] leading-relaxed max-w-xs">
              {description}
            </p>
          </div>

          {/* Column 2: Visit Us */}
          <div className="space-y-3">
            <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#D9C3B8] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#F3C89B]" />
              <span>Visit Us</span>
            </h4>
            <p className="text-xs sm:text-sm text-white/90 leading-relaxed max-w-xs">
              {address || "Visit our restaurant for fresh dine-in meals."}
            </p>
            <a
              href={mapDirectionsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-white/25 hover:border-white/50 text-xs font-semibold text-white transition-colors"
            >
              <span>Get Directions</span>
              <Navigation className="w-3 h-3" />
            </a>
          </div>

          {/* Column 3: Opening Hours */}
          <div className="space-y-3">
            <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#D9C3B8] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#F3C89B]" />
              <span>Opening Hours</span>
            </h4>
            <div className="space-y-1.5 text-xs sm:text-sm text-white/90">
              {hoursLines.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Legal & Socials Bar */}
        <div className="mt-10 sm:mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left text-xs text-[#CBB2A6]">
          <p>
            &copy; {new Date().getFullYear()} {title}. All rights reserved. Powered by{" "}
            <Link href="/" className="text-white font-semibold hover:underline">
              KuchAur
            </Link>
            .
          </p>

          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-4">
            {hasInquiry && (
              <a href="#inquiry" className="hover:text-white transition-colors">
                Contact Us
              </a>
            )}
            <a href="#menu" className="hover:text-white transition-colors">
              Menu
            </a>

            {activeSocials.length > 0 && (
              <div className="flex items-center gap-2">
                {activeSocials.map(({ key, name, icon: Icon, url }) => (
                  <a
                    key={key}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={name}
                    aria-label={name}
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-colors"
                  >
                    <Icon size={14} />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
