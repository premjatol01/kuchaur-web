"use client";

import React, { useEffect, useState } from "react";
import { Utensils, MessageCircle, Menu, X } from "lucide-react";
import BackToMenuButton from "./BackToMenuButton";

export default function PortfolioHeader({
  subdomain,
  name = "Restaurant",
  logoSrc = "",
  subCaption = "",
  navLinks = [],
  whatsappUrl = "",
}) {
  const [overHero, setOverHero] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const updateHeaderState = () => {
      const heroEl = document.getElementById("hero");
      if (!heroEl) {
        setOverHero(window.scrollY < 40);
        return;
      }
      const rect = heroEl.getBoundingClientRect();
      // Remain transparent while hero occupies behind the navbar
      setOverHero(rect.bottom > 72);
    };

    updateHeaderState();
    window.addEventListener("scroll", updateHeaderState, { passive: true });
    window.addEventListener("resize", updateHeaderState);
    return () => {
      window.removeEventListener("scroll", updateHeaderState);
      window.removeEventListener("resize", updateHeaderState);
    };
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 -mb-16 transition-all duration-300 text-white ${
        overHero && !mobileOpen
          ? "bg-transparent border-b border-transparent"
          : "bg-[#1D0505]/95 backdrop-blur-md border-b border-white/10 shadow-lg"
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2.5 sm:gap-4">
        {/* Brand */}
        <a href="#hero" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          {logoSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoSrc}
              alt={name}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border border-white/30 shrink-0"
            />
          ) : (
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#9E1F1F] border border-white/25 flex items-center justify-center text-white font-bold text-xs shrink-0">
              <Utensils className="w-4 h-4" />
            </div>
          )}
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-bold leading-tight text-white truncate">
              {name}
            </h1>
            {subCaption && (
              <p className="text-[9px] sm:text-[10px] tracking-widest uppercase text-white/75 truncate">
                {subCaption}
              </p>
            )}
          </div>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6 text-[11px] font-semibold tracking-wider uppercase text-white/85">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <BackToMenuButton subdomain={subdomain} />
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Chat on WhatsApp"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-full bg-[#9E1F1F] hover:bg-[#821818] text-white font-semibold text-xs transition-all shadow-sm"
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">WhatsApp</span>
            </a>
          )}

          {navLinks.length > 0 && (
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation"
              aria-expanded={mobileOpen}
              className="md:hidden p-2 rounded-lg text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Dropdown Nav */}
      {mobileOpen && navLinks.length > 0 && (
        <nav className="md:hidden bg-[#1D0505]/98 backdrop-blur-md border-t border-white/10 px-4 py-3 flex flex-col gap-1 max-h-[70vh] overflow-y-auto shadow-2xl">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="py-2.5 px-3 rounded-lg text-xs font-semibold uppercase tracking-wider text-white/90 hover:text-white hover:bg-white/10 active:bg-white/15 transition-colors"
            >
              {link.label}
            </a>
          ))}
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => setMobileOpen(false)}
              className="sm:hidden mt-1.5 py-2.5 px-3 rounded-lg bg-[#9E1F1F] text-white text-xs font-semibold flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
          )}
        </nav>
      )}
    </header>
  );
}
