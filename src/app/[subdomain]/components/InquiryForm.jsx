"use client";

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
  ListFilter,
  PencilLine,
} from "lucide-react";

const SERIF_FONT = {
  fontFamily: '"Playfair Display", Georgia, "Times New Roman", serif',
};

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
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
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

  const primaryPhoneOrWa = contactInfo.phone || contactInfo.whatsapp || contactInfo.alternatePhone;
  const primaryEmail = contactInfo.email || contactInfo.alternateEmail;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
      {/* Left Column: Direct Contact Info on Deep Crimson Background */}
      <div className="lg:col-span-5 text-white space-y-5 sm:space-y-6 pt-1 sm:pt-2">
        <div>
          <h3
            style={SERIF_FONT}
            className="text-2xl sm:text-4xl font-bold tracking-tight text-white"
          >
            {content?.title || "Contact Us"}
          </h3>
          <p className="text-xs sm:text-sm text-[#F5DDD5] mt-3 leading-relaxed max-w-sm">
            {content?.description ||
              "Questions, table requests or special plans? Send us an inquiry. We'd love to hear from you."}
          </p>
        </div>

        <div className="space-y-4 pt-2">
          {primaryPhoneOrWa && (
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0 text-white">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#EAD2CA]">Call or WhatsApp</p>
                <a
                  href={`tel:${String(primaryPhoneOrWa).replace(/[^0-9+]/g, "")}`}
                  className="text-sm font-semibold text-white hover:underline block mt-0.5"
                >
                  {primaryPhoneOrWa}
                </a>
                {contactInfo.alternatePhone && contactInfo.alternatePhone !== primaryPhoneOrWa && (
                  <a
                    href={`tel:${contactInfo.alternatePhone.replace(/[^0-9+]/g, "")}`}
                    className="text-xs text-[#EAD2CA] hover:underline block"
                  >
                    {contactInfo.alternatePhone}
                  </a>
                )}
              </div>
            </div>
          )}

          {primaryEmail && (
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0 text-white">
                <Mail className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#EAD2CA]">Email</p>
                <a
                  href={`mailto:${primaryEmail}`}
                  className="text-sm font-semibold text-white hover:underline break-all block mt-0.5"
                >
                  {primaryEmail}
                </a>
              </div>
            </div>
          )}

          {contactInfo.address && (
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0 text-white">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#EAD2CA]">Visit Us</p>
                <p className="text-sm font-medium text-white leading-snug mt-0.5">
                  {contactInfo.address}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Elevated Cream Card Form */}
      <div className="lg:col-span-7 bg-[#FFF9F2] text-[#2B1B17] rounded-2xl border border-[#E8D6C3] shadow-2xl overflow-hidden">
        {isSubmitted ? (
          <div className="p-8 sm:p-12 text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div className="space-y-2">
              <h4 className="text-xl sm:text-2xl font-bold text-[#2B1B17]">Thank You!</h4>
              <p className="text-sm text-[#6E554B] max-w-md mx-auto">
                Your inquiry has been delivered directly to {restaurantName || "our team"}. We will
                contact you at <span className="font-semibold text-[#2B1B17]">{formData.mobile}</span>{" "}
                shortly.
              </p>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="px-5 py-2.5 rounded-xl border border-[#E8D6C3] bg-white text-xs sm:text-sm font-semibold text-[#2B1B17] hover:bg-[#FDF5EA] transition-colors cursor-pointer"
            >
              Send Another Inquiry
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {/* Card Header */}
            <div className="px-4 sm:px-8 py-3.5 sm:py-4 border-b border-[#EFE2D2] flex items-center gap-2.5 bg-[#FFFDF9]">
              <MessageSquare className="w-4 h-4 text-[#8B1D1D]" />
              <h4 className="text-sm sm:text-base font-bold text-[#2B1B17]">Send a Message</h4>
            </div>

            <div className="p-4 sm:p-8 space-y-3.5 sm:space-y-4">
              {serverError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-xs">
                  {serverError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {fields.name?.enabled && (
                  <div>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#9A8074] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        aria-label="Your Name"
                        placeholder={`e.g. Rahul Sharma${fields.name.required ? " *" : ""}`}
                        className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border bg-white text-sm text-[#2B1B17] outline-none focus:ring-2 focus:ring-[#8B1D1D]/20 transition-all ${
                          errors.name ? "border-red-500" : "border-[#E3D0BC] focus:border-[#8B1D1D]"
                        }`}
                      />
                    </div>
                    {errors.name && <p className="text-red-600 text-[11px] mt-1">{errors.name}</p>}
                  </div>
                )}

                {fields.mobile?.enabled && (
                  <div>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-[#9A8074] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="tel"
                        name="mobile"
                        value={formData.mobile}
                        onChange={handleChange}
                        aria-label="Mobile Number"
                        placeholder={`10-digit mobile number${fields.mobile.required ? " *" : ""}`}
                        maxLength={10}
                        className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border bg-white text-sm text-[#2B1B17] outline-none focus:ring-2 focus:ring-[#8B1D1D]/20 transition-all ${
                          errors.mobile ? "border-red-500" : "border-[#E3D0BC] focus:border-[#8B1D1D]"
                        }`}
                      />
                    </div>
                    {errors.mobile && (
                      <p className="text-red-600 text-[11px] mt-1">{errors.mobile}</p>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {fields.email?.enabled && (
                  <div>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#9A8074] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        aria-label="Email Address"
                        placeholder={`e.g. rahul@example.com${fields.email.required ? " *" : ""}`}
                        className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border bg-white text-sm text-[#2B1B17] outline-none focus:ring-2 focus:ring-[#8B1D1D]/20 transition-all ${
                          errors.email ? "border-red-500" : "border-[#E3D0BC] focus:border-[#8B1D1D]"
                        }`}
                      />
                    </div>
                    {errors.email && (
                      <p className="text-red-600 text-[11px] mt-1">{errors.email}</p>
                    )}
                  </div>
                )}

                {fields.purpose?.enabled && (
                  <div>
                    <div className="relative">
                      <ListFilter className="w-4 h-4 text-[#9A8074] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <select
                        name="purpose"
                        value={formData.purpose}
                        onChange={handleChange}
                        aria-label="Purpose of Inquiry"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#E3D0BC] focus:border-[#8B1D1D] bg-white text-sm text-[#2B1B17] outline-none focus:ring-2 focus:ring-[#8B1D1D]/20 transition-all cursor-pointer"
                      >
                        {purposeOptions.map((opt, i) => (
                          <option key={i} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {fields.message?.enabled && (
                <div>
                  <div className="relative">
                    <PencilLine className="w-4 h-4 text-[#9A8074] absolute left-3.5 top-3.5 pointer-events-none" />
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      rows={4}
                      aria-label="Message"
                      placeholder={`How can we help?${fields.message.required ? " *" : ""}`}
                      className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border bg-white text-sm text-[#2B1B17] outline-none focus:ring-2 focus:ring-[#8B1D1D]/20 transition-all resize-none ${
                        errors.message ? "border-red-500" : "border-[#E3D0BC] focus:border-[#8B1D1D]"
                      }`}
                    />
                  </div>
                  {errors.message && (
                    <p className="text-red-600 text-[11px] mt-1">{errors.message}</p>
                  )}
                </div>
              )}

              <div className="pt-1">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-6 py-3 sm:py-2.5 rounded-xl bg-[#9E1F1F] hover:bg-[#821818] text-white font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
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
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
