"use client";

import React, { useState, useMemo, useEffect } from "react";
import { Calendar, Clock } from "lucide-react";

function formatTime12h(timeStr) {
  if (!timeStr || typeof timeStr !== "string") return "";
  const trimmed = timeStr.trim();
  if (/am|pm/i.test(trimmed)) return trimmed;
  const parts = trimmed.split(":");
  if (parts.length < 2) return trimmed;
  const h = parseInt(parts[0], 10);
  const m = parts[1].padStart(2, "0");
  if (Number.isNaN(h)) return trimmed;
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m} ${suffix}`;
}

export default function PublicHoursBoard({
  title = "Opening Hours",
  description = "Check our daily timings and plan your dine-in, takeaway or delivery.",
  businessHours = [],
}) {
  const days = useMemo(() => {
    const order = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    if (!Array.isArray(businessHours) || businessHours.length === 0) {
      return order.map((day) => ({
        day,
        isOpen: day !== "Sunday",
        slots: [{ open: "10:00", close: "23:00" }],
      }));
    }
    return businessHours;
  }, [businessHours]);

  const todayName = useMemo(() => {
    const names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    return names[new Date().getDay()];
  }, []);

  const [activeDay, setActiveDay] = useState(() => {
    const firstOpen = days.find((d) => d.isOpen);
    return firstOpen?.day || days[0]?.day || "Monday";
  });

  useEffect(() => {
    const todaySlot = days.find((d) => d.day === todayName && d.isOpen);
    if (todaySlot) {
      setActiveDay(todaySlot.day);
    }
  }, [days, todayName]);

  if (!days || days.length === 0) return null;

  return (
    <section id="hours" className="py-10 sm:py-12" style={{ backgroundColor: "var(--theme-background)" }}>
      <div className="portfolio-container">
        <div
          className="relative rounded-2xl border p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-[0.44fr_1px_1.2fr] gap-5 items-stretch overflow-hidden"
          style={{
            backgroundColor: "var(--theme-surface)",
            borderColor: "var(--theme-border)",
          }}
        >
          {/* Left heading & cafe awning illustration */}
          <div className="relative z-10 flex flex-col justify-between lg:pb-24">
            <div>
              <h2 className="portfolio-section-title leading-[1.04]">
                {title.includes(" ") ? (
                  <>
                    {title.split(" ").slice(0, -1).join(" ")}
                    <br />
                    {title.split(" ").slice(-1)[0]}
                  </>
                ) : (
                  title
                )}
              </h2>
              {description && (
                <p
                  className="mt-3 text-xs sm:text-sm leading-relaxed max-w-[240px]"
                  style={{ color: "var(--theme-text-muted)" }}
                >
                  {description}
                </p>
              )}
            </div>

            {/* Subtle inline decorative bistro awning SVG (theme-adaptive, no external asset needed) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 260 110"
              className="hidden lg:block absolute -left-3 -bottom-4 w-56 opacity-20 pointer-events-none"
              fill="none"
            >
              <path
                d="M16 42 L48 16 H212 L244 42 Z"
                stroke="var(--theme-primary)"
                strokeWidth="2"
                fill="var(--theme-primary-soft)"
              />
              <path
                d="M24 42 C24 54 44 54 44 42 C44 54 64 54 64 42 C64 54 84 54 84 42 C84 54 104 54 104 42 C104 54 124 54 124 42 C124 54 144 54 144 42 C144 54 164 54 164 42 C164 54 184 54 184 42 C184 54 204 54 204 42 C204 54 224 54 224 42"
                stroke="var(--theme-primary)"
                strokeWidth="2"
              />
              <rect x="44" y="54" width="172" height="50" stroke="var(--theme-text)" strokeOpacity="0.4" strokeWidth="1.5" />
              <rect x="64" y="66" width="46" height="28" rx="3" stroke="var(--theme-text)" strokeOpacity="0.35" strokeWidth="1.4" />
              <rect x="132" y="62" width="38" height="42" rx="2" stroke="var(--theme-text)" strokeOpacity="0.35" strokeWidth="1.4" />
            </svg>
          </div>

          <div
            className="hidden lg:block w-px my-1 opacity-75"
            style={{ backgroundColor: "var(--theme-primary)" }}
            aria-hidden="true"
          />

          {/* Right schedule rows */}
          <div className="relative z-10 flex flex-col gap-2">
            {days.map((slot, idx) => {
              const isOpen = Boolean(slot.isOpen);
              const isActive = isOpen && activeDay === slot.day;
              const timeRange = isOpen
                ? slot.slots?.[0]
                  ? `${formatTime12h(slot.slots[0].open)} – ${formatTime12h(slot.slots[0].close)}`
                  : "Open"
                : "Closed";

              return (
                <button
                  key={slot.day || idx}
                  type="button"
                  disabled={!isOpen}
                  onClick={() => isOpen && setActiveDay(slot.day)}
                  style={{
                    backgroundColor: isActive
                      ? "var(--theme-primary)"
                      : isOpen
                      ? "var(--theme-background)"
                      : "var(--theme-surface-soft)",
                    borderColor: isActive ? "var(--theme-primary)" : "var(--theme-border)",
                    color: isActive ? "var(--theme-primary-text)" : "var(--theme-text)",
                    opacity: isOpen ? 1 : 0.78,
                  }}
                  className={`w-full text-left grid grid-cols-[1fr_auto] sm:grid-cols-[1.1fr_1.5fr_auto] items-center gap-2 sm:gap-3 px-4 py-2.5 rounded-lg border text-xs sm:text-sm font-bold transition-colors ${
                    isOpen ? "cursor-pointer" : "cursor-default"
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Calendar
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: isActive ? "var(--theme-primary-text)" : "var(--theme-primary)" }}
                    />
                    <span>{slot.day}</span>
                  </span>

                  <span className="col-span-2 sm:col-span-1 order-3 sm:order-2 inline-flex items-center gap-2 text-xs sm:text-sm font-semibold opacity-90">
                    <Clock
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: isActive ? "var(--theme-primary-text)" : "var(--theme-primary)" }}
                    />
                    <span>{timeRange}</span>
                  </span>

                  <span
                    className="order-2 sm:order-3 inline-flex items-center justify-center gap-1.5 min-w-[78px] px-3 py-1 rounded-full text-[11px] font-bold leading-none"
                    style={{
                      backgroundColor: !isOpen
                        ? "var(--theme-primary)"
                        : isActive
                        ? "var(--theme-background)"
                        : "var(--theme-surface-soft)",
                      color: !isOpen
                        ? "var(--theme-primary-text)"
                        : "var(--theme-text)",
                    }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{
                        backgroundColor: !isOpen
                          ? "var(--theme-primary-text)"
                          : "var(--theme-primary)",
                      }}
                    />
                    <span>{isOpen ? "Open" : "Closed"}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
