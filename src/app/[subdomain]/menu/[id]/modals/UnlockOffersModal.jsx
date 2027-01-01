"use client";

import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { X, ChevronRight, ShieldCheck } from "lucide-react";
import { useMenuOrder } from "@/store/menuOrderStore";

const COPY = {
  order: {
    tag: "Verify your number",
    title: "Verify once to place your order",
    text: "We send a code on WhatsApp. After that, everyone at your table can order on the same bill.",
  },
  review: {
    tag: "Verify your number",
    title: "Verify to submit your review",
    text: "We send a code on WhatsApp to confirm the review is from you.",
  },
  move: {
    tag: "Verify your number",
    title: "Verify to move your table",
    text: "Only the guest whose number the bill is on can move it.",
  },
  offers: {
    tag: "Unlock Table Offers",
    title: "Get offers made for you",
    text: "Verify your mobile number to apply offers to your table's bill.",
  },
};

const UnlockOffersModal = ({ onClose }) => {
  const { mobile, setMobileNumber, sendOtp, verifyOtp, skipLogin, offersModalContext } =
    useMenuOrder();

  const [step, setStep] = useState(
    mobile.otpSent && mobile.number ? "otp" : "phone"
  );
  const [name, setName] = useState(mobile.name || "");
  const [otpValue, setOtpValue] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Prevent background page scrolling while modal is open
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleContinue = async () => {
    setSubmitting(true);
    try {
      const result = await sendOtp();
      setSubmitting(false);

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      if (result.devCode) {
        // Development / Testing Mode: Show toast with OTP and auto-fill
        toast.success(`Your OTP is: ${result.devCode}`, {
          description: "Development mode - code auto-filled for testing",
          duration: 9000,
        });
        setOtpValue(result.devCode); // Auto-fill in dev mode
      } else {
        // Production Mode: Standard message, user checks their WhatsApp
        toast.success(result.message || "OTP sent on WhatsApp");
      }
      setResendCooldown(30);
      setStep("otp");
    } catch {
      setSubmitting(false);
      toast.error("Failed to send OTP. Please try again.");
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || submitting) return;
    await handleContinue();
  };

  const handleVerify = async () => {
    setSubmitting(true);
    try {
      const result = await verifyOtp(otpValue, { name: name.trim() });
      setSubmitting(false);

      if (!result.ok) {
        toast.error(result.error || "Verification failed");
        return;
      }
      const customer = result.data?.customer;
      toast.success(
        customer?.isRepeatCustomer
          ? `Welcome back! You've visited ${customer.totalVisits} times.`
          : "Your mobile number is verified."
      );
      onClose?.();
      result.next?.(); // carry on with the order or review
    } catch {
      setSubmitting(false);
      toast.error("Something went wrong during verification.");
    }
  };

  const handleSkip = () => {
    skipLogin();
    onClose?.();
  };

  const copy = COPY[offersModalContext] || COPY.offers;

  return (
    // Fixed viewport overlay: pins bottom sheet to screen bottom on mobile and prevents scrolling upside
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 backdrop-blur-sm"
      onClick={handleSkip}
    >
      <div
        className="relative w-full max-w-md rounded-t-[32px] bg-surface p-6 pb-8 shadow-2xl animate-in slide-in-from-bottom-8 duration-300 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Drag Handle Indicator */}
        <div className="w-12 h-1.5 bg-border rounded-full mx-auto mb-3 sm:hidden" />

        {/* Close Button */}
        <button
          onClick={handleSkip}
          aria-label="Close"
          className="absolute top-4 right-4 p-2 text-text-muted hover:text-text-primary hover:bg-surface-soft rounded-full transition-colors"
        >
          <X size={20} strokeWidth={1.5} />
        </button>

        {step === "phone" ? (
          <>
            {/* Content Section */}
            <div className="mb-8 pr-8">
              <h3 className="text-[11px] font-bold text-primary uppercase tracking-widest mb-3">
                {copy.tag}
              </h3>
              <h2 className="text-2xl leading-tight font-medium text-text-primary mb-4">
                {copy.title}
              </h2>
              <p className="text-text-muted text-sm leading-relaxed">
                {copy.text}
              </p>
            </div>

            {/* Input Field Section */}
            <div className="mb-6 space-y-3">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name (optional)"
                aria-label="Your name"
                autoComplete="given-name"
                maxLength={100}
                className="w-full border border-primary/40 rounded-xl px-4 py-4 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-primary transition-all"
              />
              <div className="flex items-center border border-primary/40 rounded-xl overflow-hidden focus-within:ring-1 focus-within:ring-primary transition-all">
                <div className="bg-surface pl-4 pr-3 py-4 text-text-secondary font-medium text-sm">
                  +91
                </div>
                <div className="w-px h-6 bg-border" />
                <input
                  type="tel"
                  value={mobile.number}
                  onChange={(e) =>
                    setMobileNumber(
                      e.target.value.replace(/\D/g, "").slice(0, 10)
                    )
                  }
                  placeholder="Enter mobile number"
                  className="flex-1 px-3 py-4 text-sm text-text-primary placeholder:text-text-muted focus:outline-none w-full"
                />
              </div>
            </div>

            {/* Actions Section */}
            <div className="space-y-4">
              <button
                onClick={handleContinue}
                disabled={submitting}
                className="w-full bg-primary hover:bg-primary-hover disabled:opacity-70 text-text-on-primary font-bold rounded-xl py-4 px-6 flex items-center justify-center transition-colors"
              >
                <span className="text-[15px]">Continue with WhatsApp</span>
                <ChevronRight size={18} className="ml-1" strokeWidth={3} />
              </button>

              <button
                onClick={handleSkip}
                className="w-full py-2 text-center text-sm font-semibold text-text-muted hover:text-text-primary transition-colors"
              >
                Skip for now
              </button>
            </div>
          </>
        ) : (
          <>
            {/* OTP Step */}
            <div className="mb-8 pr-8">
              <h3 className="text-[11px] font-bold text-primary uppercase tracking-widest mb-3">
                Verify your number
              </h3>
              <h2 className="text-2xl leading-tight font-medium text-text-primary mb-4">
                Enter the code we sent
              </h2>
              <p className="text-text-muted text-sm leading-relaxed">
                We sent a verification code on WhatsApp to{" "}
                <span className="font-semibold text-text-primary">
                  +91 {mobile.number}
                </span>
                .
              </p>
            </div>

            <div className="mb-6">
              <div className="flex items-center border border-primary/40 rounded-xl overflow-hidden focus-within:ring-1 focus-within:ring-primary transition-all">
                <div className="bg-surface pl-4 pr-3 py-4 text-text-secondary flex items-center">
                  <ShieldCheck size={18} />
                </div>
                <div className="w-px h-6 bg-border" />
                <input
                  type="tel"
                  value={otpValue}
                  onChange={(e) =>
                    setOtpValue(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="Enter 6-digit code"
                  autoFocus
                  className="flex-1 px-3 py-4 text-sm tracking-[0.25em] text-text-primary placeholder:tracking-normal placeholder:text-text-muted focus:outline-none w-full"
                />
              </div>

              {/* Dev Mode quick hint & click-to-fill if devCode is provided */}
              {mobile.devCode && (
                <div 
                  onClick={() => setOtpValue(mobile.devCode)}
                  className="mt-2 py-1.5 px-3 bg-primary/10 border border-primary/20 rounded-lg flex items-center justify-between cursor-pointer hover:bg-primary/15 transition-colors"
                >
                  <span className="text-xs text-text-secondary">
                    Dev Testing OTP: <strong className="text-primary font-mono text-sm tracking-wider">{mobile.devCode}</strong>
                  </span>
                  <span className="text-[11px] text-primary font-medium">Click to fill</span>
                </div>
              )}

              <div className="flex items-center justify-between mt-2.5">
                <p className="text-[11px] text-text-muted">
                  {mobile.devCode
                    ? `Dev Test Mode: ${mobile.devCode}`
                    : "Check your WhatsApp for the code"}
                </p>

                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resendCooldown > 0 || submitting}
                  className={`text-[11px] font-semibold transition-colors ${
                    resendCooldown > 0
                      ? "text-text-muted cursor-not-allowed"
                      : "text-primary hover:underline cursor-pointer"
                  }`}
                >
                  {resendCooldown > 0
                    ? `Resend in ${resendCooldown}s`
                    : "Resend on WhatsApp"}
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <button
                onClick={handleVerify}
                disabled={submitting}
                className="w-full bg-primary hover:bg-primary-hover disabled:opacity-70 text-text-on-primary font-bold rounded-xl py-4 px-6 flex items-center justify-center transition-colors"
              >
                <span className="text-[15px]">Verify &amp; continue</span>
                <ChevronRight size={18} className="ml-1" strokeWidth={3} />
              </button>

              <div className="flex items-center justify-between">
                <button
                  onClick={() => {
                    setMobileNumber("");
                    setStep("phone");
                  }}
                  className="text-sm font-semibold text-text-muted hover:text-text-primary transition-colors"
                >
                  Change number
                </button>
                <button
                  onClick={handleSkip}
                  className="text-sm font-semibold text-text-muted hover:text-text-primary transition-colors"
                >
                  Skip for now
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default UnlockOffersModal;