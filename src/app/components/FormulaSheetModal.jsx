"use client";

import React, { useState, useMemo } from "react";
import { X, Search, BookOpen } from "lucide-react";

const CHEAT_ITEMS = [
  // Structure (9)
  { section: "Structure", title: "Subject-Verb & Preposisi", formula: "Coret (in/on/at/of/with/by + Noun) -> cocokkan True Subject & Main Verb." },
  { section: "Structure", title: "The number vs A number", formula: "The number of + Plural = Singular Verb (has/is); A number of = Plural Verb (have/are)." },
  { section: "Structure", title: "Rumus 2 Klausa", formula: "Jumlah Connector = Jumlah Verb - 1. (then, later, however BUKAN connector!)." },
  { section: "Structure", title: "Reduced Clause Trap", formula: "Subject + ___ + V-ing/V3 -> baca sampai titik! Ada Verb lain = pilih Adverb; tidak ada = pilih to be." },
  { section: "Structure", title: "Parallel Structure", formula: "Kiri = Kanan di sekitar and, but, or, both..and, not only..but also (Noun=Noun, V-ing=V-ing)." },
  { section: "Structure", title: "Passive & Modal", formula: "Modal + V1 polos (must finish); Modal + be + V3 (must be finished); Have/Has + V3." },
  { section: "Structure", title: "Word Form (-ly / Noun / Adj)", formula: "Adjective sebelum Noun (important discovery); Adverb -ly menerangkan Verb/Adj (works carefully)." },
  { section: "Structure", title: "Negative Inversion", formula: "Seldom / Rarely / Never di awal kalimat -> Auxiliary + Subject + Verb (Seldom have geologists...)." },
  { section: "Structure", title: "Despite vs Although / Because", formula: "Despite / Because of + Noun Phrase; Although / Because + Clause (Subject + Verb)." },
  // Listening (5)
  { section: "Listening", title: "Part A: Fokus Pembicara Ke-2", formula: "80%+ jawaban ada di kalimat pembicara kedua; cari sinonim/parafrase, hindari bunyi mirip!" },
  { section: "Listening", title: "Double Negative & Superlatif", formula: "'couldn't be better' / 'not impossible' = makna sangat positif / mungkin." },
  { section: "Listening", title: "Wish & Pengandaian", formula: "Wish + Past ('I wish I could') = kenyataan berlawanan (tidak bisa / tidak terjadi)." },
  { section: "Listening", title: "Idiom Persetujuan", formula: "'You can say that again' / 'I'll say' / 'Tell me about it' = 100% setuju." },
  { section: "Listening", title: "Part B & C: Curi Start Opsi", formula: "Pindai 4 opsi sebelum audio mulai agar langsung tahu topik & detail angka/alasan." },
  // Reading (4)
  { section: "Reading", title: "Main Idea / Topic", formula: "Gabungkan kalimat pertama tiap paragraf; hindari opsi Too Narrow atau Too Broad." },
  { section: "Reading", title: "Pronoun Referent (it/they/which)", formula: "Cek kata benda sebelum kata ganti yang jumlahnya cocok (tunggal vs jamak), lalu uji makna." },
  { section: "Reading", title: "NOT / EXCEPT Questions", formula: "Cari 3 pernyataan yang BENAR di teks lalu eliminasi; sisanya yang salah/tidak disebut = jawaban." },
  { section: "Reading", title: "Inference & Purpose", formula: "Jawaban implied tidak tertulis literal, tapi pasti didukung logika langsung kalimat di teks." },
];

const SECTION_BADGE = {
  Structure: "bg-[#EEF2F6] text-[#1B365D] border-[#D4DCE6]",
  Listening: "bg-teal-50 text-teal-800 border-teal-200",
  Reading: "bg-amber-50 text-amber-900 border-amber-200",
};

export default function FormulaSheetModal({ isOpen, onClose }) {
  const [query, setQuery] = useState("");
  const [secFilter, setSecFilter] = useState("Semua");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CHEAT_ITEMS.filter((item) => {
      if (secFilter !== "Semua" && item.section !== secFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.formula.toLowerCase().includes(q)
      );
    });
  }, [query, secFilter]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Rumus Cepat TOEFL 550+"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-2xl max-h-[88vh] rounded-3xl border border-[#E5E2DA] shadow-2xl flex flex-col overflow-hidden animate-view-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#1B365D] px-4 sm:px-5 py-3.5 text-white flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-amber-300" />
            <h2 className="text-sm sm:text-base font-extrabold">
              Cheat Sheet: 18 Rumus Cepat TOEFL 550+
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Rumus Cepat"
            className="p-2 min-h-[36px] min-w-[36px] rounded-xl bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 sm:p-4 border-b border-[#E5E2DA] bg-[#FAF9F6] space-y-2.5 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari rumus (mis. inversion, passive, wish, main idea)..."
              className="w-full pl-9 pr-3 py-2 min-h-[40px] rounded-xl bg-white border border-[#E5E2DA] text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#1B365D]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {["Semua", "Structure", "Listening", "Reading"].map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => setSecFilter(sec)}
                className={`px-3 py-1.5 min-h-[36px] rounded-xl text-xs font-bold transition ${
                  secFilter === sec
                    ? "bg-[#1B365D] text-white"
                    : "bg-white border border-[#E5E2DA] text-slate-700 hover:bg-[#F2F0EA]"
                }`}
              >
                {sec}
              </button>
            ))}
          </div>
        </div>

        <div className="p-3 sm:p-4 overflow-y-auto space-y-2.5">
          {filtered.length === 0 ? (
            <p className="text-center text-xs sm:text-sm text-slate-500 py-8">
              Tidak ada rumus yang cocok dengan pencarianmu.
            </p>
          ) : (
            filtered.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] p-3 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-xs sm:text-sm text-slate-900">
                    {item.title}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md border text-[10px] font-bold shrink-0 ${
                      SECTION_BADGE[item.section] || ""
                    }`}
                  >
                    {item.section}
                  </span>
                </div>
                <p className="text-xs text-slate-700 font-mono leading-relaxed">
                  {item.formula}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
