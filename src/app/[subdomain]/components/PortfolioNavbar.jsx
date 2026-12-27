"use client";

import React, { Suspense, useEffect, useState } from "react";
import { Menu, X, MessageCircle, UtensilsCrossed, CalendarCheck } from "lucide-react";
import BackToMenuButton from "./BackToMenuButton";

export default function PortfolioNavbar({
  subdomain,
  restaurantName = "Restaurant",
  logoUrl = "",
  establishmentYear,
  displayCity,
  tagline,
  whatsappNumber,
  navLinks = [],
  menuEnabled = true,
  inquiryEnabled = true,
}) {
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const initials = (restaurantName || "R")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

  const subLabel = establishmentYear
    ? `EST. ${establishmentYear}${displayCity ? ` • ${displayCity}` : ""}`
    : displayCity || tagline || "";

  const cleanWa = whatsappNumber
    ? whatsappNumber.replace(/[^0-9]/g, "")
    : "";
  const waHref = cleanWa
    ? `https://wa.me/${cleanWa.length === 10 ? `91${cleanWa}` : cleanWa}`
    : "";

  const primaryHref = menuEnabled ? "#menu" : inquiryEnabled ? "#inquiry" : "#hero";
  const primaryLabel = menuEnabled ? "Explore Menu" : "Book a Table";

  return (
    <header className={`portfolio-header ${scrolled ? "scrolled" : ""}`} id="siteHeader">
      <div className="portfolio-container portfolio-nav-inner">
        <a href="#hero" className="portfolio-brand" aria-label={`${restaurantName} Home`}>
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt={restaurantName} className="portfolio-brand-logo" />
          ) : (
            <span className="portfolio-brand-badge">{initials || "R"}</span>
          )}
          <span className="portfolio-brand-text">
            <span className="portfolio-brand-name">{restaurantName}</span>
            {subLabel && <span className="portfolio-brand-sub">{subLabel}</span>}
          </span>
        </a>

        <nav className="portfolio-nav-links hidden lg:flex" aria-label="Primary Navigation">
          {navLinks.map((item) => (
            <a key={item.id} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="portfolio-nav-actions hidden lg:flex">
          <Suspense fallback={null}>
            <BackToMenuButton subdomain={subdomain} />
          </Suspense>
          <a href={primaryHref} className="portfolio-btn-nav-white">
            {menuEnabled ? <UtensilsCrossed className="w-3.5 h-3.5" /> : <CalendarCheck className="w-3.5 h-3.5" />}
            <span>{primaryLabel}</span>
          </a>
          {waHref ? (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="portfolio-btn-nav-accent"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp Us</span>
            </a>
          ) : (
            inquiryEnabled && (
              <a href="#inquiry" className="portfolio-btn-nav-accent">
                <span>Contact Us</span>
              </a>
            )
          )}
        </div>

        <button
          type="button"
          className="lg:hidden p-2 rounded-lg text-[#fff8f3] hover:bg-white/10 transition-colors cursor-pointer"
          aria-label="Toggle Menu"
          aria-expanded={drawerOpen}
          onClick={() => setDrawerOpen((prev) => !prev)}
        >
          {drawerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {drawerOpen && (
        <div
          className="lg:hidden px-6 pt-3 pb-5 flex flex-col gap-3 border-t border-white/10"
          style={{ background: "var(--theme-nav-bg-scrolled)" }}
        >
          {navLinks.map((item) => (
            <a
              key={item.id}
              href={item.href}
              onClick={() => setDrawerOpen(false)}
              className="text-xs font-bold tracking-wider uppercase text-[#f8ece4] py-1"
            >
              {item.label}
            </a>
          ))}
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <Suspense fallback={null}>
            <BackToMenuButton subdomain={subdomain} />
          </Suspense>
            <a
              href={primaryHref}
              onClick={() => setDrawerOpen(false)}
              className="portfolio-btn-nav-white"
            >
              {primaryLabel}
            </a>
            {waHref ? (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setDrawerOpen(false)}
                className="portfolio-btn-nav-accent"
              >
                WhatsApp Us
              </a>
            ) : (
              inquiryEnabled && (
                <a
                  href="#inquiry"
                  onClick={() => setDrawerOpen(false)}
                  className="portfolio-btn-nav-accent"
                >
                  Contact Us
                </a>
              )
            )}
          </div>
        </div>
      )}
    </header>
  );
}
