"use client";

import React from "react";
import { usePathname } from "next/navigation";

export default function StudioV2Banner() {
  const pathname = usePathname();

  // Otomatis sembunyi jika pengunjung sudah berada di halaman Studio v2
  if (pathname && pathname.startsWith("/v2")) {
    return null;
  }

  return (
    <div className="bg-slate-950 text-white border-b border-indigo-500/30">
      <div className="max-w-6xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <p className="text-slate-200">
          <span className="inline-block px-2 py-0.5 mr-2 rounded-full bg-indigo-600 text-white font-bold text-[10px]">
            BARU v2
          </span>
          Coba <strong>Listening Studio ETS (Part A/B/C)</strong>,{" "}
          <strong>Written Expression A–D</strong>, <strong>Sprint 5 Hari</strong>{" "}
          &amp; <strong>Skor 310–677</strong>.
        </p>
        <a
          href="/v2"
          className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition shrink-0"
        >
          Buka Studio v2 →
        </a>
      </div>
    </div>
  );
}
