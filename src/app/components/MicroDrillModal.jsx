"use client";

import React, { useState, useMemo } from "react";
import { X, Zap, CheckCircle2, XCircle, RotateCcw, ArrowRight } from "lucide-react";
import { CURRICULUM } from "../toeflData";
import { WRITTEN_EXPRESSION_BANK } from "../data/upgradeBank";
import { ACADEMIC_VOCAB_DECK } from "../data/vocabBank";
import { playCorrectChime, playWrongThud } from "../lib/soundFx";

function buildMicroSet(seed) {
  const structQs = CURRICULUM.filter((m) => m.section === "Structure").flatMap((m) =>
    (m.questions || []).map((q) => ({
      id: `micro-${q.id}`,
      section: "Structure",
      topic: q.skillTag || m.shortTitle,
      badge: "Structure",
      prompt: q.prompt,
      options: (q.options || []).map((o) => ({ key: o.key, text: o.text })),
      correctKey: q.correctKey,
      explanation: q.formula || q.optionAnalysis?.[q.correctKey] || "",
    }))
  );

  const weQs = WRITTEN_EXPRESSION_BANK.map((w) => {
    const plain = w.parts.map((p) => p.text).join("");
    const opts = w.parts
      .filter((p) => p.label)
      .map((p) => ({ key: p.label, text: p.text.trim() }));
    return {
      id: `micro-${w.id}`,
      section: "Structure",
      topic: `Written Expression: ${w.topic}`,
      badge: "Written Exp.",
      prompt: `Cari bagian yang SALAH: "${plain}"`,
      options: opts,
      correctKey: w.answer,
      explanation: `${w.correction} — ${w.explanation}`,
    };
  });

  const vocabQs = ACADEMIC_VOCAB_DECK.map((c) => {
    const rawOpts = [
      { text: c.meaningId, isCorrect: true },
      ...(c.distractors || []).slice(0, 3).map((d) => ({ text: d, isCorrect: false })),
    ];
    const rotated = rawOpts.map((o, i) => ({
      ...o,
      sortKey: ((seed + 3) * (i + 5) + o.text.length * 7) % 53,
    })).sort((a, b) => a.sortKey - b.sortKey);
    const letters = ["A", "B", "C", "D"];
    let correctKey = "A";
    const options = rotated.map((o, idx) => {
      if (o.isCorrect) correctKey = letters[idx];
      return { key: letters[idx], text: o.text };
    });
    return {
      id: `micro-${c.id}`,
      section: "Reading",
      topic: `Vocab: ${c.word}`,
      badge: "Vocab 550+",
      prompt: `Apa arti paling tepat untuk kata/idiom "${c.word}"?`,
      options,
      correctKey,
      explanation: c.example ? `Contoh: "${c.example}"` : c.meaningId,
    };
  });

  const pick = (arr, offset) => arr[(seed * 7 + offset) % arr.length];
  return [
    pick(structQs, 0),
    pick(structQs, 5),
    pick(weQs, 1),
    pick(weQs, 9),
    pick(vocabQs, 2),
  ].filter(Boolean);
}

export default function MicroDrillModal({
  isOpen,
  onClose,
  sfxEnabled = true,
  onRecordAttempt,
}) {
  const [seed, setSeed] = useState(1);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});

  const questions = useMemo(() => buildMicroSet(seed), [seed]);
  const q = questions[idx];
  const chosen = q ? answers[q.id] : null;
  const totalAnswered = Object.keys(answers).length;
  const totalCorrect = questions.filter((item) => answers[item.id] === item.correctKey).length;
  const isFinished = idx >= questions.length;

  if (!isOpen) return null;

  const handleChoose = (key) => {
    if (!q || chosen) return;
    setAnswers((prev) => ({ ...prev, [q.id]: key }));
    const ok = key === q.correctKey;
    if (ok) playCorrectChime(sfxEnabled);
    else playWrongThud(sfxEnabled);
    if (onRecordAttempt) {
      onRecordAttempt({
        id: q.id,
        section: q.section,
        topic: q.topic,
        prompt: q.prompt,
        correctAnswer: q.correctKey,
        explanation: q.explanation,
        isCorrect: ok,
      });
    }
  };

  const handleRestart = () => {
    setSeed((s) => s + 1);
    setIdx(0);
    setAnswers({});
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Latihan Mikro 2 Menit"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-xl rounded-3xl border border-[#E5E2DA] shadow-2xl overflow-hidden animate-view-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#1B365D] px-4 sm:px-5 py-3.5 text-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-300" />
            <h2 className="text-sm sm:text-base font-extrabold">
              Latihan Mikro 2 Menit (5 Soal)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Latihan 2 Menit"
            className="p-2 min-h-[36px] min-w-[36px] rounded-xl bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-4">
          {!isFinished && q ? (
            <>
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="px-2.5 py-1 rounded-full bg-[#EEF2F6] text-[#1B365D]">
                  {q.badge}
                </span>
                <span className="font-mono tabular-nums text-slate-500">
                  Soal {idx + 1} / {questions.length}
                </span>
              </div>

              <div className="h-2 w-full rounded-full bg-[#EFECE5] overflow-hidden">
                <div
                  className="h-full bg-[#1B365D] transition-all duration-300"
                  style={{ width: `${((idx + (chosen ? 1 : 0)) / questions.length) * 100}%` }}
                />
              </div>

              <p className="font-serif text-base sm:text-lg text-slate-900 leading-relaxed">
                {q.prompt}
              </p>

              <div className="space-y-2">
                {q.options.map((opt) => {
                  const isSel = chosen === opt.key;
                  const isOk = opt.key === q.correctKey;
                  let cls =
                    "border-[#E5E2DA] bg-[#FAF9F6] hover:border-[#1B365D] text-slate-800";
                  if (chosen) {
                    if (isOk) cls = "border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold";
                    else if (isSel) cls = "border-rose-400 bg-rose-50 text-rose-950";
                    else cls = "border-[#E5E2DA] bg-white text-slate-400";
                  }
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      disabled={Boolean(chosen)}
                      onClick={() => handleChoose(opt.key)}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 min-h-[46px] rounded-xl border-2 text-left text-sm transition ${cls}`}
                    >
                      <span className="w-7 h-7 rounded-full border border-current/25 flex items-center justify-center text-xs font-extrabold shrink-0">
                        {opt.key}
                      </span>
                      <span className="flex-1">{opt.text}</span>
                    </button>
                  );
                })}
              </div>

              {chosen && (
                <div
                  className={`rounded-xl border p-3.5 space-y-2 ${
                    chosen === q.correctKey
                      ? "bg-emerald-50 border-emerald-200 animate-correct-pop"
                      : "bg-rose-50 border-rose-200 animate-wrong-shake"
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs sm:text-sm font-extrabold">
                    {chosen === q.correctKey ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span className="text-emerald-900">Benar!</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-rose-600" />
                        <span className="text-rose-900">Kunci: {q.correctKey}</span>
                      </>
                    )}
                  </div>
                  {q.explanation && (
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {q.explanation}
                    </p>
                  )}
                  <div className="pt-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setIdx((i) => i + 1)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-[#1B365D] hover:bg-[#142947] text-white text-xs font-bold"
                    >
                      <span>{idx + 1 < questions.length ? "Soal Berikutnya" : "Lihat Skor"}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center space-y-4 py-2 animate-correct-pop">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#1B365D]">
                Latihan 2 Menit Selesai!
              </div>
              <div className="text-4xl font-black font-mono text-slate-900">
                {totalCorrect} / {totalAnswered}
              </div>
              <p className="text-xs sm:text-sm text-slate-600">
                Progresmu sudah dicatat ke Daily Streak &amp; Tab Review.
              </p>
              <div className="flex flex-col sm:flex-row gap-2 justify-center pt-1">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#1B365D] hover:bg-[#142947] text-white text-xs sm:text-sm font-bold"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Ulangi 5 Soal Baru</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center justify-center px-4 py-2.5 min-h-[42px] rounded-xl bg-[#F2F0EA] hover:bg-[#E8E4DA] text-slate-800 text-xs sm:text-sm font-bold"
                >
                  Selesai
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
