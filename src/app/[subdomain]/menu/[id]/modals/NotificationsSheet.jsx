"use client";

import React from "react";
import { ArrowLeft, Bell } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useMenuOrder } from "@/store/menuOrderStore";

export default function NotificationsSheet() {
  const {
    notificationsOpen,
    closeNotifications,
    notifications,
    markAllNotificationsRead,
  } = useMenuOrder();

  return (
    <AnimatePresence>
      {notificationsOpen && (
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 18 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 max-w-md mx-auto z-50 flex flex-col bg-background text-text-primary"
        >
          <header className="flex items-center justify-between gap-2 border-b border-border bg-white px-3.5 py-3 shrink-0">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={closeNotifications}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-soft text-text-secondary hover:text-text-primary active:scale-95 transition"
                aria-label="Back"
              >
                <ArrowLeft size={17} strokeWidth={2.2} />
              </button>
              <div>
                <h2 className="font-display text-base font-bold text-text-primary leading-tight">
                  Notifications
                </h2>
                <p className="text-[10px] text-text-muted">Order &amp; table updates</p>
              </div>
            </div>
            {(notifications || []).some((n) => !n.read) && (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="text-[11px] font-bold text-primary hover:underline cursor-pointer"
              >
                Mark all read
              </button>
            )}
          </header>

          <div className="flex-1 overflow-y-auto scrollbar-none p-3.5 space-y-2.5">
            {(!notifications || notifications.length === 0) ? (
              <div className="rounded-2xl border border-border bg-white p-8 text-center mt-4">
                <div className="w-12 h-12 mx-auto rounded-full bg-primary-light text-primary flex items-center justify-center mb-3">
                  <Bell size={20} />
                </div>
                <h3 className="font-display text-sm font-bold text-text-primary">
                  All caught up
                </h3>
                <p className="text-xs text-text-muted mt-1 leading-relaxed">
                  Live updates about your orders, kitchen preparation, and waiter requests will appear here.
                </p>
              </div>
            ) : (
              notifications.map((n) => (
                <article
                  key={n.id}
                  className={`rounded-2xl border p-3.5 shadow-2xs transition ${
                    n.read
                      ? "border-border bg-white"
                      : "border-orange-200 bg-orange-50/70"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs font-bold text-text-primary">
                      {n.title}
                    </h4>
                    <span className="text-[10px] text-text-muted shrink-0">
                      {n.time || "Just now"}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-text-secondary leading-relaxed">
                    {n.body}
                  </p>
                </article>
              ))
            )}
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
