"use client";

import React, { useState, useMemo } from "react";
import {
  ClipboardCheck,
  ArrowRight,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { QUICK_DIAGNOSTIC_QUESTIONS } from "../data/vocabBank";

const LETTERS = ["A", "B", "C", "D"];

export default function QuickDiagnosticWidget({
  onRecordAttempt,
  onNavigate,
  onAskLecturer,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [finished, setFinished] = useState(false);

  const total = QUICK_DIAGNOSTIC_QUESTIONS.length;
  const question = QUICK_DIAGNOSTIC_QUESTIONS[currentIdx];
  const picked = question ? answers[question.id] : undefined;

  const summary = useMemo(() => {
    let correct = 0;
    const missedTopics = [];
    const bySection = {
      Structure: { total: 0, correct: 0 },
      Reading: { total: 0, correct: 0 },
      Listening: { total: 0, correct: 0 },
    };

    for (const q of QUICK_DIAGNOSTIC_QUESTIONS) {
      const sec = bySection[q.section] || { total: 0, correct: 0 };
      sec.total += 1;
      bySection[q.section] = sec;
      const ans = answers[q.id];
      if (ans === q.answerIndex) {
        correct += 1;
        sec.correct += 1;
      } else if (ans !== undefined) {
        missedTopics.push(`${q.section} (${q.topic})`);
      }
    }

    let band = "Foundation (<460)";
    let bandHint =
      "Fokus dulu ke pondasi Subject-Verb, Written Expression dasar, dan kosakata inti.";
    if (correct >= 5) {
      band = "Siap Target 550+";
      bandHint =
        "Pola intinya sudah kuat. Lanjutkan ke simulasi ketat, Listening 1x play, dan Error Log.";
    } else if (correct >= 3) {
      band = "Intermediate (460–540)";
      bandHint =
        "Dasar sudah terlihat, tinggal tutup jebakan Inversion, Parallel Structure, dan parafrase.";
    }

    // Recommend weakest area
    let recommendedTab = "practice_we";
    let recommendedLabel = "Drill Written Expression A–D";
    if (bySection.Listening.correct === 0 && bySection.Structure.correct >= 3) {
      recommendedTab = "practice_listening";
      recommendedLabel = "Latih Listening Studio (Part A–C)";
    } else if (
      bySection.Reading.correct === 0 &&
      bySection.Structure.correct >= 3
    ) {
      recommendedTab = "practice_vocab";
      recommendedLabel = "Latih Academic Vocab & Idiom 550+";
    }

    return {
      correct,
      missedTopics,
      bySection,
      band,
      bandHint,
      recommendedTab,
      recommendedLabel,
    };
  }, [answers]);

  const handleChoose = (optIndex) => {
    if (picked !== undefined || !question) return;
    setAnswers((prev) => ({ ...prev, [question.id]: optIndex }));
    const isCorrect = optIndex === question.answerIndex;

    if (onRecordAttempt) {
      onRecordAttempt({
        id: question.id,
        section: question.section,
        topic: `Diagnostic: ${question.topic}`,
        prompt: question.prompt,
        correctAnswer: `${LETTERS[question.answerIndex]}. ${question.options[question.answerIndex]}`,
        explanation: question.explanation,
        isCorrect,
      });
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 >= total) {
      setFinished(true);
    } else {
      setCurrentIdx((prev) => prev + 1);
    }
  };

  const handleReset = () => {
    setAnswers({});
    setCurrentIdx(0);
    setFinished(false);
    setIsOpen(true);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E5E2DA] shadow-xs overflow-hidden">
      {/* Header Bar */}
      <div className="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#1B365D] text-[11px] font-bold uppercase tracking-[0.12em]">
            <ClipboardCheck className="w-4 h-4" />
            Cek Kesiapan Cepat · 6 Soal (±3 Menit)
          </div>
          <h3 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
            Petakan Posisi Awalmu Sebelum Mulai Drill
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
            Enam soal terkalibrasi lintas Structure, Written Expression, Reading
            Vocab, dan Listening Idiom untuk menentukan prioritas latihan hari
            ini.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
            isOpen
              ? "bg-[#F2F0EA] text-slate-800 hover:bg-[#E8E4DA]"
              : "bg-[#1B365D] hover:bg-[#142947] text-white"
          }`}
        >
          <span>
            {finished
              ? isOpen
                ? "Sembunyikan Hasil"
                : "Lihat Hasil Diagnostic"
              : isOpen
              ? "Tutup Panel"
              : "Mulai Cek Kesiapan"}
          </span>
          {isOpen ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Body */}
      {isOpen && (
        <div className="border-t border-[#E5E2DA] bg-[#FAF9F6] p-5 sm:p-6">
          {finished ? (
            <div className="space-y-5">
              <div className="rounded-xl bg-[#162B4D] border border-[#233E68] text-white p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-amber-300">
                    Hasil Pemetaan Awal
                  </span>
                  <h4 className="text-xl sm:text-2xl font-bold">
                    {summary.band}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-200 max-w-xl leading-relaxed">
                    {summary.bandHint}
                  </p>
                </div>
                <div className="text-right font-mono tabular-nums">
                  <p className="text-4xl font-black text-amber-300">
                    {summary.correct}/{total}
                  </p>
                  <p className="text-[11px] text-slate-300">Jawaban Benar</p>
                </div>
              </div>

              {/* Section breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {Object.entries(summary.bySection).map(([sec, val]) => (
                  <div
                    key={sec}
                    className="rounded-xl bg-white border border-[#E5E2DA] p-3.5 flex items-center justify-between"
                  >
                    <span className="text-xs font-bold text-slate-700">
                      {sec}
                    </span>
                    <span
                      className={`font-mono tabular-nums text-xs font-bold px-2.5 py-1 rounded-lg ${
                        val.correct === val.total
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : "bg-amber-50 text-amber-900 border border-amber-200"
                      }`}
                    >
                      {val.correct}/{val.total}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {onNavigate && (
                  <button
                    type="button"
                    onClick={() => onNavigate(summary.recommendedTab)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B365D] hover:bg-[#142947] text-white text-sm font-semibold transition"
                  >
                    <span>{summary.recommendedLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}

                {onAskLecturer && (
                  <button
                    type="button"
                    onClick={() => {
                      const missedText =
                        summary.missedTopics.length > 0
                          ? `Topik yang masih meleset: ${summary.missedTopics.join(", ")}.`
                          : "Semua 6 soal diagnostic benar.";
                      onAskLecturer(
                        `Saya baru menyelesaikan Quick Diagnostic dengan skor ${summary.correct}/${total} (${summary.band}). ${missedText} Tolong buatkan fokus belajar ringkas 3 hari ke depan menuju TOEFL ITP 550+.`
                      );
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-[#D4DCE6] text-[#1B365D] hover:bg-[#EEF2F6] text-sm font-semibold transition"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Minta Rencana Belajar ke Lecturer AI</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Ulangi Diagnostic
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="font-mono tabular-nums text-[#1B365D]">
                    Soal {currentIdx + 1} / {total}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EFECE5] text-slate-700 text-[11px] font-bold">
                    {question.section} · {question.topic}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#E5E2DA] overflow-hidden">
                  <div
                    className="h-full bg-[#1B365D] transition-all duration-300"
                    style={{ width: `${((currentIdx + 1) / total) * 100}%` }}
                  />
                </div>
              </div>

              {/* Question Prompt */}
              <div className="rounded-xl bg-white border border-[#E5E2DA] p-5">
                <p className="font-serif text-base sm:text-lg leading-relaxed text-slate-900">
                  {question.prompt}
                </p>
              </div>

              {/* Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {question.options.map((opt, idx) => {
                  const isCorrectOpt = idx === question.answerIndex;
                  const isChosen = picked === idx;

                  let style =
                    "bg-white border-[#E5E2DA] hover:border-[#1B365D] text-slate-800";
                  if (picked !== undefined) {
                    if (isCorrectOpt) {
                      style =
                        "bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold";
                    } else if (isChosen) {
                      style = "bg-rose-50 border-rose-500 text-rose-950";
                    } else {
                      style = "bg-[#F8F7F4] border-[#E5E2DA] text-slate-400";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={picked !== undefined}
                      onClick={() => handleChoose(idx)}
                      className={`text-left p-3.5 rounded-xl border-2 text-sm transition flex items-start gap-2.5 ${style}`}
                    >
                      <span className="font-mono tabular-nums text-xs font-bold px-2 py-0.5 rounded bg-[#EFECE5] text-slate-800 shrink-0 mt-0.5">
                        {LETTERS[idx]}
                      </span>
                      <span className="leading-snug">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {/* Feedback & Next */}
              {picked !== undefined && (
                <div
                  className={`rounded-xl p-4 border space-y-2 ${
                    picked === question.answerIndex
                      ? "bg-emerald-50 border-emerald-200"
                      : "bg-rose-50 border-rose-200"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-sm font-bold">
                      {picked === question.answerIndex ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span className="text-emerald-900">Tepat!</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4 text-rose-600" />
                          <span className="text-rose-900">
                            Jawaban tepat: ({LETTERS[question.answerIndex]})
                          </span>
                        </>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#1B365D] hover:bg-[#142947] text-white text-xs font-bold transition"
                    >
                      <span>
                        {currentIdx + 1 >= total ? "Lihat Hasil" : "Lanjut"}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {question.explanation}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
