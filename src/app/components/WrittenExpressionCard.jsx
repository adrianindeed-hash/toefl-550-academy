"use client";

import React, { useState, useMemo } from "react";
import {
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { WRITTEN_EXPRESSION_BANK } from "../data/upgradeBank";

export default function WrittenExpressionCard({ onRecordAttempt }) {
  const [levelFilter, setLevelFilter] = useState("Semua");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});

  const filteredItems = useMemo(() => {
    if (levelFilter === "Semua") return WRITTEN_EXPRESSION_BANK;
    return WRITTEN_EXPRESSION_BANK.filter((item) => item.level === levelFilter);
  }, [levelFilter]);

  const item = filteredItems[currentIndex] || filteredItems[0];
  const selected = item ? answers[item.id] : undefined;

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

  if (!item) return null;

  const handleSelect = (label) => {
    if (selected) return;
    setAnswers((prev) => ({ ...prev, [item.id]: label }));
    const isCorrect = label === item.answer;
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
  };

  return (
    <div className="space-y-4">
      {/* Filter Level & Skor Sesi */}
      <div className="bg-white rounded-2xl border border-[#E5E2DA] p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {["Semua", "Basic", "Intermediate", "Advance 550+"].map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => {
                setLevelFilter(lvl);
                setCurrentIndex(0);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                levelFilter === lvl
                  ? "bg-[#1B365D] text-white"
                  : "bg-[#F2F0EA] text-slate-700 hover:bg-[#E8E4DA]"
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-xs font-semibold">
          <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono tabular-nums">
            Benar: {stats.correct} / {stats.answered}
          </span>
          <button
            type="button"
            onClick={() => {
              setAnswers({});
              setCurrentIndex(0);
            }}
            className="inline-flex items-center gap-1 text-slate-500 hover:text-[#1B365D]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Kartu Soal Written Expression Autentik */}
      <div className="bg-white rounded-2xl border border-[#E5E2DA] p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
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
          <p className="text-xs text-slate-500">
            Klik langsung kata bergaris bawah yang <strong>SALAH</strong>
          </p>
        </div>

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
              <button
                key={letter}
                type="button"
                disabled={Boolean(selected)}
                onClick={() => handleSelect(letter)}
                className={`py-3 rounded-xl border-2 font-bold text-sm transition ${btnStyle}`}
              >
                Pilih ({letter})
              </button>
            );
          })}
        </div>

        {/* Kotak Koreksi & Pembahasan */}
        {selected && (
          <div
            className={`rounded-xl p-5 border space-y-2.5 ${
              selected === item.answer
                ? "bg-emerald-50 border-emerald-200"
                : "bg-rose-50 border-rose-200"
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
          </div>
        )}

        {/* Navigasi Prev / Next */}
        <div className="flex items-center justify-between pt-2 border-t border-[#E5E2DA]">
          <button
            type="button"
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            disabled={currentIndex === 0}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-[#E5E2DA] text-sm font-semibold text-slate-700 hover:bg-[#F8F7F4] disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" />
            Sebelumnya
          </button>
          <button
            type="button"
            onClick={() =>
              setCurrentIndex((i) => Math.min(filteredItems.length - 1, i + 1))
            }
            disabled={currentIndex >= filteredItems.length - 1}
            className="inline-flex items-center gap-1 px-5 py-2 rounded-xl bg-[#1B365D] hover:bg-[#142947] text-white text-sm font-semibold disabled:opacity-40"
          >
            Berikutnya
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
