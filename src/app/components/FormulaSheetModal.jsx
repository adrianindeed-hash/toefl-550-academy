"use client";

import React, { useState, useMemo } from "react";
import { X, Search, BookOpen } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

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

const CONFUSABLE_PAIRS = [
  { title: "The number of vs A number of", a: "The number of + Plural = Singular Verb (is/has)", b: "A number of + Plural = Plural Verb (are/have)", ex: "The number of applicants has risen; a number of students are waiting." },
  { title: "Despite vs Although", a: "Despite / In spite of + Noun Phrase", b: "Although / Even though + Clause (S + V)", ex: "Despite the heavy rain vs. Although it rained heavily." },
  { title: "Because vs Because of", a: "Because + Clause (Subject + Verb)", b: "Because of / Due to + Noun Phrase", ex: "Delayed because of fog vs. Delayed because fog covered the runway." },
  { title: "Few vs Little", a: "Few / Many + Countable Plural (books, maps)", b: "Little / Much + Uncountable (information, water)", ex: "Few artifacts were found; little information existed." },
  { title: "Another vs Other", a: "Another + Singular Noun (another planet)", b: "Other + Plural / Uncountable (other planets)", ex: "Other giant planets orbit the sun, not another planets." },
  { title: "Rise vs Raise", a: "Rise (rose, risen) = tanpa objek (naik sendiri)", b: "Raise (raised, raised) = butuh objek (menaikkan)", ex: "Temperatures rise in July; the bank raised rates." },
  { title: "Lie vs Lay", a: "Lie (lay, lain) = tanpa objek (berbaring/terletak)", b: "Lay (laid, laid) = butuh objek (meletakkan)", ex: "The island lies south; workers laid the cables." },
  { title: "Economic vs Economical", a: "Economic = berkaitan dengan ekonomi", b: "Economical = hemat biaya / irit energi", ex: "Economic hardship vs. an economical car." },
  { title: "Between vs Among", a: "Between = 2 pihak / entitas", b: "Among = 3 atau lebih entitas", ex: "Between two cities vs. among hundreds of species." },
  { title: "Interested vs Interesting", a: "-ed (interested) = perasaan subjek manusia", b: "-ing (interesting) = sifat hal yang memicu minat", ex: "Historians became interested in an interesting discovery." },
  { title: "Used to V1 vs Be used to V-ing", a: "Used to + V1 = kebiasaan masa lalu", b: "Be/Get used to + V-ing = terbiasa sekarang", ex: "She used to live here; she is used to working late." },
  { title: "Make/Let + O + V1 vs Causative Get", a: "Make / Let / Have + O + V1 polos (tanpa 'to')", b: "Get + O + to + V1 (memakai 'to')", ex: "Altitude makes water boil; she got him to sign." },
];

const SECTION_BADGE = {
  Structure: "bg-[#EEF2F6] text-[#1B365D] border-[#D4DCE6]",
  Listening: "bg-teal-50 text-teal-800 border-teal-200",
  Reading: "bg-amber-50 text-amber-900 border-amber-200",
};

export default function FormulaSheetModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState("formulas"); // "formulas" | "pairs"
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

  const filteredPairs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CONFUSABLE_PAIRS;
    return CONFUSABLE_PAIRS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.a.toLowerCase().includes(q) ||
        p.b.toLowerCase().includes(q) ||
        p.ex.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="formula-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Rumus Cepat TOEFL 550+"
          onClick={onClose}
        >
          <motion.div
            key="formula-modal-card"
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className="bg-white w-full max-w-2xl max-h-[88vh] rounded-3xl border border-[#E5E2DA] shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#1B365D] px-4 sm:px-5 py-3.5 text-white flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-amber-300" />
                <h2 className="font-display text-sm sm:text-base font-extrabold">
                  Cheat Sheet: 18 Rumus Cepat TOEFL 550+
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup Rumus Cepat"
                className="p-2 min-h-[36px] min-w-[36px] rounded-full bg-white/10 hover:bg-white/20 text-white transition active:scale-95"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 sm:p-4 border-b border-[#E5E2DA] bg-[#FAF9F6] space-y-2.5 shrink-0">
              <div className="grid grid-cols-2 gap-1.5 bg-[#EFECE5] p-1 rounded-full border border-[#E5E2DA]">
                <button
                  type="button"
                  onClick={() => setActiveTab("formulas")}
                  className={`relative py-2 min-h-[38px] rounded-full text-xs font-bold transition-colors ${
                    activeTab === "formulas"
                      ? "text-white"
                      : "text-slate-700 hover:text-slate-900"
                  }`}
                >
                  {activeTab === "formulas" && (
                    <motion.span
                      layoutId="formula-sheet-tab"
                      transition={{ type: "spring", stiffness: 440, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-[#1B365D] shadow-sm"
                    />
                  )}
                  <span className="relative z-10">18 Rumus Cepat</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("pairs")}
                  className={`relative py-2 min-h-[38px] rounded-full text-xs font-bold transition-colors ${
                    activeTab === "pairs"
                      ? "text-white"
                      : "text-slate-700 hover:text-slate-900"
                  }`}
                >
                  {activeTab === "pairs" && (
                    <motion.span
                      layoutId="formula-sheet-tab"
                      transition={{ type: "spring", stiffness: 440, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-[#1B365D] shadow-sm"
                    />
                  )}
                  <span className="relative z-10">12 Pasangan Ketukar</span>
                </button>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    activeTab === "formulas"
                      ? "Cari rumus (mis. inversion, passive, wish)..."
                      : "Cari pasangan kata (mis. despite, rise, few)..."
                  }
                  className="w-full pl-10 pr-4 py-2 min-h-[40px] rounded-full bg-white border border-[#E5E2DA] text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#1B365D]"
                />
              </div>

              {activeTab === "formulas" && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {["Semua", "Structure", "Listening", "Reading"].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setSecFilter(sec)}
                      className={`px-3.5 py-1.5 min-h-[36px] rounded-full text-xs font-bold transition active:scale-95 ${
                        secFilter === sec
                          ? "bg-[#1B365D] text-white shadow-xs"
                          : "bg-white border border-[#E5E2DA] text-slate-700 hover:bg-[#F2F0EA]"
                      }`}
                    >
                      {sec}
                    </button>
                  ))}
                </div>
              )}
            </div>

        <div className="p-3 sm:p-4 overflow-y-auto space-y-2.5">
          {activeTab === "formulas" ? (
            filtered.length === 0 ? (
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
            )
          ) : filteredPairs.length === 0 ? (
            <p className="text-center text-xs sm:text-sm text-slate-500 py-8">
              Tidak ada pasangan kata yang cocok dengan pencarianmu.
            </p>
          ) : (
            filteredPairs.map((pair, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] p-3 space-y-2"
              >
                <div className="font-bold text-xs sm:text-sm text-[#1B365D]">
                  {pair.title}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="rounded-lg bg-white border border-[#E5E2DA] px-2.5 py-2 text-xs text-slate-800">
                    {pair.a}
                  </div>
                  <div className="rounded-lg bg-white border border-[#E5E2DA] px-2.5 py-2 text-xs text-slate-800">
                    {pair.b}
                  </div>
                </div>
                <p className="text-[11px] font-serif italic text-slate-600">
                  Contoh: {pair.ex}
                </p>
              </div>
            ))
          )}
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
