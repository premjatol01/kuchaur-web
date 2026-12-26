"use client";

import { getApiUrl } from "@/utils/apiUrl";
import React, { useState } from "react";
import {
  Send,
  LoaderCircle,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
  MessageSquare,
  User,
  List,
  PencilLine,
} from "lucide-react";

export default function InquiryForm({
  subdomain,
  content = {},
  restaurantName,
  contactInfo = {},
}) {
  const fields = content?.fields || {
    name: { enabled: true, required: true },
    mobile: { enabled: true, required: true },
    email: { enabled: true, required: false },
    purpose: { enabled: true, required: false },
    message: { enabled: true, required: true },
  };

  const purposeOptions =
    content?.purposeOptions && content.purposeOptions.length > 0
      ? content.purposeOptions
      : [
          "General Inquiry",
          "Table Reservation",
          "Group Booking",
          "Catering / Events",
          "Feedback",
          "Other",
        ];

  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    email: "",
    purpose: purposeOptions[0] || "General Inquiry",
    message: "",
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [serverError, setServerError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (fields.name?.enabled && fields.name?.required && !formData.name.trim()) {
      newErrors.name = "Please enter your name";
    }

    if (fields.mobile?.enabled) {
      if (fields.mobile?.required && !formData.mobile.trim()) {
        newErrors.mobile = "Please enter your mobile number";
      } else if (
        formData.mobile.trim() &&
        !/^[6-9]\d{9}$/.test(formData.mobile.replace(/\D/g, ""))
      ) {
        newErrors.mobile = "Please enter a valid 10-digit mobile number";
      }
    }

    if (fields.email?.enabled) {
      if (fields.email?.required && !formData.email.trim()) {
        newErrors.email = "Please enter your email address";
      } else if (
        formData.email.trim() &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
      ) {
        newErrors.email = "Please enter a valid email address";
      }
    }

    if (fields.message?.enabled && fields.message?.required && !formData.message.trim()) {
      newErrors.message = "Please write your message or question";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const apiUrl = getApiUrl();
      const res = await fetch(`${apiUrl}/restaurant/website/public/inquiry/${subdomain}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name.trim(),
          mobile: formData.mobile.trim(),
          email: formData.email.trim(),
          purpose: fields.purpose?.enabled ? formData.purpose : undefined,
          message: formData.message.trim(),
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setIsSubmitted(true);
      } else {
        setServerError(data.message || "Failed to submit inquiry. Please try again.");
      }
    } catch {
      setServerError("Network error. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({
      name: "",
      mobile: "",
      email: "",
      purpose: purposeOptions[0] || "General Inquiry",
      message: "",
    });
    setErrors({});
    setServerError("");
    setIsSubmitted(false);
  };

  const displayPhone = contactInfo.phone || contactInfo.whatsapp || contactInfo.supportPhone;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[0.72fr_1.28fr] gap-9 items-start">
      {/* Left Column: Contact Details on Theme Accent Band */}
      <div>
        <h2 className="portfolio-section-title-band">
          {content?.title || "Contact Us"}
        </h2>
        <p
          className="mt-3 text-sm leading-relaxed max-w-xs"
          style={{ color: "var(--theme-band-muted)" }}
        >
          {content?.description ||
            "Questions, table requests or special plans? Send us an inquiry. We'd love to hear from you."}
        </p>

        <div className="mt-6 flex flex-col gap-4">
          {displayPhone && (
            <a
              href={`tel:${displayPhone.replace(/[^0-9+]/g, "")}`}
              className="flex items-center gap-3 transition-transform hover:translate-x-1"
              style={{ color: "var(--theme-band-text)" }}
            >
              <span
                className="w-10 h-10 rounded-lg grid place-items-center shrink-0"
                style={{
                  backgroundColor: "var(--theme-secondary)",
                  color: "var(--theme-primary)",
                }}
              >
                <Phone className="w-4 h-4" />
              </span>
              <span className="min-w-0">
                <small
                  className="block text-[11px]"
                  style={{ color: "var(--theme-band-muted)" }}
                >
                  Call or WhatsApp
                </small>
                <strong className="block text-sm font-semibold truncate">
                  {displayPhone}
                  {contactInfo.alternatePhone ? ` / ${contactInfo.alternatePhone}` : ""}
                </strong>
              </span>
            </a>
          )}

          {(contactInfo.email || contactInfo.alternateEmail) && (
            <a
              href={`mailto:${contactInfo.email || contactInfo.alternateEmail}`}
              className="flex items-center gap-3 transition-transform hover:translate-x-1"
              style={{ color: "var(--theme-band-text)" }}
            >
              <span
                className="w-10 h-10 rounded-lg grid place-items-center shrink-0"
                style={{
                  backgroundColor: "var(--theme-secondary)",
                  color: "var(--theme-primary)",
                }}
              >
                <Mail className="w-4 h-4" />
              </span>
              <span className="min-w-0">
                <small
                  className="block text-[11px]"
                  style={{ color: "var(--theme-band-muted)" }}
                >
                  Email
                </small>
                <strong className="block text-sm font-semibold break-all">
                  {contactInfo.email || contactInfo.alternateEmail}
                </strong>
              </span>
            </a>
          )}

          {contactInfo.address && (
            <a
              href="#map"
              className="flex items-center gap-3 transition-transform hover:translate-x-1"
              style={{ color: "var(--theme-band-text)" }}
            >
              <span
                className="w-10 h-10 rounded-lg grid place-items-center shrink-0"
                style={{
                  backgroundColor: "var(--theme-secondary)",
                  color: "var(--theme-primary)",
                }}
              >
                <MapPin className="w-4 h-4" />
              </span>
              <span className="min-w-0">
                <small
                  className="block text-[11px]"
                  style={{ color: "var(--theme-band-muted)" }}
                >
                  Visit Us
                </small>
                <strong className="block text-sm font-semibold leading-snug">
                  {contactInfo.address}
                </strong>
              </span>
            </a>
          )}
        </div>
      </div>

      {/* Right Column: Framed Inquiry Card */}
      <div className="rounded-xl overflow-hidden shadow-[0_18px_40px_rgba(0,0,0,0.28)]">
        <div className="flex items-center gap-2.5 px-5 py-3.5 bg-[#22120f] text-[#fff8f0] text-base font-bold">
          <MessageSquare className="w-4 h-4" />
          <span>Send a Message</span>
        </div>

        <div
          className="p-5 sm:p-6"
          style={{
            backgroundColor: "var(--theme-background)",
            color: "var(--theme-text)",
          }}
        >
          {isSubmitted ? (
            <div className="py-10 text-center space-y-4">
              <div
                style={{
                  backgroundColor: "color-mix(in srgb, #10b981 15%, transparent)",
                  color: "#10b981",
                }}
                className="w-14 h-14 rounded-full flex items-center justify-center mx-auto"
              >
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-lg font-bold" style={{ color: "var(--theme-text)" }}>
                  Thank You!
                </h4>
                <p className="text-xs sm:text-sm max-w-md mx-auto" style={{ color: "var(--theme-text-muted)" }}>
                  Your inquiry has been delivered directly to {restaurantName || "our team"}. We will contact you at{" "}
                  <strong style={{ color: "var(--theme-text)" }}>{formData.mobile}</strong> shortly.
                </p>
              </div>
              <button
                type="button"
                onClick={handleReset}
                style={{
                  borderColor: "var(--theme-border)",
                  color: "var(--theme-text)",
                }}
                className="px-4 py-2 rounded-lg border text-xs font-semibold hover:opacity-80 transition-opacity cursor-pointer"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
              {serverError && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-600 text-xs">
                  {serverError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {fields.name?.enabled && (
                  <div>
                    <div className="relative flex items-center">
                      <span
                        className="absolute left-3 pointer-events-none"
                        style={{ color: "var(--theme-text-muted)" }}
                      >
                        <User className="w-3.5 h-3.5" />
                      </span>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder={`Your name${fields.name.required ? " *" : ""}`}
                        style={{
                          backgroundColor: "var(--theme-input)",
                          borderColor: errors.name ? "#ef4444" : "var(--theme-border)",
                          color: "var(--theme-text)",
                        }}
                        className="w-full pl-9 pr-3 py-2.5 rounded-md border text-xs sm:text-sm outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20"
                      />
                    </div>
                    {errors.name && <p className="text-red-500 text-[11px] mt-1">{errors.name}</p>}
                  </div>
                )}

                {fields.mobile?.enabled && (
                  <div>
                    <div className="relative flex items-center">
                      <span
                        className="absolute left-3 pointer-events-none"
                        style={{ color: "var(--theme-text-muted)" }}
                      >
                        <Phone className="w-3.5 h-3.5" />
                      </span>
                      <input
                        type="tel"
                        name="mobile"
                        value={formData.mobile}
                        onChange={handleChange}
                        maxLength={10}
                        placeholder={`10-digit mobile number${fields.mobile.required ? " *" : ""}`}
                        style={{
                          backgroundColor: "var(--theme-input)",
                          borderColor: errors.mobile ? "#ef4444" : "var(--theme-border)",
                          color: "var(--theme-text)",
                        }}
                        className="w-full pl-9 pr-3 py-2.5 rounded-md border text-xs sm:text-sm outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20"
                      />
                    </div>
                    {errors.mobile && <p className="text-red-500 text-[11px] mt-1">{errors.mobile}</p>}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {fields.email?.enabled && (
                  <div>
                    <div className="relative flex items-center">
                      <span
                        className="absolute left-3 pointer-events-none"
                        style={{ color: "var(--theme-text-muted)" }}
                      >
                        <Mail className="w-3.5 h-3.5" />
                      </span>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder={`Email address${fields.email.required ? " *" : ""}`}
                        style={{
                          backgroundColor: "var(--theme-input)",
                          borderColor: errors.email ? "#ef4444" : "var(--theme-border)",
                          color: "var(--theme-text)",
                        }}
                        className="w-full pl-9 pr-3 py-2.5 rounded-md border text-xs sm:text-sm outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20"
                      />
                    </div>
                    {errors.email && <p className="text-red-500 text-[11px] mt-1">{errors.email}</p>}
                  </div>
                )}

                {fields.purpose?.enabled && (
                  <div className="relative flex items-center">
                    <span
                      className="absolute left-3 pointer-events-none"
                      style={{ color: "var(--theme-text-muted)" }}
                    >
                      <List className="w-3.5 h-3.5" />
                    </span>
                    <select
                      name="purpose"
                      value={formData.purpose}
                      onChange={handleChange}
                      style={{
                        backgroundColor: "var(--theme-input)",
                        borderColor: "var(--theme-border)",
                        color: "var(--theme-text)",
                      }}
                      className="w-full pl-9 pr-3 py-2.5 rounded-md border text-xs sm:text-sm outline-none cursor-pointer focus:ring-2 focus:ring-[var(--theme-primary)]/20"
                    >
                      {purposeOptions.map((opt, i) => (
                        <option key={i} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {fields.message?.enabled && (
                <div>
                  <div className="relative">
                    <span
                      className="absolute left-3 top-3 pointer-events-none"
                      style={{ color: "var(--theme-text-muted)" }}
                    >
                      <PencilLine className="w-3.5 h-3.5" />
                    </span>
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      rows={4}
                      placeholder="How can we help?"
                      style={{
                        backgroundColor: "var(--theme-input)",
                        borderColor: errors.message ? "#ef4444" : "var(--theme-border)",
                        color: "var(--theme-text)",
                      }}
                      className="w-full pl-9 pr-3 py-2.5 rounded-md border text-xs sm:text-sm outline-none resize-y focus:ring-2 focus:ring-[var(--theme-primary)]/20"
                    />
                  </div>
                  {errors.message && <p className="text-red-500 text-[11px] mt-1">{errors.message}</p>}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                style={{
                  backgroundColor: "var(--theme-primary)",
                  color: "var(--theme-primary-text)",
                }}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md text-xs sm:text-sm font-semibold transition-all hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <LoaderCircle className="w-4 h-4 animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <span>Submit Inquiry</span>
                    <Send className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
