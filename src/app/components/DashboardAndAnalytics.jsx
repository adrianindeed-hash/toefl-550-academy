"use client";

import React, { useState, useMemo, useRef } from "react";
import {
  Compass,
  Flame,
  Calculator,
  BarChart3,
  ShieldCheck,
  Download,
  Upload,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Target,
  AlertCircle,
  Eye,
  EyeOff,
  Sparkles,
} from "lucide-react";
import {
  calculateToeflScore,
  analyzeSubTopics,
  exportProgressToJson,
  parseImportedProgress,
} from "../lib/toeflScoring";
import { SPRINT_5_DAYS } from "../data/sprintModeData";

export default function DashboardAndAnalytics({
  viewMode = "learn", // "learn" (Dashboard + Sprint) | "review" (Skor + Analitik + Error Log + Backup)
  attemptHistory = [],
  errorLog = {},
  onReviewErrorItem,
  onNavigate,
  onImportFullData,
  onAskLecturer,
  storageKey = "toefl_550_v2_progress",
}) {
  const [activeDay, setActiveDay] = useState(1);
  const [targetScore, setTargetScore] = useState(550);
  const [rawInputs, setRawInputs] = useState({
    listening: 33,
    structure: 28,
    reading: 35,
  });
  const [backupNotice, setBackupNotice] = useState("");
  const [hideErrorAnswers, setHideErrorAnswers] = useState(true);
  const [revealedErrorIds, setRevealedErrorIds] = useState({});
  const fileInputRef = useRef(null);

  const scoreReport = useMemo(
    () =>
      calculateToeflScore({
        listeningRaw: rawInputs.listening,
        structureRaw: rawInputs.structure,
        readingRaw: rawInputs.reading,
        targetTotal: targetScore,
      }),
    [rawInputs, targetScore]
  );

  const subTopicStats = useMemo(
    () => analyzeSubTopics(attemptHistory),
    [attemptHistory]
  );

  const errorEntries = useMemo(() => Object.values(errorLog || {}), [errorLog]);
  const activeErrors = errorEntries.filter((e) => e.status !== "mastered");
  const masteredErrors = errorEntries.filter((e) => e.status === "mastered");

  const sprintDay =
    SPRINT_5_DAYS.find((d) => d.day === activeDay) || SPRINT_5_DAYS[0];

  const handleExport = () => {
    exportProgressToJson(storageKey, {
      attemptHistory,
      errorLog,
      rawInputs,
      targetScore,
    });
    setBackupNotice("File backup .json berhasil diunduh!");
  };

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data = await parseImportedProgress(file);
      if (onImportFullData) onImportFullData(data);
      if (data.rawInputs) setRawInputs(data.rawInputs);
      if (data.targetScore) setTargetScore(data.targetScore);
      setBackupNotice("Progres belajar & Error Log berhasil dipulihkan!");
    } catch (err) {
      setBackupNotice(err.message);
    } finally {
      e.target.value = "";
    }
  };

  // ==================== VIEW 1: BELAJAR (MULAI DARI SINI + SPRINT 5 HARI) ====================
  if (viewMode === "learn") {
    return (
      <div className="space-y-6">
        {/* Alur "Mulai dari Sini" */}
        <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-lg space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/25 text-indigo-200 mb-2">
                <Compass className="w-3.5 h-3.5" />
                Panduan Mulai dari Sini
              </span>
              <h2 className="text-2xl font-bold">
                3 Langkah Terarah Menuju Skor 550+
              </h2>
            </div>
            <div className="text-right text-xs text-indigo-200">
              <p>Total Latihan Tercatat: {attemptHistory.length} soal</p>
              <p>Error Log Aktif: {activeErrors.length} soal</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <button
              onClick={() => onNavigate && onNavigate("practice_we")}
              className="text-left p-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 transition space-y-1.5"
            >
              <span className="text-xs font-bold text-indigo-300">
                STEP 1 · CEK POLA
              </span>
              <p className="font-bold text-base">
                Drill Written Expression A–D
              </p>
              <p className="text-xs text-slate-300">
                Latih 4 penyakit utama Structure Part B dengan garis bawah asli
                ETS.
              </p>
            </button>

            <button
              onClick={() => onNavigate && onNavigate("practice_listening")}
              className="text-left p-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 transition space-y-1.5"
            >
              <span className="text-xs font-bold text-sky-300">
                STEP 2 · LATIH TELINGA
              </span>
              <p className="font-bold text-base">
                Listening Studio (1x Play)
              </p>
              <p className="text-xs text-slate-300">
                Part A, B, dan C dengan fase Curi Start 6 detik + Peta Parafrase.
              </p>
            </button>

            <button
              onClick={() => onNavigate && onNavigate("review")}
              className="text-left p-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 transition space-y-1.5"
            >
              <span className="text-xs font-bold text-emerald-300">
                STEP 3 · TUTUP KEBOCORAN
              </span>
              <p className="font-bold text-base">
                Cek Skor 310–677 & Error Log
              </p>
              <p className="text-xs text-slate-300">
                Pantau kelemahan per sub-topik dan luluskan Error Log (2x benar).
              </p>
            </button>
          </div>
        </div>

        {/* Kurikulum Sprint 5 Hari (Crash Course 550+) */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 text-amber-600 text-xs font-bold uppercase">
                <Flame className="w-4 h-4" />
                Mode Kebut 5 Hari (Crash Course 550+)
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                Strategi Taktis Khusus Pemburu TOEFL ITP
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate && onNavigate("legacy_modules")}
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              Lihat Silabus Lengkap 18 Modul →
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {SPRINT_5_DAYS.map((item) => (
              <button
                key={item.day}
                onClick={() => setActiveDay(item.day)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
                  activeDay === item.day
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {item.badge}: {item.section}
              </button>
            ))}
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-lg font-bold text-slate-900">
                {sprintDay.badge} — {sprintDay.title}
              </h4>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800">
                {sprintDay.targetScoreTip}
              </span>
            </div>
            <p className="text-sm text-slate-600">{sprintDay.summary}</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {sprintDay.rules.map((r, i) => (
                <div
                  key={i}
                  className="bg-white rounded-2xl p-4 border border-slate-200 space-y-1.5"
                >
                  <p className="font-bold text-sm text-slate-900">
                    {r.heading}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {r.detail}
                  </p>
                </div>
              ))}
            </div>

            {sprintDay.quickCompare?.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {sprintDay.quickCompare.map((c, i) => (
                  <div
                    key={i}
                    className="bg-amber-50/80 border border-amber-200 rounded-xl p-3.5 space-y-1"
                  >
                    <p className="text-[11px] font-bold uppercase text-amber-800">
                      {c.label}
                    </p>
                    <p className="text-sm font-semibold text-slate-900">
                      {c.example}
                    </p>
                    <p className="text-xs text-slate-600">{c.note}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-1">
              <button
                onClick={() => {
                const target = sprintDay.recommendedAction?.targetTab;
                if (onNavigate && target) {
                onNavigate(target);
                }
              }}

                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition"
              >
                {sprintDay.recommendedAction?.label}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== VIEW 2: REVIEW (SKOR 310–677, ANALITIK, ERROR LOG 2x, BACKUP) ====================
  return (
    <div className="space-y-6">
      {/* Kalkulator Konversi Skor TOEFL ITP (310–677) */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-indigo-600 text-xs font-bold uppercase">
              <Calculator className="w-4 h-4" />
              Kalkulator Konversi Resmi TOEFL ITP (310–677)
            </div>
            <h3 className="text-xl font-bold text-slate-900">
              Cek Jarak Skor Menuju Target Kamu
            </h3>
          </div>

          <div className="inline-flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold">
            <Target className="w-4 h-4 ml-2 text-indigo-600" />
            {[500, 550, 600].map((t) => (
              <button
                key={t}
                onClick={() => setTargetScore(t)}
                className={`px-3 py-1.5 rounded-lg transition ${
                  targetScore === t
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600"
                }`}
              >
                Target {t}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Sliders Raw Score */}
          <div className="lg:col-span-2 space-y-4">
            {[
              {
                key: "listening",
                label: "Section 1: Listening Comprehension",
                max: 50,
                scaled: scoreReport.scaled.listening,
                gap: scoreReport.gaps.listening,
                color: "accent-blue-600",
              },
              {
                key: "structure",
                label: "Section 2: Structure & Written Expression",
                max: 40,
                scaled: scoreReport.scaled.structure,
                gap: scoreReport.gaps.structure,
                color: "accent-indigo-600",
              },
              {
                key: "reading",
                label: "Section 3: Reading Comprehension",
                max: 50,
                scaled: scoreReport.scaled.reading,
                gap: scoreReport.gaps.reading,
                color: "accent-emerald-600",
              },
            ].map((sec) => (
              <div
                key={sec.key}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-bold text-slate-800">{sec.label}</span>
                  <span className="font-semibold text-slate-700">
                    Benar {rawInputs[sec.key]}/{sec.max} → Skor Skala{" "}
                    <strong className="text-indigo-700">{sec.scaled}</strong>
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={sec.max}
                  value={rawInputs[sec.key]}
                  onChange={(e) =>
                    setRawInputs((prev) => ({
                      ...prev,
                      [sec.key]: Number(e.target.value),
                    }))
                  }
                  className={`w-full ${sec.color}`}
                />
                <p className="text-xs text-slate-600">
                  {sec.gap.needMore === 0 ? (
                    <span className="text-emerald-700 font-semibold">
                      ✅ Sudah aman di atas patokan target {targetScore}!
                    </span>
                  ) : (
                    <span>
                      Butuh <strong>+{sec.gap.needMore} jawaban benar</strong>{" "}
                      lagi (minimal {sec.gap.targetRaw}/{sec.max}) agar seimbang
                      di target {targetScore}.
                    </span>
                  )}
                </p>
              </div>
            ))}
          </div>

          {/* Kartu Skor Total */}
          <div className="rounded-3xl bg-slate-900 text-white p-6 flex flex-col justify-between space-y-4">
            <div>
              <p className="text-xs font-bold uppercase text-indigo-300">
                Estimasi Skor TOEFL ITP
              </p>
              <p className="text-5xl font-black tracking-tight mt-2">
                {scoreReport.totalScore}
              </p>
              <p className="text-xs text-slate-300 mt-1">{scoreReport.cefr}</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/10 border border-white/15 text-xs leading-relaxed">
              {scoreReport.isTargetMet ? (
                <span className="text-emerald-300 font-semibold">
                  🎉 Target {targetScore} sudah tercapai! Pertahankan stabilitas
                  dengan melunasi Error Log.
                </span>
              ) : (
                <span>
                  Kurang{" "}
                  <strong className="text-amber-300">
                    +{scoreReport.pointsNeeded} poin
                  </strong>{" "}
                  lagi untuk menembus target {targetScore}. Fokus dongkrak
                  section yang gap-nya paling kecil dulu!
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Analitik Kelemahan per Sub-Topik */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-indigo-600" />
          <h3 className="text-lg font-bold text-slate-900">
            Analitik Akurasi per Sub-Topik (Terlemah di Atas)
          </h3>
        </div>

        {subTopicStats.length === 0 ? (
          <div className="p-6 rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-center text-sm text-slate-500">
            Belum ada data latihan. Kerjakan beberapa soal di tab{" "}
            <strong>Latihan (Listening Studio / Written Expression)</strong>{" "}
            agar grafik kebocoran skormu muncul otomatis di sini.
          </div>
        ) : (
          <div className="space-y-3">
            {subTopicStats.map((row) => {
              const barColor =
                row.status === "kuat"
                  ? "bg-emerald-500"
                  : row.status === "cukup"
                  ? "bg-amber-500"
                  : "bg-rose-500";
              return (
                <div key={`${row.section}-${row.topic}`} className="space-y-1">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="font-semibold text-slate-800">
                      [{row.section}] {row.topic}
                    </span>
                    <span className="font-bold text-slate-700">
                      {row.accuracy}% ({row.correct}/{row.total})
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${barColor}`}
                      style={{ width: `${row.accuracy}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Error Log dengan Sistem Lulus 2x Benar Berturut-Turut */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-rose-600 text-xs font-bold uppercase">
              <ShieldCheck className="w-4 h-4" />
              Error Log · Aturan Lulus 2x Benar Berturut-Turut
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              Aktif: {activeErrors.length} soal · Lulus: {masteredErrors.length}{" "}
              soal
            </h3>
          </div>
          {activeErrors.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setHideErrorAnswers((prev) => !prev);
                setRevealedErrorIds({});
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                hideErrorAnswers
                  ? "bg-indigo-50 text-indigo-800 border-indigo-200"
                  : "bg-slate-100 text-slate-700 border-slate-200"
              }`}
            >
              {hideErrorAnswers ? (
                <EyeOff className="w-3.5 h-3.5" />
              ) : (
                <Eye className="w-3.5 h-3.5" />
              )}
              <span>
                {hideErrorAnswers
                  ? "Mode Latih Ulang: Kunci Tertutup"
                  : "Mode Review: Kunci Terbuka"}
              </span>
            </button>
          )}
        </div>

        {activeErrors.length === 0 ? (
          <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
            Tidak ada tunggakan Error Log aktif. Soal yang salah saat latihan
            akan otomatis masuk ke sini sampai kamu berhasil menjawabnya benar{" "}
            <strong>2 kali berturut-turut</strong>.
          </div>
        ) : (
          <div className="space-y-3">
            {activeErrors.map((errItem) => {
              const isRevealed = !hideErrorAnswers || Boolean(revealedErrorIds[errItem.id]);
              return (
                <div
                  key={errItem.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-indigo-700">
                      {errItem.section} · {errItem.topic}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                      Progres Lulus: {errItem.consecutiveCorrect || 0} / 2 benar
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-900">
                    {errItem.prompt}
                  </p>

                  {isRevealed ? (
                    <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-2.5">
                      <strong>Kunci:</strong> {errItem.correctAnswer} —{" "}
                      {errItem.explanation}
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedErrorIds((prev) => ({ ...prev, [errItem.id]: true }))
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Coba Jawab Dulu → Buka Kunci & Pembahasan</span>
                    </button>
                  )}

                  <div className="flex flex-wrap gap-2 pt-1">
                    {onReviewErrorItem && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            onReviewErrorItem(errItem, true);
                            setRevealedErrorIds((prev) => ({ ...prev, [errItem.id]: false }));
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Sudah Paham & Benar (+1 Streak)
                        </button>
                        <button
                          type="button"
                          onClick={() => onReviewErrorItem(errItem, false)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-semibold"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Masih Ragu (Reset 0/2)
                        </button>
                      </>
                    )}
                    {onAskLecturer && (
                      <button
                        type="button"
                        onClick={() =>
                          onAskLecturer(
                            `Bedah soal ${errItem.section} (${errItem.topic}) ini dong: "${errItem.prompt}". Kenapa jawabannya "${errItem.correctAnswer}" dan apa jebakan utamanya?`
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Bedah Bareng Lecturer AI
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Export / Import Progres 1 Klik */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900">
            Backup & Pindah Perangkat (Export / Import JSON)
          </h3>
          <p className="text-xs text-slate-600">
            Simpan riwayat latihan & Error Log ke file `.json` agar aman saat
            pindah dari laptop ke HP.
          </p>
          {backupNotice && (
            <p className="text-xs font-semibold text-indigo-700 flex items-center gap-1 pt-1">
              <AlertCircle className="w-3.5 h-3.5" />
              {backupNotice}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
          >
            <Download className="w-4 h-4" />
            Export .JSON
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold"
          >
            <Upload className="w-4 h-4" />
            Import .JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImport}
            className="hidden"
          />
        </div>
      </div>
    </div>
  );
}
