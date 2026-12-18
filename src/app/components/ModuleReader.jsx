"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  Lightbulb,
  Volume2,
  Square,
  MessageSquare,
  Sparkles,
  Check,
  ChevronDown,
} from "lucide-react";
import { playCorrectChime, playWrongThud } from "../lib/soundFx";

const SECTION_CHIP = {
  Structure: "bg-[#EEF2F6] text-[#1B365D] border border-[#D4DCE6]",
  Listening: "bg-teal-50 text-teal-800 border border-teal-200",
  Reading: "bg-amber-50 text-amber-900 border border-amber-200",
};

export default function ModuleReader({
  module,
  moduleIndex,
  totalModules,
  progress,
  note = "",
  onChangeNote,
  sfxEnabled = true,
  onBack,
  onRecordModuleAnswer,
  onCompleteModule,
  onNextModule,
  onAskLecturer,
}) {
  const [step, setStep] = useState(1); // 1: Materi & Rumus | 2: Jebakan TOEFL | 3: Latihan Modul
  const [showId, setShowId] = useState(true);
  const [crossedMap, setCrossedMap] = useState({});
  const [hintMap, setHintMap] = useState({});
  const [speakingKey, setSpeakingKey] = useState(null);

  const stopSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore speech cancel error
      }
    }
    setSpeakingKey(null);
  }, []);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, [module?.id, stopSpeech]);

  const handleToggleSpeech = (key, text) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || !text) {
      return;
    }
    if (speakingKey === key) {
      stopSpeech();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(text);
      utt.lang = "en-US";
      utt.rate = 0.94;
      utt.onend = () => setSpeakingKey(null);
      utt.onerror = () => setSpeakingKey(null);
      setSpeakingKey(key);
      window.speechSynthesis.speak(utt);
    } catch {
      setSpeakingKey(null);
    }
  };

  if (!module) return null;

  const answers = progress?.answers || {};
  const questions = Array.isArray(module.questions) ? module.questions : [];
  const answeredCount = questions.filter((q) => Boolean(answers[q.id])).length;
  const correctCount = questions.filter((q) => answers[q.id]?.isCorrect).length;
  const isCompleted = Boolean(progress?.completed);
  const hasNext = moduleIndex < totalModules - 1;

  const toggleCrossToken = (paraId, tokIdx) => {
    const key = `${paraId}-${tokIdx}`;
    setCrossedMap((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleFinishModule = () => {
    stopSpeech();
    if (onCompleteModule) onCompleteModule(module.id);
    if (hasNext && onNextModule) {
      onNextModule();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (onBack) {
      onBack();
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Top Focus Header */}
      <div className="bg-white rounded-2xl border border-[#E5E2DA] p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              onBack();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-[#F2F0EA] hover:bg-[#E7E3D9] text-slate-800 text-xs sm:text-sm font-bold transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Semua Modul</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowId((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl text-xs font-bold border transition ${
                showId
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : "bg-[#FAF9F6] text-slate-600 border-[#E5E2DA]"
              }`}
            >
              {showId ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>Terjemahan ID: {showId ? "ON" : "OFF"}</span>
            </button>

            {onAskLecturer && (
              <button
                type="button"
                onClick={() =>
                  onAskLecturer(
                    `Jelaskan ringkas inti materi dan jebakan utama pada Modul ${moduleIndex + 1}: ${module.title}`
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-[#EEF2F6] hover:bg-[#E2E8F0] border border-[#D4DCE6] text-[#1B365D] text-xs font-bold transition"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Tanya AI</span>
              </button>
            )}
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span className="px-2.5 py-0.5 rounded-full bg-[#1B365D] text-white font-mono tabular-nums">
              Modul {String(moduleIndex + 1).padStart(2, "0")} / {totalModules}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900">
              {module.level}
            </span>
            <span className={`px-2.5 py-0.5 rounded-full ${SECTION_CHIP[module.section] || "bg-[#F2F0EA] text-slate-700"}`}>
              {module.section}
            </span>
            {isCompleted && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                <Check className="w-3 h-3" />
                Tuntas
              </span>
            )}
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
            {module.title}
          </h2>
        </div>

        {/* 3-Step Segmented Stepper */}
        <div
          role="tablist"
          aria-label="Langkah belajar modul"
          className="grid grid-cols-3 gap-1.5 bg-[#EFECE5] border border-[#E5E2DA] p-1 rounded-2xl"
        >
          {[
            { id: 1, label: "1. Materi", full: "1. Materi & Rumus", icon: BookOpen },
            { id: 2, label: "2. Jebakan", full: "2. Jebakan TOEFL", icon: AlertTriangle },
            {
              id: 3,
              label: "3. Latihan",
              full: `3. Latihan (${answeredCount}/${questions.length})`,
              icon: CheckCircle2,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = step === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  stopSpeech();
                  setStep(tab.id);
                }}
                className={`flex items-center justify-center gap-1.5 px-2 sm:px-3 py-2.5 min-h-[44px] rounded-xl text-xs sm:text-sm font-bold transition ${
                  active
                    ? "bg-[#1B365D] text-white shadow-2xs"
                    : "text-slate-700 hover:bg-white/75"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0 hidden sm:inline" />
                <span className="sm:hidden truncate">{tab.label}</span>
                <span className="hidden sm:inline truncate">{tab.full}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ==================== STEP 1: MATERI & RUMUS ==================== */}
      {step === 1 && (
        <div key="step-1" className="space-y-4 animate-view-enter">
          {module.passage && (
            <div className="bg-white rounded-2xl border border-[#E5E2DA] p-4 sm:p-6 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm sm:text-base font-extrabold text-[#1B365D]">
                  {module.passage.title || `Contoh Teks ${module.section}`}
                </h3>
                {module.passage.text && (
                  <button
                    type="button"
                    onClick={() => handleToggleSpeech("passage", module.passage.text)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-[#1B365D] hover:bg-[#142947] text-white text-xs font-bold transition"
                  >
                    {speakingKey === "passage" ? (
                      <Square className="w-3.5 h-3.5" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                    <span>{speakingKey === "passage" ? "Hentikan Audio" : "Dengar Contoh"}</span>
                  </button>
                )}
              </div>

              {module.passage.text && (
                <pre className="whitespace-pre-wrap font-sans text-sm text-slate-800 bg-[#FAF9F6] border border-[#E5E2DA] rounded-xl p-3.5 leading-relaxed">
                  {module.passage.text}
                </pre>
              )}

              {Array.isArray(module.passage.lines) && (
                <div className="space-y-2 bg-[#FAF9F6] border border-[#E5E2DA] rounded-xl p-3.5 sm:p-4 font-serif text-[15px] leading-relaxed text-slate-800">
                  {module.passage.lines.map((line, i) => (
                    <p key={i}>
                      <span className="font-mono text-[11px] font-bold text-slate-400 mr-2 select-none">
                        [{i + 1}]
                      </span>
                      {line}
                    </p>
                  ))}
                </div>
              )}

              {showId && module.passage.translationId && (
                <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 text-xs sm:text-sm text-emerald-950 whitespace-pre-line">
                  <span className="font-bold block mb-1">Terjemahan Indonesia:</span>
                  {module.passage.translationId}
                </div>
              )}
            </div>
          )}

          {(module.paragraphs || []).map((para, pIdx) => (
            <section
              key={para.id || pIdx}
              className="bg-white rounded-2xl border border-[#E5E2DA] p-4 sm:p-6 shadow-xs space-y-4"
            >
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                {para.heading}
              </h3>

              {para.englishRule && (
                <div className="bg-[#1B365D] text-amber-200 font-mono text-xs sm:text-sm px-4 py-3 rounded-xl leading-relaxed overflow-x-auto">
                  <span className="text-[10px] uppercase tracking-wider text-amber-300/80 block mb-1">
                    Rumus Inti
                  </span>
                  {para.englishRule}
                </div>
              )}

              {para.interactiveSentence?.tokens && (
                <div className="bg-[#FAF9F6] border border-[#E5E2DA] rounded-xl p-3.5 sm:p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1B365D]">
                      <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                      Latihan Coret-Sorot (Klik frasa pengganggu)
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 font-serif text-base sm:text-lg leading-relaxed">
                    {para.interactiveSentence.tokens.map((tok, tIdx) => {
                      const cKey = `${para.id || pIdx}-${tIdx}`;
                      const isCrossed = Boolean(crossedMap[cKey]);
                      if (tok.role === "trap") {
                        return (
                          <button
                            key={tIdx}
                            type="button"
                            onClick={() => toggleCrossToken(para.id || pIdx, tIdx)}
                            title={tok.label}
                            className={`px-2 py-1 min-h-[36px] rounded-lg border transition font-serif ${
                              isCrossed
                                ? "bg-rose-50 border-rose-300 text-rose-700 line-through"
                                : "bg-amber-50 border-amber-300 text-amber-950 hover:bg-amber-100"
                            }`}
                          >
                            {tok.text}
                          </button>
                        );
                      }
                      if (tok.role === "subject") {
                        return (
                          <span
                            key={tIdx}
                            title={tok.label}
                            className="px-2 py-0.5 rounded-lg bg-[#EEF2F6] text-[#1B365D] font-semibold border border-[#D4DCE6]"
                          >
                            {tok.text}
                          </span>
                        );
                      }
                      if (tok.role === "verb") {
                        return (
                          <span
                            key={tIdx}
                            title={tok.label}
                            className="px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-900 font-semibold border border-emerald-200"
                          >
                            {tok.text}
                          </span>
                        );
                      }
                      return <span key={tIdx}>{tok.text}</span>;
                    })}
                  </div>
                  {para.interactiveSentence.tip && (
                    <p className="text-xs text-slate-600">{para.interactiveSentence.tip}</p>
                  )}
                  {showId && para.interactiveSentence.translation && (
                    <p className="text-xs text-emerald-800 bg-emerald-50/70 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                      Arti: {para.interactiveSentence.translation}
                    </p>
                  )}
                </div>
              )}

              {(para.bodyId || (Array.isArray(para.examples) && para.examples.length > 0)) && (
                <details
                  open={pIdx === 0}
                  className="group rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2.5"
                >
                  <summary className="cursor-pointer list-none flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-[#1B365D]">
                    <span>Lihat penjelasan lengkap &amp; contoh ({para.examples?.length || 0})</span>
                    <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="pt-3 space-y-3 border-t border-[#E5E2DA]/70 mt-2.5">
                    {para.bodyId && (
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {para.bodyId}
                      </p>
                    )}
                    {Array.isArray(para.examples) && para.examples.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {para.examples.map((ex, eIdx) => (
                          <div
                            key={eIdx}
                            className="rounded-xl border border-[#E5E2DA] bg-white p-3 space-y-1.5"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-serif text-sm sm:text-[15px] text-slate-900 font-medium">
                                {ex.en}
                              </p>
                              <button
                                type="button"
                                onClick={() => handleToggleSpeech(`ex-${pIdx}-${eIdx}`, ex.en)}
                                aria-label="Dengar pelafalan contoh kalimat"
                                title="Dengar pelafalan"
                                className={`shrink-0 inline-flex items-center justify-center p-1.5 min-h-[34px] min-w-[34px] rounded-lg border transition ${
                                  speakingKey === `ex-${pIdx}-${eIdx}`
                                    ? "bg-[#1B365D] text-white border-[#1B365D]"
                                    : "bg-[#FAF9F6] text-slate-600 border-[#E5E2DA] hover:text-[#1B365D]"
                                }`}
                              >
                                {speakingKey === `ex-${pIdx}-${eIdx}` ? (
                                  <Square className="w-3.5 h-3.5" />
                                ) : (
                                  <Volume2 className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                            {ex.highlight && (
                              <p className="text-[11px] font-mono font-semibold text-[#1B365D]">
                                {ex.highlight}
                              </p>
                            )}
                            {showId && ex.id && (
                              <p className="text-xs text-slate-600">{ex.id}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </details>
              )}
            </section>
          ))}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setStep(2);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#1B365D] hover:bg-[#142947] text-white text-sm font-bold transition"
            >
              <span>Lanjut ke Jebakan TOEFL</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ==================== STEP 2: JEBAKAN TOEFL ==================== */}
      {step === 2 && (
        <div key="step-2" className="space-y-4 animate-view-enter">
          <div className="bg-white rounded-2xl border border-[#E5E2DA] p-4 sm:p-6 shadow-xs space-y-3">
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
              Jebakan Khas ETS pada Topik Ini
            </h3>

            <div className="space-y-3">
              {(module.traps || []).map((trap, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] p-3.5 sm:p-4 space-y-2"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2">
                      <span className="text-[11px] font-extrabold uppercase text-rose-700 block mb-0.5">
                        Salah (Jebakan)
                      </span>
                      <p className="font-serif text-sm text-rose-950 line-through">
                        {trap.wrong}
                      </p>
                    </div>
                    <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2">
                      <span className="text-[11px] font-extrabold uppercase text-emerald-700 block mb-0.5">
                        Benar
                      </span>
                      <p className="font-serif text-sm text-emerald-950 font-semibold">
                        {trap.right}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700">
                    <strong className="text-slate-900">Alasan:</strong> {trap.reason}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setStep(1);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-xl bg-white border border-[#E5E2DA] text-slate-700 text-sm font-bold hover:bg-[#F2F0EA] transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Materi</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setStep(3);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#1B365D] hover:bg-[#142947] text-white text-sm font-bold transition"
            >
              <span>Mulai Latihan Modul ({questions.length} Soal)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ==================== STEP 3: LATIHAN MODUL ==================== */}
      {step === 3 && (
        <div key="step-3" className="space-y-4 animate-view-enter">
          {module.passage?.lines && (
            <details className="bg-white rounded-2xl border border-[#E5E2DA] p-4 shadow-xs" open>
              <summary className="cursor-pointer font-extrabold text-sm text-[#1B365D]">
                Teks Bacaan: {module.passage.title}
              </summary>
              <div className="mt-3 space-y-1.5 font-serif text-sm leading-relaxed text-slate-800 bg-[#FAF9F6] border border-[#E5E2DA] rounded-xl p-3.5">
                {module.passage.lines.map((line, idx) => (
                  <p key={idx}>
                    <span className="font-mono text-[11px] font-bold text-slate-400 mr-2">
                      [{idx + 1}]
                    </span>
                    {line}
                  </p>
                ))}
              </div>
            </details>
          )}

          {questions.map((q, qIdx) => {
            const userAns = answers[q.id];
            const chosenKey = userAns?.choice || null;
            const isHintOpen = Boolean(hintMap[q.id]);

            return (
              <article
                key={q.id}
                className="bg-white rounded-2xl border border-[#E5E2DA] p-4 sm:p-6 shadow-xs space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-[#1B365D]/10 text-[#1B365D] text-xs font-bold font-mono tabular-nums">
                      Soal {qIdx + 1} / {questions.length}
                    </span>
                    {q.skillTag && (
                      <span className="px-2.5 py-1 rounded-full bg-[#F2F0EA] text-slate-700 text-xs font-semibold">
                        {q.skillTag}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {q.audioScript && (
                      <button
                        type="button"
                        onClick={() => handleToggleSpeech(`q-${q.id}`, q.audioScript)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-[#1B365D] hover:bg-[#142947] text-white text-xs font-bold transition"
                      >
                        {speakingKey === `q-${q.id}` ? (
                          <Square className="w-3.5 h-3.5" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                        <span>{speakingKey === `q-${q.id}` ? "Stop Audio" : "Putar Audio"}</span>
                      </button>
                    )}

                    {!chosenKey && q.hintId && (
                      <button
                        type="button"
                        onClick={() =>
                          setHintMap((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl text-xs font-bold border transition ${
                          isHintOpen
                            ? "bg-amber-50 border-amber-300 text-amber-900"
                            : "bg-[#FAF9F6] border-[#E5E2DA] text-slate-700 hover:border-amber-400"
                        }`}
                      >
                        <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                        <span>{isHintOpen ? "Tutup Petunjuk" : "Petunjuk"}</span>
                      </button>
                    )}
                  </div>
                </div>

                {isHintOpen && !chosenKey && q.hintId && (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs sm:text-sm text-amber-950">
                    <strong>Petunjuk:</strong> {q.hintId}
                  </div>
                )}

                <p className="font-serif text-base sm:text-lg text-slate-900 leading-relaxed">
                  {q.prompt}
                </p>

                {showId && chosenKey && q.translationId && (
                  <p className="text-xs text-slate-600 italic">{q.translationId}</p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(q.options || []).map((opt) => {
                    const isSelected = chosenKey === opt.key;
                    const isCorrect = opt.key === q.correctKey;
                    let cls =
                      "border-[#E5E2DA] bg-[#FAF9F6] hover:border-[#1B365D] hover:bg-[#EEF2F6]/60 text-slate-800";
                    if (chosenKey) {
                      if (isCorrect) {
                        cls =
                          "border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold";
                      } else if (isSelected) {
                        cls = "border-rose-400 bg-rose-50 text-rose-950";
                      } else {
                        cls = "border-[#E5E2DA] bg-white text-slate-400";
                      }
                    }
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        disabled={Boolean(chosenKey)}
                        onClick={() => {
                          const ok = opt.key === q.correctKey;
                          if (ok) playCorrectChime(sfxEnabled);
                          else playWrongThud(sfxEnabled);
                          onRecordModuleAnswer(module.id, q, opt.key, ok);
                        }}
                        className={`flex items-center gap-3 px-3.5 py-3 min-h-[48px] rounded-xl border-2 text-left text-sm transition ${cls}`}
                      >
                        <span className="w-7 h-7 rounded-full border border-current/25 flex items-center justify-center text-xs font-extrabold shrink-0">
                          {opt.key}
                        </span>
                        <span className="flex-1">{opt.text}</span>
                      </button>
                    );
                  })}
                </div>

                {chosenKey && (
                  <div
                    className={`rounded-xl border p-3.5 sm:p-4 space-y-2.5 ${
                      userAns.isCorrect
                        ? "bg-emerald-50/70 border-emerald-200 animate-correct-pop"
                        : "bg-rose-50/70 border-rose-200 animate-wrong-shake"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 text-sm font-extrabold ${
                          userAns.isCorrect ? "text-emerald-800" : "text-rose-800"
                        }`}
                      >
                        {userAns.isCorrect ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <XCircle className="w-4 h-4" />
                        )}
                        {userAns.isCorrect
                          ? `Benar (${q.correctKey})`
                          : `Kurang tepat. Kunci: ${q.correctKey}`}
                      </span>

                      {onAskLecturer && (
                        <button
                          type="button"
                          onClick={() =>
                            onAskLecturer(
                              `Bahas soal Modul ${module.shortTitle}: "${q.prompt}" — Kunci ${q.correctKey}. Mengapa opsi lain salah?`
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-white border border-[#D4DCE6] text-[#1B365D] text-xs font-bold hover:bg-[#EEF2F6]"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Tanya Lecturer AI</span>
                        </button>
                      )}
                    </div>

                    {q.formula && (
                      <div className="text-xs sm:text-sm font-semibold text-[#1B365D] bg-white/80 border border-[#E5E2DA] rounded-lg px-3 py-2">
                        Rumus: {q.formula}
                      </div>
                    )}

                    {q.optionAnalysis && (
                      <ul className="space-y-1 text-xs text-slate-700">
                        {Object.entries(q.optionAnalysis).map(([k, reason]) => (
                          <li key={k}>
                            <strong className="font-mono">{k}:</strong> {reason}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </article>
            );
          })}

          {/* Summary & Finish Bar */}
          <div className="bg-white rounded-2xl border border-[#E5E2DA] p-4 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="text-xs sm:text-sm text-slate-700">
              Progres Modul: <strong className="text-slate-900">{answeredCount}/{questions.length} dijawab</strong>
              {answeredCount > 0 && ` (${correctCount} benar)`}
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={() => {
                  setStep(2);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-white border border-[#E5E2DA] text-slate-700 text-xs sm:text-sm font-bold hover:bg-[#F2F0EA]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Cek Jebakan</span>
              </button>
              <button
                type="button"
                onClick={handleFinishModule}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#1B365D] hover:bg-[#142947] text-white text-xs sm:text-sm font-bold transition"
              >
                <span>
                  {hasNext
                    ? "Tandai Selesai & Lanjut Modul Berikutnya"
                    : "Tandai Selesai & Kembali ke Peta Belajar"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Catatan Pribadi per Modul */}
      {onChangeNote && (
        <section className="bg-white rounded-2xl border border-[#E5E2DA] p-4 shadow-xs space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`note-${module.id}`}
              className="text-xs font-extrabold uppercase tracking-wider text-[#1B365D]"
            >
              Catatan Pribadi Modul Ini
            </label>
            <span className="text-[11px] text-slate-400">
              {note.trim() ? "Tersimpan otomatis" : "Opsional"}
            </span>
          </div>
          <textarea
            id={`note-${module.id}`}
            rows={2}
            value={note}
            onChange={(e) => onChangeNote(e.target.value)}
            placeholder="Tulis inti rumus atau jebakan dengan bahasamu sendiri..."
            className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3 py-2 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-[#1B365D] resize-y"
          />
        </section>
      )}
    </div>
  );
}
