"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Sparkles,
  Lightbulb,
  Keyboard,
} from "lucide-react";
import { WRITTEN_EXPRESSION_BANK } from "../data/upgradeBank";
import { playCorrectChime, playWrongThud } from "../lib/soundFx";

export default function WrittenExpressionCard({
  sfxEnabled = true,
  onRecordAttempt,
  onAskLecturer,
}) {
  const [levelFilter, setLevelFilter] = useState("Semua");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [revealedHints, setRevealedHints] = useState({});

  const wrongIds = useMemo(
    () =>
      WRITTEN_EXPRESSION_BANK.filter(
        (q) => answers[q.id] && answers[q.id] !== q.answer
      ).map((q) => q.id),
    [answers]
  );

  const filteredItems = useMemo(() => {
    if (levelFilter === "Salah") {
      return WRITTEN_EXPRESSION_BANK.filter((item) => wrongIds.includes(item.id));
    }
    if (levelFilter === "Semua") return WRITTEN_EXPRESSION_BANK;
    return WRITTEN_EXPRESSION_BANK.filter((item) => item.level === levelFilter);
  }, [levelFilter, wrongIds]);

  const item = filteredItems[currentIndex] || filteredItems[0];
  const selected = item ? answers[item.id] : undefined;
  const hintOpen = item ? Boolean(revealedHints[item.id]) : false;

  const stats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    for (const q of filteredItems) {
      if (answers[q.id]) {
        answered += 1;
        if (answers[q.id] === q.answer) correct += 1;
      }
    }
    return { answered, correct };
  }, [filteredItems, answers]);

  const handleSelect = useCallback(
    (label) => {
      if (!item || answers[item.id]) return;
      setAnswers((prev) => ({ ...prev, [item.id]: label }));
      const isCorrect = label === item.answer;
      if (isCorrect) playCorrectChime(sfxEnabled);
      else playWrongThud(sfxEnabled);
      const sentencePlain = item.parts.map((p) => p.text).join("");

      if (onRecordAttempt) {
        onRecordAttempt({
          id: item.id,
          section: "Structure",
          topic: `Written Expression: ${item.topic}`,
          prompt: sentencePlain,
          correctAnswer: `(${item.answer}) ${item.correction}`,
          explanation: item.explanation,
          isCorrect,
        });
      }
    },
    [item, answers, onRecordAttempt, sfxEnabled]
  );

  // Keyboard shortcuts: A/B/C/D to answer, Left/Right to move between questions
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = (e.target?.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key.toUpperCase();
      if (["A", "B", "C", "D"].includes(key)) {
        handleSelect(key);
      } else if (e.key === "ArrowLeft") {
        setCurrentIndex((i) => Math.max(0, i - 1));
      } else if (e.key === "ArrowRight") {
        setCurrentIndex((i) => Math.min(filteredItems.length - 1, i + 1));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleSelect, filteredItems.length]);

  if (!item) return null;

  const sentencePlain = item.parts.map((p) => p.text).join("");

  return (
    <div className="space-y-4">
      {/* Filter Level & Skor Sesi */}
      <div className="bg-white rounded-2xl border border-[#E5E2DA] p-2.5 sm:p-4 flex flex-wrap items-center justify-between gap-2 sm:gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {["Semua", "Basic", "Intermediate", "Advance 550+"].map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => {
                setLevelFilter(lvl);
                setCurrentIndex(0);
              }}
              className={`px-3.5 py-2 min-h-[40px] rounded-full text-xs font-semibold transition active:scale-95 ${
                levelFilter === lvl
                  ? "bg-[#1B365D] text-white shadow-xs"
                  : "bg-[#F2F0EA] text-slate-700 hover:bg-[#E8E4DA]"
              }`}
            >
              {lvl}
            </button>
          ))}
          {wrongIds.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setLevelFilter("Salah");
                setCurrentIndex(0);
              }}
              className={`px-3 py-2 min-h-[40px] rounded-xl text-xs font-bold transition ${
                levelFilter === "Salah"
                  ? "bg-rose-600 text-white"
                  : "bg-rose-50 border border-rose-200 text-rose-800 hover:bg-rose-100"
              }`}
            >
              Salah Saja ({wrongIds.length})
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-3 text-xs font-semibold">
          <span className="px-3 py-2 min-h-[40px] inline-flex items-center rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono tabular-nums">
            Benar: {stats.correct} / {stats.answered}
          </span>
          <button
            type="button"
            onClick={() => {
              setAnswers({});
              setRevealedHints({});
              setCurrentIndex(0);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-2 min-h-[40px] rounded-xl text-slate-600 hover:text-[#1B365D] hover:bg-[#F2F0EA] transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Kartu Soal Written Expression Autentik */}
      <AnimatePresence mode="wait">
      <motion.div
        key={item.id}
        initial={{ opacity: 0, x: 16 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -12 }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        className="bg-white rounded-2xl border border-[#E5E2DA] p-4 sm:p-8 shadow-xs space-y-4 sm:space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold font-mono tabular-nums bg-[#1B365D]/10 text-[#1B365D]">
              No. {currentIndex + 1} / {filteredItems.length}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F2F0EA] text-slate-700">
              {item.level}
            </span>
            {selected && (
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                Pola: {item.topic}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!selected && item.hint && (
              <button
                type="button"
                onClick={() =>
                  setRevealedHints((prev) => ({
                    ...prev,
                    [item.id]: !prev[item.id],
                  }))
                }
                className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl text-xs font-semibold border transition ${
                  hintOpen
                    ? "bg-amber-50 border-amber-300 text-amber-900"
                    : "bg-[#F8F7F4] border-[#E5E2DA] text-slate-700 hover:border-amber-400"
                }`}
              >
                <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                <span>{hintOpen ? "Tutup Petunjuk" : "Petunjuk Pola"}</span>
              </button>
            )}
            <p className="text-xs text-slate-500 hidden sm:block">
              Klik kata bergaris bawah yang <strong>SALAH</strong>
            </p>
          </div>
        </div>

        {/* Grammar Hint Banner (Pre-answer) */}
        {!selected && hintOpen && item.hint && (
          <div className="rounded-xl bg-amber-50/80 border border-amber-200 px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-amber-950">
            <Lightbulb className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-amber-900">Petunjuk Pola: </span>
              {item.hint}
            </div>
          </div>
        )}

        {/* Kalimat dengan Garis Bawah + Huruf A, B, C, D tepat di bawahnya */}
        <div className="p-6 rounded-xl bg-[#FAF9F5] border border-[#E5E2DA] text-lg sm:text-xl leading-[2.9rem] text-slate-900 font-serif">
          {item.parts.map((part, idx) => {
            if (!part.label) {
              return <span key={idx}>{part.text}</span>;
            }

            const isRightAnswer = part.label === item.answer;
            const isPicked = selected === part.label;

            let underlineStyle =
              "border-slate-900 hover:bg-[#1B365D]/10 hover:border-[#1B365D] cursor-pointer";
            let badgeStyle = "bg-[#EFECE5] text-slate-800";

            if (selected) {
              if (isRightAnswer) {
                underlineStyle =
                  "border-emerald-600 bg-emerald-100/80 text-emerald-950 font-semibold";
                badgeStyle = "bg-emerald-600 text-white";
              } else if (isPicked) {
                underlineStyle =
                  "border-rose-500 bg-rose-100/80 text-rose-950 line-through";
                badgeStyle = "bg-rose-600 text-white";
              } else {
                underlineStyle = "border-slate-400 text-slate-600";
                badgeStyle = "bg-slate-200 text-slate-500";
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={Boolean(selected)}
                onClick={() => handleSelect(part.label)}
                className="inline-flex flex-col items-center align-baseline mx-0.5 group focus:outline-none"
              >
                <span
                  className={`border-b-2 px-1 rounded-t transition leading-snug ${underlineStyle}`}
                >
                  {part.text}
                </span>
                <span
                  className={`mt-1 text-[11px] font-sans font-bold px-1.5 py-0.5 rounded leading-none ${badgeStyle}`}
                >
                  {part.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Tombol Pilihan Cepat A / B / C / D */}
        <div className="grid grid-cols-4 gap-2.5">
          {["A", "B", "C", "D"].map((letter) => {
            const isRight = letter === item.answer;
            const isPicked = selected === letter;

            let btnStyle =
              "bg-white border-[#E5E2DA] hover:border-[#1B365D] hover:bg-[#1B365D]/5 text-slate-800";
            if (selected) {
              if (isRight) {
                btnStyle =
                  "bg-emerald-600 border-emerald-600 text-white shadow-xs";
              } else if (isPicked) {
                btnStyle = "bg-rose-600 border-rose-600 text-white";
              } else {
                btnStyle = "bg-[#F8F7F4] border-[#E5E2DA] text-slate-400";
              }
            }

            return (
              <motion.button
                key={letter}
                type="button"
                disabled={Boolean(selected)}
                whileTap={{ scale: 0.96 }}
                onClick={() => handleSelect(letter)}
                className={`py-3 rounded-2xl border-2 font-bold text-sm transition flex items-center justify-center gap-2 ${btnStyle}`}
              >
                <span className="w-6 h-6 rounded-full bg-black/5 text-xs font-mono font-extrabold inline-flex items-center justify-center">
                  {letter}
                </span>
                <span>Pilih ({letter})</span>
              </motion.button>
            );
          })}
        </div>

        {/* Kotak Koreksi & Pembahasan */}
        {selected && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 24 }}
            className={`rounded-2xl p-5 border space-y-3 ${
              selected === item.answer
                ? "bg-emerald-50 border-emerald-200"
                : "bg-rose-50 border-rose-200 animate-wrong-shake"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-sm">
                {selected === item.answer ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span className="text-emerald-900">
                      Tepat! Bagian ({item.answer}) yang salah.
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-rose-600" />
                    <span className="text-rose-900">
                      Kurang tepat — jawaban benar adalah ({item.answer}).
                    </span>
                  </>
                )}
              </div>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-[#E5E2DA] text-xs font-bold text-[#1B365D]">
                <Sparkles className="w-3.5 h-3.5" />
                Perbaikan: {item.correction}
              </span>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              {item.explanation}
            </p>
            {onAskLecturer && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() =>
                    onAskLecturer(
                      `Bedah soal Written Expression (${item.topic}) ini dong: "${sentencePlain}". Kenapa bagian (${item.answer}) salah (${item.correction}) dan kasih 1 contoh kalimat lain dengan pola jebakan yang sama.`
                    )
                  }
                  className="btn-pill-secondary !min-h-[38px] !px-4 !py-1.5 text-xs"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#1B365D]" />
                  <span>Bedah Lebih Dalam dengan Lecturer AI</span>
                </button>
              </div>
            )}
          </motion.div>
        )}

        {/* Navigasi Prev / Next */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E5E2DA]">
          <button
            type="button"
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            disabled={currentIndex === 0}
            className="btn-pill-secondary !min-h-[40px] !px-4 !py-2 text-sm disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" />
            Sebelumnya
          </button>

          <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono text-slate-400">
            <Keyboard className="w-3.5 h-3.5" />
            <span>Shortcut: A–D jawab · ←/→ pindah soal</span>
          </span>

          <button
            type="button"
            onClick={() =>
              setCurrentIndex((i) => Math.min(filteredItems.length - 1, i + 1))
            }
            disabled={currentIndex >= filteredItems.length - 1}
            className="btn-pill-primary !min-h-[40px] !px-5 !py-2 text-sm disabled:opacity-40"
          >
            Berikutnya
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
      </AnimatePresence>
    </div>
  );
}
