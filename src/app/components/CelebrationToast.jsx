"use client";

import React from "react";
import { Award, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const DOTS = [
  { left: "12%", color: "bg-amber-400", delay: "0ms" },
  { left: "24%", color: "bg-emerald-400", delay: "90ms" },
  { left: "36%", color: "bg-sky-400", delay: "40ms" },
  { left: "50%", color: "bg-rose-400", delay: "120ms" },
  { left: "64%", color: "bg-amber-300", delay: "60ms" },
  { left: "78%", color: "bg-teal-400", delay: "140ms" },
  { left: "88%", color: "bg-indigo-300", delay: "30ms" },
];

export default function CelebrationToast({ celebration, onClose }) {
  return (
    <AnimatePresence>
      {celebration && (
        <motion.div
          key="celebration-toast"
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: -28, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.94 }}
          transition={{ type: "spring", stiffness: 420, damping: 26 }}
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 w-[92vw] max-w-md pointer-events-auto print:hidden"
        >
          <div className="relative overflow-hidden rounded-full bg-[#1B365D] text-white border border-amber-400/50 shadow-xl px-4 py-3 flex items-center justify-between gap-3">
            {DOTS.map((dot, idx) => (
              <span
                key={idx}
                aria-hidden="true"
                style={{ left: dot.left, animationDelay: dot.delay }}
                className={`confetti-dot pointer-events-none absolute top-0 w-2 h-2 rounded-full ${dot.color}`}
              />
            ))}

            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-xs sm:text-sm font-extrabold truncate">
                  {celebration.title}
                </p>
                {celebration.subtitle && (
                  <p className="text-[11px] text-slate-200 truncate">
                    {celebration.subtitle}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup notifikasi"
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white shrink-0 transition active:scale-95"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
