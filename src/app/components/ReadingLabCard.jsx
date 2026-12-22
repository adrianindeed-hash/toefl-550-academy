"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  FileText,
  Lightbulb,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Bot,
  RotateCcw,
} from "lucide-react";
import { READING_PASSAGES_BANK } from "../toeflData";
import { playCorrectChime, playWrongThud } from "../lib/soundFx";

const LEVEL_BADGE = {
  Basic: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Intermediate: "bg-amber-50 text-amber-900 border-amber-200",
  Advance: "bg-[#EEF2F6] text-[#1B365D] border-[#D4DCE6]",
};

export default function ReadingLabCard({
  sfxEnabled = true,
  onRecordAttempt,
  onAskLecturer,
}) {
  const [passageIdx, setPassageIdx] = useState(0);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // { [questionId]: chosenKey }
  const [showHint, setShowHint] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);

  const passage = READING_PASSAGES_BANK[passageIdx] || READING_PASSAGES_BANK[0];
  const questions = passage.questions || [];
  const question = questions[questionIdx] || questions[0];

  const chosenKey = answers[question?.id] || null;
  const isAnswered = Boolean(chosenKey);
  const isCorrect = isAnswered && chosenKey === question.correctKey;

  const handleSelectPassage = (idx) => {
    setPassageIdx(idx);
    setQuestionIdx(0);
    setShowHint(false);
    setShowTranslation(false);
  };

  const handleChooseOption = (key) => {
    if (!question || isAnswered) return;
    setAnswers((prev) => ({ ...prev, [question.id]: key }));
    const correct = key === question.correctKey;
    if (correct) {
      playCorrectChime(sfxEnabled);
    } else {
      playWrongThud(sfxEnabled);
    }
    if (onRecordAttempt) {
      onRecordAttempt({
        id: question.id,
        section: "Reading",
        topic: question.skillTag || "Reading Comprehension",
        isCorrect: correct,
        question: question.prompt,
        explanation: question.formula || question.optionAnalysis?.[question.correctKey] || "",
      });
    }
  };

  const handleResetPassage = () => {
    setAnswers((prev) => {
      const next = { ...prev };
      for (const q of questions) {
        delete next[q.id];
      }
      return next;
    });
    setQuestionIdx(0);
    setShowHint(false);
  };

  return (
    <div className="space-y-5">
      {/* Header & Passage Selector */}
      <div className="bg-white rounded-2xl border border-[#E5E2DA] p-4 sm:p-5 shadow-xs space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[#1B365D]">
              <FileText className="w-4 h-4" />
              <span>Reading Lab · 5 Teks Akademik (30 Soal Unik)</span>
            </div>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900 mt-0.5">
              Latihan Split-Screen Reading Comprehension
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowTranslation((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-full text-xs font-bold border transition active:scale-95 ${
              showTranslation
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-[#F2F0EA] text-slate-700 border-[#E5E2DA]"
            }`}
          >
            {showTranslation ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>Terjemahan ID: {showTranslation ? "ON" : "OFF"}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {READING_PASSAGES_BANK.map((p, idx) => {
            const doneInPassage = p.questions.filter((q) => Boolean(answers[q.id])).length;
            const active = idx === passageIdx;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectPassage(idx)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-full text-xs font-bold border transition active:scale-95 ${
                  active
                    ? "bg-[#1B365D] text-white border-[#1B365D] shadow-sm"
                    : "bg-[#FAF9F6] text-slate-700 border-[#E5E2DA] hover:border-[#1B365D]/40"
                }`}
              >
                <span className="font-mono tabular-nums">Teks {idx + 1}</span>
                <span className="hidden sm:inline truncate max-w-[160px]">{p.title}</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono tabular-nums ${
                    active ? "bg-white/20 text-white" : "bg-[#EFECE5] text-slate-700"
                  }`}
                >
                  {doneInPassage}/{p.questions.length}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Split-Screen Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Numbered-Line Passage */}
        <article className="lg:col-span-7 bg-white rounded-2xl border border-[#E5E2DA] p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E2DA] pb-3">
            <h3 className="font-display text-base sm:text-lg font-extrabold text-slate-900">
              {passage.title}
            </h3>
            <span
              className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${
                LEVEL_BADGE[passage.level] || LEVEL_BADGE.Basic
              }`}
            >
              {passage.level}
            </span>
          </div>

          <div className="space-y-3 font-serif text-[15px] sm:text-base leading-relaxed text-slate-800">
            {passage.lines.map((line, lineIdx) => {
              const isEvidence = isAnswered && question?.evidenceLine === lineIdx;
              return (
                <div
                  key={lineIdx}
                  className={`flex items-start gap-3 rounded-xl px-2.5 py-1.5 transition ${
                    isEvidence
                      ? "bg-emerald-50 border border-emerald-200"
                      : ""
                  }`}
                >
                  <span className="font-mono text-[11px] font-bold text-slate-400 select-none pt-1 shrink-0 w-5 text-right">
                    {lineIdx + 1}
                  </span>
                  <p className="min-w-0">
                    {line}
                    {isEvidence && (
                      <span className="ml-2 inline-block px-2 py-0.5 rounded bg-emerald-600 text-white font-sans text-[10px] font-bold align-middle">
                        Bukti Jawaban
                      </span>
                    )}
                  </p>
                </div>
              );
            })}
          </div>

          {showTranslation && passage.translationId && (
            <div className="rounded-xl bg-[#F8F7F4] border border-[#E5E2DA] p-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <p className="font-bold text-[#1B365D] mb-1">Ringkasan Terjemahan:</p>
              <p>{passage.translationId}</p>
            </div>
          )}
        </article>

        {/* Right: Interactive Question Card */}
        {question && (
          <AnimatePresence mode="wait">
          <motion.section
            key={question.id}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 bg-white rounded-2xl border border-[#E5E2DA] p-5 sm:p-6 shadow-xs space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="px-2.5 py-1 rounded-full text-xs font-bold font-mono tabular-nums bg-[#EEF2F6] text-[#1B365D]">
                  Soal {questionIdx + 1} / {questions.length}
                </span>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F2F0EA] text-slate-700">
                  {question.skillTag}
                </span>
              </div>

              <button
                type="button"
                onClick={handleResetPassage}
                title="Ulangi semua soal di bacaan ini"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-[#F2F0EA] transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="space-y-1.5">
              <p className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                {question.prompt}
              </p>
              {showTranslation && question.translationId && (
                <p className="text-xs text-slate-500 italic">{question.translationId}</p>
              )}
            </div>

            {!isAnswered && question.hintId && (
              <div>
                <button
                  type="button"
                  onClick={() => setShowHint((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 hover:underline"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                  <span>{showHint ? "Tutup Petunjuk" : "Lihat Petunjuk Skimming/Scanning"}</span>
                </button>
                {showHint && (
                  <p className="mt-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
                    {question.hintId}
                  </p>
                )}
              </div>
            )}

            <div className="space-y-2">
              {question.options.map((opt) => {
                const selected = chosenKey === opt.key;
                const rightOpt = opt.key === question.correctKey;

                let btnClass =
                  "bg-[#FAF9F6] border-[#E5E2DA] text-slate-800 hover:border-[#1B365D]";
                if (isAnswered) {
                  if (rightOpt) {
                    btnClass =
                      "bg-emerald-50 border-emerald-300 text-emerald-900 font-semibold";
                  } else if (selected) {
                    btnClass =
                      "bg-rose-50 border-rose-300 text-rose-900";
                  } else {
                    btnClass = "bg-[#FAF9F6] border-[#E5E2DA] text-slate-500 opacity-75";
                  }
                }

                return (
                  <motion.button
                    key={opt.key}
                    type="button"
                    disabled={isAnswered}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleChooseOption(opt.key)}
                    className={`w-full text-left p-3 rounded-2xl border text-xs sm:text-sm transition flex items-start justify-between gap-2.5 ${btnClass}`}
                  >
                    <span className="flex items-start gap-2.5 min-w-0">
                      <span className="w-6 h-6 rounded-full bg-black/5 font-mono text-xs font-extrabold inline-flex items-center justify-center shrink-0">
                        {opt.key}
                      </span>
                      <span className="pt-0.5">{opt.text}</span>
                    </span>
                    {isAnswered && rightOpt && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    )}
                    {isAnswered && selected && !rightOpt && (
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    )}
                  </motion.button>
                );
              })}
            </div>

            {isAnswered && (
              <div
                className={`rounded-xl border p-4 space-y-2.5 text-xs sm:text-sm ${
                  isCorrect
                    ? "bg-emerald-50 border-emerald-200 text-emerald-950 animate-correct-pop"
                    : "bg-rose-50 border-rose-200 text-rose-950 animate-wrong-shake"
                }`}
              >
                <p className="font-extrabold">
                  {isCorrect
                    ? "Benar! Bukti di teks disorot hijau."
                    : `Kurang tepat. Jawaban benar: (${question.correctKey})`}
                </p>
                {question.optionAnalysis?.[question.correctKey] && (
                  <p className="leading-relaxed">
                    {question.optionAnalysis[question.correctKey]}
                  </p>
                )}
                {question.formula && (
                  <p className="text-xs font-semibold opacity-90">
                    Trik ETS: {question.formula}
                  </p>
                )}
                {onAskLecturer && (
                  <button
                    type="button"
                    onClick={() =>
                      onAskLecturer(
                        `Tolong bedah soal Reading ini dari teks "${passage.title}": "${question.prompt}". Jawaban benarnya (${question.correctKey}), kenapa opsi lain salah?`
                      )
                    }
                    className="btn-pill-primary !min-h-[38px] !px-4 !py-1.5 text-xs"
                  >
                    <Bot className="w-3.5 h-3.5" />
                    <span>Bedah Lebih Dalam dengan Lecturer AI</span>
                  </button>
                )}
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E5E2DA]">
              <button
                type="button"
                disabled={questionIdx === 0}
                onClick={() => {
                  setQuestionIdx((i) => Math.max(0, i - 1));
                  setShowHint(false);
                }}
                className="btn-pill-secondary !min-h-[40px] !px-3.5 !py-2 text-xs disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Sebelumnya</span>
              </button>

              {questionIdx < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuestionIdx((i) => Math.min(questions.length - 1, i + 1));
                    setShowHint(false);
                  }}
                  className="btn-pill-primary !min-h-[40px] !px-4 !py-2 text-xs"
                >
                  <span>Soal Berikutnya</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : passageIdx < READING_PASSAGES_BANK.length - 1 ? (
                <button
                  type="button"
                  onClick={() => handleSelectPassage(passageIdx + 1)}
                  className="inline-flex items-center gap-1 px-4 py-2 min-h-[40px] rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition active:scale-95"
                >
                  <span>Lanjut ke Teks {passageIdx + 2}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : null}
            </div>
          </motion.section>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
