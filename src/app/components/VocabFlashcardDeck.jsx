"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { motion } from "motion/react";
import {
  BookMarked,
  Volume2,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Sparkles,
  Layers,
  HelpCircle,
  AlertTriangle,
} from "lucide-react";
import { ACADEMIC_VOCAB_DECK } from "../data/vocabBank";

const CATEGORIES = [
  "Semua",
  "Reading Academic",
  "Listening Idioms",
  "Structure Pairs",
  "Belum Hafal",
];

function buildQuizOptions(card) {
  const raw = [
    { text: card.meaningId, isCorrect: true },
    ...(card.distractors || []).map((text) => ({ text, isCorrect: false })),
  ];
  // Deterministic shuffle per card id (pure, avoids render impurities)
  const seed = Array.from(card.id).reduce(
    (acc, ch, i) => acc + ch.charCodeAt(0) * (i + 7),
    0
  );
  return raw
    .map((opt, idx) => ({
      ...opt,
      sortKey: (seed * (idx + 3) + opt.text.length * 13) % 97,
    }))
    .sort((a, b) => a.sortKey - b.sortKey);
}

function mapCategoryToSection(category) {
  if (category === "Listening Idioms") return "Listening";
  if (category === "Structure Pairs") return "Structure";
  return "Reading";
}

export default function VocabFlashcardDeck({
  vocabMastery = {},
  onUpdateMastery,
  onRecordAttempt,
  onAskLecturer,
}) {
  const [mode, setMode] = useState("flashcard"); // "flashcard" | "quiz"
  const [category, setCategory] = useState("Semua");
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState({});

  const filteredDeck = useMemo(() => {
    if (category === "Semua") return ACADEMIC_VOCAB_DECK;
    if (category === "Belum Hafal") {
      return ACADEMIC_VOCAB_DECK.filter(
        (card) => vocabMastery[card.id] !== "hafal"
      );
    }
    return ACADEMIC_VOCAB_DECK.filter((card) => card.category === category);
  }, [category, vocabMastery]);

  const safeIndex =
    filteredDeck.length > 0 ? Math.min(cardIndex, filteredDeck.length - 1) : 0;
  const activeCard = filteredDeck[safeIndex] || null;

  const masteryCounts = useMemo(() => {
    let hafal = 0;
    let ragu = 0;
    for (const c of ACADEMIC_VOCAB_DECK) {
      if (vocabMastery[c.id] === "hafal") hafal += 1;
      else if (vocabMastery[c.id] === "ragu") ragu += 1;
    }
    return {
      hafal,
      ragu,
      total: ACADEMIC_VOCAB_DECK.length,
      pct: Math.round((hafal / ACADEMIC_VOCAB_DECK.length) * 100),
    };
  }, [vocabMastery]);

  const quizOptions = useMemo(
    () => (activeCard ? buildQuizOptions(activeCard) : []),
    [activeCard]
  );

  const handleSpeak = useCallback((text) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "en-US";
      utter.rate = 0.94;
      window.speechSynthesis.speak(utter);
    } catch {
      // Abaikan jika browser memblokir speechSynthesis
    }
  }, []);

  const goPrev = useCallback(() => {
    setFlipped(false);
    setCardIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const goNext = useCallback(() => {
    setFlipped(false);
    setCardIndex((prev) =>
      Math.min(Math.max(0, filteredDeck.length - 1), prev + 1)
    );
  }, [filteredDeck.length]);

  useEffect(() => {
    if (mode !== "flashcard") return;
    const onKeyDown = (e) => {
      const tag = (e.target?.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === "ArrowLeft") {
        goPrev();
      } else if (e.key === "ArrowRight") {
        goNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mode, goPrev, goNext]);

  const handleRate = (status) => {
    if (!activeCard) return;
    if (onUpdateMastery) onUpdateMastery(activeCard.id, status);
    if (safeIndex + 1 < filteredDeck.length) {
      setFlipped(false);
      setCardIndex(safeIndex + 1);
    }
  };

  const handleQuizPick = (optIdx) => {
    if (!activeCard || quizAnswers[activeCard.id] !== undefined) return;
    const pickedOpt = quizOptions[optIdx];
    const isCorrect = Boolean(pickedOpt?.isCorrect);
    setQuizAnswers((prev) => ({ ...prev, [activeCard.id]: optIdx }));

    if (onUpdateMastery && isCorrect) {
      onUpdateMastery(activeCard.id, "hafal");
    } else if (onUpdateMastery && !isCorrect) {
      onUpdateMastery(activeCard.id, "belum");
    }

    if (onRecordAttempt) {
      onRecordAttempt({
        id: `quiz-${activeCard.id}`,
        section: mapCategoryToSection(activeCard.category),
        topic: `Vocab 550+: ${activeCard.category}`,
        prompt: `Arti/fungsi TOEFL untuk '${activeCard.term}': ${activeCard.exampleSentence}`,
        correctAnswer: `${activeCard.meaningId} (${activeCard.toeflSynonym})`,
        explanation: activeCard.trapWarning,
        isCorrect,
      });
    }
  };

  const activeStatus = activeCard ? vocabMastery[activeCard.id] : undefined;
  const pickedQuizIdx = activeCard ? quizAnswers[activeCard.id] : undefined;

  return (
    <div className="space-y-4">
      {/* Header & Mastery Strip */}
      <div className="bg-white rounded-2xl border border-[#E5E2DA] p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-[#1B365D] text-[11px] font-bold uppercase tracking-[0.12em]">
              <BookMarked className="w-4 h-4" />
              Academic Vocab, Idiom &amp; Confusable Pairs (550+)
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 mt-0.5">
              30 Kata &amp; Jebakan Wajib TOEFL ITP
            </h2>
          </div>

          {/* Mode Toggle */}
          <div className="inline-flex items-center gap-1 bg-[#EFECE5] border border-[#E5E2DA] p-1 rounded-full">
            <button
              type="button"
              onClick={() => setMode("flashcard")}
              className={`relative inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
                mode === "flashcard"
                  ? "text-[#1B365D]"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {mode === "flashcard" && (
                <motion.span
                  layoutId="vocab-mode-pill"
                  transition={{ type: "spring", stiffness: 440, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-white shadow-xs"
                />
              )}
              <Layers className="w-3.5 h-3.5 relative z-10" />
              <span className="relative z-10">Flashcard</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("quiz");
                setFlipped(false);
              }}
              className={`relative inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
                mode === "quiz"
                  ? "text-[#1B365D]"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {mode === "quiz" && (
                <motion.span
                  layoutId="vocab-mode-pill"
                  transition={{ type: "spring", stiffness: 440, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-white shadow-xs"
                />
              )}
              <HelpCircle className="w-3.5 h-3.5 relative z-10" />
              <span className="relative z-10">Kuis Cepat</span>
            </button>
          </div>
        </div>

        {/* Mastery Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-600">
              Progres Penguasaan Deck (tersimpan otomatis)
            </span>
            <span className="font-mono tabular-nums text-[#1B365D]">
              {masteryCounts.hafal} / {masteryCounts.total} Hafal ({masteryCounts.pct}%)
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-[#EFECE5] overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${masteryCounts.pct}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
              className="h-full bg-emerald-600 rounded-full"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setCardIndex(0);
                setFlipped(false);
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition active:scale-95 ${
                category === cat
                  ? "bg-[#1B365D] text-white shadow-xs"
                  : "bg-[#F2F0EA] text-slate-700 hover:bg-[#E8E4DA]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Empty state if all mastered in "Belum Hafal" filter */}
      {!activeCard ? (
        <div className="bg-white rounded-2xl border border-[#E5E2DA] p-8 text-center space-y-3">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900">
            Seluruh 30 Kartu Sudah Berstatus Hafal
          </h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Kamu bisa kembali ke filter &quot;Semua&quot; untuk review berkala
            atau masuk ke Mode Kuis Cepat untuk menguji daya ingat.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory("Semua");
              setCardIndex(0);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1B365D] text-white text-xs font-bold"
          >
            Tampilkan Semua Kartu
          </button>
        </div>
      ) : mode === "flashcard" ? (
        /* ==================== MODE FLASHCARD ==================== */
        <div className="bg-white rounded-2xl border border-[#E5E2DA] p-6 sm:p-8 shadow-xs space-y-5">
          {/* Card Meta */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold font-mono tabular-nums bg-[#1B365D]/10 text-[#1B365D]">
                Kartu {safeIndex + 1} / {filteredDeck.length}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F2F0EA] text-slate-700">
                {activeCard.category}
              </span>
              {activeStatus && (
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                    activeStatus === "hafal"
                      ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                      : activeStatus === "ragu"
                      ? "bg-amber-50 text-amber-800 border border-amber-200"
                      : "bg-rose-50 text-rose-800 border border-rose-200"
                  }`}
                >
                  {activeStatus === "hafal"
                    ? "Hafal"
                    : activeStatus === "ragu"
                    ? "Ragu"
                    : "Perlu Diulang"}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleSpeak(activeCard.term)}
              className="btn-pill-secondary !min-h-[36px] !px-3.5 !py-1.5 text-xs"
            >
              <Volume2 className="w-3.5 h-3.5 text-[#1B365D]" />
              Dengarkan Pelafalan
            </button>
          </div>

          {/* 3D Spring Flip Paper Card */}
          <div className="perspective-1200">
            <motion.div
              role="button"
              tabIndex={0}
              onClick={() => setFlipped((f) => !f)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  setFlipped((f) => !f);
                }
              }}
              animate={{ rotateY: flipped ? 180 : 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className="relative preserve-3d grid min-h-[290px] w-full cursor-pointer focus:outline-none"
            >
              {/* Front Face */}
              <div className="backface-hidden [grid-area:1/1] w-full text-left rounded-2xl border border-[#E5E2DA] bg-[#FAF9F5] hover:border-[#1B365D]/40 p-6 sm:p-8 flex flex-col justify-between space-y-5 shadow-xs">
                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    Sisi Depan · Klik kartu atau tekan Spasi untuk membalik
                  </p>
                  <h3 className="font-serif text-3xl sm:text-4xl font-bold text-[#162B4D] tracking-tight">
                    {activeCard.term}
                  </h3>
                  <p className="font-mono text-xs text-slate-500">
                    {activeCard.phonetic}
                  </p>
                </div>

                <div className="rounded-xl bg-white border border-[#E5E2DA] p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Konteks Kalimat TOEFL
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSpeak(activeCard.exampleSentence);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1 min-h-[30px] rounded-full bg-[#FAF9F5] border border-[#E5E2DA] text-[11px] font-bold text-[#1B365D] hover:bg-[#EEF2F6] transition active:scale-95"
                    >
                      <Volume2 className="w-3 h-3" />
                      <span>Dengar Contoh</span>
                    </button>
                  </div>
                  <p className="font-serif text-base sm:text-lg text-slate-800 leading-relaxed">
                    &ldquo;{activeCard.exampleSentence}&rdquo;
                  </p>
                </div>

                <div className="flex items-center justify-end text-xs font-semibold text-[#1B365D] gap-1.5">
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>Balik untuk lihat arti, sinonim &amp; jebakan ETS</span>
                </div>
              </div>

              {/* Back Face */}
              <div className="backface-hidden [transform:rotateY(180deg)] [grid-area:1/1] w-full text-left rounded-2xl border border-[#D4DCE6] bg-[#FAF9F5] p-6 sm:p-8 flex flex-col justify-between space-y-5 shadow-xs">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E5E2DA] pb-3">
                    <h3 className="font-serif text-2xl font-bold text-[#162B4D]">
                      {activeCard.term}
                    </h3>
                    <span className="font-mono text-xs text-slate-500">
                      {activeCard.phonetic}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-xl bg-white border border-[#E5E2DA] p-4 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Makna / Aturan Inti
                      </span>
                      <p className="text-sm sm:text-base font-bold text-slate-900">
                        {activeCard.meaningId}
                      </p>
                    </div>
                    <div className="rounded-xl bg-white border border-[#E5E2DA] p-4 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#1B365D]">
                        Sinonim / Padanan TOEFL
                      </span>
                      <p className="text-sm sm:text-base font-semibold text-[#1B365D]">
                        {activeCard.toeflSynonym}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-4 flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-900">
                        Jebakan Klasik ETS
                      </span>
                      <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
                        {activeCard.trapWarning}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                  <span>Klik kartu untuk kembali ke sisi depan</span>
                  <span className="font-mono">Spasi: balik · ←/→: pindah</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Self-Rating & Lecturer AI Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 mr-1">
                Tandai penguasaan:
              </span>
              <button
                type="button"
                onClick={() => handleRate("belum")}
                className="px-4 py-2 rounded-full border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-900 text-xs font-bold transition active:scale-95"
              >
                Belum Hafal
              </button>
              <button
                type="button"
                onClick={() => handleRate("ragu")}
                className="px-4 py-2 rounded-full border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold transition active:scale-95"
              >
                Ragu
              </button>
              <button
                type="button"
                onClick={() => handleRate("hafal")}
                className="px-4 py-2 rounded-full border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-bold transition active:scale-95"
              >
                Sudah Hafal
              </button>
            </div>

            {onAskLecturer && (
              <button
                type="button"
                onClick={() =>
                  onAskLecturer(
                    `Buatkan 1 contoh soal TOEFL ITP singkat (pilihan ganda A-D) yang menguji '${activeCard.term}' (${activeCard.category}) beserta trik cepat menjawabnya.`
                  )
                }
                className="btn-pill-secondary !min-h-[38px] !px-4 !py-1.5 text-xs"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#1B365D]" />
                <span>Minta Contoh Soal ke Lecturer AI</span>
              </button>
            )}
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between pt-3 border-t border-[#E5E2DA]">
            <button
              type="button"
              onClick={goPrev}
              disabled={safeIndex === 0}
              className="btn-pill-secondary !min-h-[40px] !px-4 !py-2 text-sm disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
              Sebelumnya
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={safeIndex >= filteredDeck.length - 1}
              className="btn-pill-primary !min-h-[40px] !px-5 !py-2 text-sm disabled:opacity-40"
            >
              Berikutnya
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        /* ==================== MODE KUIS CEPAT ==================== */
        <div className="bg-white rounded-2xl border border-[#E5E2DA] p-6 sm:p-8 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold font-mono tabular-nums bg-[#1B365D]/10 text-[#1B365D]">
                Kuis {safeIndex + 1} / {filteredDeck.length}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F2F0EA] text-slate-700">
                {activeCard.category}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleSpeak(activeCard.exampleSentence)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F8F7F4] border border-[#E5E2DA] text-xs font-semibold text-slate-700 hover:border-[#1B365D]"
            >
              <Volume2 className="w-3.5 h-3.5" />
              Bacakan Kalimat
            </button>
          </div>

          <div className="rounded-xl bg-[#FAF9F5] border border-[#E5E2DA] p-5 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Pilih makna / aturan TOEFL yang paling tepat untuk:
            </p>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#162B4D]">
              {activeCard.term}
            </h3>
            <p className="font-serif text-sm sm:text-base text-slate-700 leading-relaxed pt-1">
              &ldquo;{activeCard.exampleSentence}&rdquo;
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {quizOptions.map((opt, idx) => {
              const isPicked = pickedQuizIdx === idx;
              let btnStyle =
                "bg-white border-[#E5E2DA] hover:border-[#1B365D] text-slate-800";
              if (pickedQuizIdx !== undefined) {
                if (opt.isCorrect) {
                  btnStyle =
                    "bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold";
                } else if (isPicked) {
                  btnStyle = "bg-rose-50 border-rose-500 text-rose-950";
                } else {
                  btnStyle = "bg-[#F8F7F4] border-[#E5E2DA] text-slate-400";
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={pickedQuizIdx !== undefined}
                  onClick={() => handleQuizPick(idx)}
                  className={`text-left p-4 rounded-xl border-2 text-sm transition ${btnStyle}`}
                >
                  {opt.text}
                </button>
              );
            })}
          </div>

          {pickedQuizIdx !== undefined && (
            <div
              className={`rounded-xl p-4 border space-y-2 ${
                quizOptions[pickedQuizIdx]?.isCorrect
                  ? "bg-emerald-50 border-emerald-200"
                  : "bg-rose-50 border-rose-200"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-sm font-bold">
                  {quizOptions[pickedQuizIdx]?.isCorrect ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span className="text-emerald-900">
                        Tepat! Otomatis ditandai Hafal.
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-rose-600" />
                      <span className="text-rose-900">
                        Belum tepat — masuk ke Error Log &amp; daftar ulang.
                      </span>
                    </>
                  )}
                </div>
                <span className="text-xs font-bold text-[#1B365D]">
                  Sinonim TOEFL: {activeCard.toeflSynonym}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {activeCard.trapWarning}
              </p>
            </div>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-[#E5E2DA]">
            <button
              type="button"
              onClick={goPrev}
              disabled={safeIndex === 0}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-[#E5E2DA] text-sm font-semibold text-slate-700 hover:bg-[#F8F7F4] disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
              Sebelumnya
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={safeIndex >= filteredDeck.length - 1}
              className="inline-flex items-center gap-1 px-5 py-2 rounded-xl bg-[#1B365D] hover:bg-[#142947] text-white text-sm font-semibold disabled:opacity-40"
            >
              Berikutnya
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
