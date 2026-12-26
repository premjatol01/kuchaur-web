import React from "react";
import Link from "next/link";
import { MapPin, Clock, Navigation, Coffee, ArrowUpRight } from "lucide-react";

const SocialIcons = {
  instagram: ({ size = 14 }) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  ),
  facebook: ({ size = 14 }) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  ),
  twitter: ({ size = 14 }) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
      <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
    </svg>
  ),
  youtube: ({ size = 14 }) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <polygon points="10 15 15 12 10 9 10 15" />
    </svg>
  ),
  linkedin: ({ size = 14 }) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  ),
  whatsapp: ({ size = 14 }) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
    return clean ? `https://wa.me/${clean.length === 10 ? `91${clean}` : clean}` : null;
  }
  if (val.startsWith("http://") || val.startsWith("https://")) return val;
  const cleanHandle = val.replace(/^@/, "");
  const conf = SOCIAL_CONFIGS.find((c) => c.key === key);
  return conf ? `${conf.prefix}${cleanHandle}` : `https://${val}`;
}

function summarizeHours(businessHours = []) {
  if (!Array.isArray(businessHours) || businessHours.length === 0) {
    return ["Mon – Sat : 10:00 AM – 11:00 PM", "Sunday : Closed"];
  }
  const openDays = businessHours.filter((d) => d.isOpen);
  const closedDays = businessHours.filter((d) => !d.isOpen);
  const lines = [];

  if (openDays.length > 0) {
    const first = openDays[0];
    const last = openDays[openDays.length - 1];
    const slot = first.slots?.[0];
    const timeLabel = slot ? `${slot.open} – ${slot.close}` : "Open";
    const dayLabel =
      openDays.length === 7
        ? "Mon – Sun"
        : openDays.length > 1
        ? `${first.day.slice(0, 3)} – ${last.day.slice(0, 3)}`
        : first.day;
    lines.push(`${dayLabel} : ${timeLabel}`);
  }
  if (closedDays.length > 0) {
    lines.push(`${closedDays.map((d) => d.day.slice(0, 3)).join(", ")} : Closed`);
  }
  return lines;
}

export default function PublicFooter({
  footerSection,
  restaurantName = "Restaurant",
  restaurantTagline,
  restaurantDescription,
  address,
  city,
  contact = {},
  businessHours = [],
  sections = [],
  directionsUrl,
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
        "Great food, warm hospitality, and a welcoming space to dine.";

  const socialLinksData = content.socialLinks || {};
  const activeSocials = SOCIAL_CONFIGS.map((conf) => {
    const rawVal = socialLinksData[conf.key] || (conf.key === "whatsapp" ? contact?.whatsapp : null);
    return { ...conf, url: formatSocialUrl(conf.key, rawVal) };
  }).filter((item) => Boolean(item.url));

  const defaultSectionLinks = [
    { id: "hero", label: "Home", href: "#hero", enabled: true },
    { id: "about", label: "About", href: "#about", enabled: true },
    { id: "menu", label: "Menu", href: "#menu", enabled: true },
    { id: "offers", label: "Offers", href: "#offers", enabled: true },
    { id: "reviews", label: "Reviews", href: "#reviews", enabled: true },
    { id: "inquiry", label: "Contact Us", href: "#inquiry", enabled: true },
  ];

  const rawSectionLinks =
    Array.isArray(content.sectionLinks) && content.sectionLinks.length > 0
      ? content.sectionLinks
      : defaultSectionLinks;

  const visibleSectionLinks = rawSectionLinks.filter((link) => {
    if (!link || link.enabled === false) return false;
    const secId = link.id || link.href?.replace(/^#/, "");
    if (sections?.length > 0 && secId) {
      const match = sections.find(
        (s) => s.sectionId === secId || s.type === secId || s.id === secId
      );
      if (match) return match.enabled !== false;
    }
    return true;
  });

  const hoursLines = summarizeHours(businessHours);
  const resolvedDirectionsUrl =
    directionsUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      address || `${title} ${city || ""}`
    )}`;

  return (
    <footer
      className="relative overflow-hidden text-[#eadcd3] pt-11 pb-6"
      style={{ backgroundColor: "var(--theme-footer-bg)" }}
    >
      {/* Subtle decorative corner silhouettes */}
      <svg
        className="absolute bottom-0 left-0 w-44 h-28 pointer-events-none opacity-25"
        viewBox="0 0 180 120"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M10,120 V68 M10,82 C26,74 32,58 24,42 M10,72 C-6,64 -4,44 10,36"
          stroke="var(--theme-secondary)"
          strokeWidth="1.5"
        />
        <circle cx="28" cy="40" r="18" fill="var(--theme-secondary)" fillOpacity="0.1" />
      </svg>
      <svg
        className="absolute bottom-0 right-0 w-52 h-24 pointer-events-none opacity-20"
        viewBox="0 0 220 110"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M20,110 V76 H52 V110 M66,110 V62 H104 V110 M118,110 V78 H160 V110 M174,110 V54 H210 V110"
          stroke="var(--theme-secondary)"
          strokeWidth="1.2"
          fill="var(--theme-secondary)"
          fillOpacity="0.08"
        />
      </svg>

      <div className="portfolio-container relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 md:gap-0 pb-8 border-b border-white/15">
          {/* Col 1: Brand */}
          <div className="md:pr-7">
            <div className="flex items-center gap-2.5 text-[#fff7ee] text-base font-bold">
              <Coffee className="w-5 h-5 shrink-0" style={{ color: "var(--theme-secondary)" }} />
              <span>{title}</span>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-[#cfc0b7] max-w-[270px]">
              {description}
            </p>
          </div>

          {/* Col 2: Visit Us */}
          <div className="md:px-7 md:border-l border-white/15">
            <div
              className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase"
              style={{ color: "var(--theme-secondary)" }}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Visit Us</span>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-[#e6d7ce]">
              {address || (city ? `${city}, India` : "Dine in with us")}
            </p>
            <a
              href={resolvedDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3.5 inline-flex items-center gap-2 px-3.5 py-1.5 rounded border border-white/30 text-xs font-semibold text-[#f6e8da] hover:bg-white/10 transition-colors"
            >
              <span>Get Directions</span>
              <Navigation className="w-3 h-3" />
            </a>
          </div>

          {/* Col 3: Opening Hours */}
          <div className="md:pl-7 md:border-l border-white/15">
            <div
              className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase"
              style={{ color: "var(--theme-secondary)" }}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Opening Hours</span>
            </div>
            <div className="mt-2.5 space-y-1 text-xs text-[#e6d7ce] tabular-nums">
              {hoursLines.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#ad9b91]">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              &copy; {new Date().getFullYear()} {title}. All rights reserved.
            </span>
            <span className="inline-flex items-center gap-1">
              <span>• Powered by</span>
              <Link
                href="/"
                className="font-bold hover:underline inline-flex items-center gap-0.5 text-[#f6e8da]"
              >
                <span>KuchAur</span>
                <ArrowUpRight className="w-3 h-3" />
              </Link>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            {visibleSectionLinks.length > 0 && (
              <div className="flex flex-wrap items-center gap-4 text-[#cbbcb3]">
                {visibleSectionLinks.slice(0, 4).map((link, idx) => (
                  <a key={idx} href={link.href} className="hover:text-[#fff6ed] transition-colors">
                    {link.label}
                  </a>
                ))}
              </div>
            )}

            {activeSocials.length > 0 && (
              <div className="flex items-center gap-2" aria-label="Social media">
                {activeSocials.map(({ key, name, icon: Icon, url }) => (
                  <a
                    key={key}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={name}
                    aria-label={name}
                    className="w-7 h-7 rounded-md border border-white/25 text-[#d8c6bb] grid place-items-center hover:bg-white/10 hover:text-white transition-colors"
                  >
                    <Icon size={13} />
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
