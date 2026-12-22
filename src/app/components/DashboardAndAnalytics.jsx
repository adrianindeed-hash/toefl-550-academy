"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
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
  Calendar,
  BookMarked,
  RefreshCw,
  Award,
  Printer,
  Trash2,
  X,
} from "lucide-react";
import {
  calculateToeflScore,
  analyzeSubTopics,
  exportProgressToJson,
  parseImportedProgress,
  computeDailyActivity,
  estimateRawScoresFromAttempts,
} from "../lib/toeflScoring";
import { SPRINT_5_DAYS } from "../data/sprintModeData";
import { ACADEMIC_VOCAB_DECK } from "../data/vocabBank";
import QuickDiagnosticWidget from "./QuickDiagnosticWidget";

function ScoreGaugeArc({ score, target = 550, darkBg = true }) {
  const min = 310;
  const max = 677;
  const pct = Math.max(0, Math.min(1, (score - min) / (max - min)));
  const targetPct = Math.max(0, Math.min(1, (target - min) / (max - min)));
  const arcLen = 226.2; // pi * 72
  const offset = arcLen * (1 - pct);
  const angleRad = Math.PI * (1 - targetPct);
  const tx = 90 + 72 * Math.cos(angleRad);
  const ty = 90 - 72 * Math.sin(angleRad);
  const met = score >= target;

  return (
    <div className="relative flex flex-col items-center">
      <svg
        viewBox="0 0 180 104"
        className="w-44 h-26 overflow-visible"
        role="img"
        aria-label={`Skor prediksi ${score} dari 677`}
      >
        <path
          d="M 18 90 A 72 72 0 0 1 162 90"
          fill="none"
          stroke={darkBg ? "rgba(255,255,255,0.16)" : "#E5E2DA"}
          strokeWidth="12"
          strokeLinecap="round"
        />
        <motion.path
          d="M 18 90 A 72 72 0 0 1 162 90"
          fill="none"
          stroke={met ? "#34D399" : "#FBBF24"}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={arcLen}
          initial={{ strokeDashoffset: arcLen }}
          animate={{ strokeDashoffset: offset }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
        <circle
          cx={tx}
          cy={ty}
          r="4.5"
          fill="#FFFFFF"
          stroke="#1B365D"
          strokeWidth="2"
        />
      </svg>
      <div className="-mt-11 text-center">
        <p className={`font-display text-4xl font-black tabular-nums tracking-tight ${darkBg ? "text-white" : "text-slate-900"}`}>
          {score}
        </p>
        <p className={`text-[11px] font-bold ${darkBg ? "text-slate-300" : "text-slate-500"}`}>
          Target {target} · Skala 310–677
        </p>
      </div>
    </div>
  );
}

export default function DashboardAndAnalytics({
  viewMode = "learn", // "learn" (Dashboard + Sprint) | "review" (Skor + Analitik + Error Log + Backup)
  attemptHistory = [],
  errorLog = {},
  vocabMastery = {},
  dailyGoal = 10,
  onChangeDailyGoal,
  onRecordAttempt,
  onReviewErrorItem,
  onNavigate,
  onOpenModule,
  onImportFullData,
  onResetProgress,
  completedModulesCount = 0,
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
  const [syncNotice, setSyncNotice] = useState("");
  const [hasCustomizedScore, setHasCustomizedScore] = useState(false);
  const [backupNotice, setBackupNotice] = useState("");
  const [studentName, setStudentName] = useState("");
  const [showReportModal, setShowReportModal] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [hideErrorAnswers, setHideErrorAnswers] = useState(true);
  const [revealedErrorIds, setRevealedErrorIds] = useState({});
  const [referenceDate, setReferenceDate] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) setReferenceDate(new Date());
    });
    return () => {
      cancelled = true;
    };
  }, []);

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

  const dailyActivity = useMemo(
    () => computeDailyActivity(attemptHistory, 7, referenceDate),
    [attemptHistory, referenceDate]
  );

  const estimatedRaw = useMemo(
    () => estimateRawScoresFromAttempts(attemptHistory),
    [attemptHistory]
  );

  const vocabMasteredCount = useMemo(
    () =>
      ACADEMIC_VOCAB_DECK.filter((c) => vocabMastery[c.id] === "hafal").length,
    [vocabMastery]
  );

  const errorEntries = useMemo(() => Object.values(errorLog || {}), [errorLog]);
  const activeErrors = errorEntries.filter((e) => e.status !== "mastered");
  const masteredErrors = errorEntries.filter((e) => e.status === "mastered");

  const sprintDay =
    SPRINT_5_DAYS.find((d) => d.day === activeDay) || SPRINT_5_DAYS[0];

  const weakestTopic = subTopicStats.find((s) => s.accuracy < 85) || null;
  const dailyGoalPct = Math.min(
    100,
    Math.round((dailyActivity.todayCount / Math.max(1, dailyGoal)) * 100)
  );

  const isLowSample = attemptHistory.length > 0 && attemptHistory.length < 10;

  const handleSyncFromPractice = () => {
    if (!estimatedRaw.hasData) return;
    setHasCustomizedScore(true);
    setRawInputs((prev) => ({
      listening:
        estimatedRaw.listening !== null ? estimatedRaw.listening : prev.listening,
      structure:
        estimatedRaw.structure !== null ? estimatedRaw.structure : prev.structure,
      reading:
        estimatedRaw.reading !== null ? estimatedRaw.reading : prev.reading,
    }));
    const parts = [];
    if (estimatedRaw.counts.listening > 0)
      parts.push(`Listening (${estimatedRaw.counts.listening} soal)`);
    if (estimatedRaw.counts.structure > 0)
      parts.push(`Structure (${estimatedRaw.counts.structure} soal)`);
    if (estimatedRaw.counts.reading > 0)
      parts.push(`Reading (${estimatedRaw.counts.reading} soal)`);
    const sampleNote = isLowSample
      ? " (Sampel awal — kerjakan minimal 10 soal lintas section agar prediksi akurat)"
      : "";
    setSyncNotice(`Estimasi diisi dari akurasi latihanmu: ${parts.join(", ")}.${sampleNote}`);
  };

  const handleExport = () => {
    exportProgressToJson(storageKey, {
      attemptHistory,
      errorLog,
      vocabMastery,
      dailyGoal,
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

  // ==================== VIEW 1: BELAJAR (TARGET HARIAN + DIAGNOSTIK + SPRINT 5 HARI) ====================
  if (viewMode === "learn") {
    return (
      <div className="space-y-6">
        {/* Target Harian & Rekomendasi Fokus Hari Ini */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E5E2DA] p-5 shadow-xs space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#1B365D]">
                  Target Latihan Hari Ini
                </span>
                <p className="text-sm font-bold text-slate-900 mt-0.5 font-mono tabular-nums">
                  {dailyActivity.todayCount} / {dailyGoal} soal selesai (
                  {dailyGoalPct}%)
                </p>
              </div>
              {onChangeDailyGoal && (
                <div className="inline-flex items-center gap-1 bg-[#F2F0EA] border border-[#E5E2DA] p-1 rounded-full text-[11px] font-bold">
                  {[10, 20, 30].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => onChangeDailyGoal(g)}
                      className={`px-3 py-1 rounded-full font-mono tabular-nums transition active:scale-95 ${
                        dailyGoal === g
                          ? "bg-[#1B365D] text-white shadow-xs"
                          : "text-slate-700 hover:bg-white"
                      }`}
                    >
                      {g}/hari
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="h-2.5 w-full rounded-full bg-[#EFECE5] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  dailyGoalPct >= 100 ? "bg-emerald-600" : "bg-[#1B365D]"
                }`}
                style={{ width: `${dailyGoalPct}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span>
                {dailyGoalPct >= 100
                  ? "Target harian tercapai. Lanjutkan review Error Log atau Vocab 550+."
                  : weakestTopic
                  ? `Fokus terlemah saat ini: ${weakestTopic.topic} (${weakestTopic.accuracy}%).`
                  : attemptHistory.length >= 5 && subTopicStats.length > 0
                  ? "Semua topik yang sudah dilatih akurasinya kuat (≥85%). Coba tantang diri di Reading Lab atau Simulasi!"
                  : attemptHistory.length > 0
                  ? `Baru ${attemptHistory.length} soal tercatat — selesaikan minimal 5 soal agar analisis area lemahmu muncul akurat.`
                  : "Mulai dari Cek Kesiapan 6 soal di bawah atau drill Written Expression."}
              </span>
              {weakestTopic && onNavigate && (
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(
                      weakestTopic.section.toLowerCase().includes("listen")
                        ? "practice_listening"
                        : weakestTopic.section.toLowerCase().includes("read")
                        ? "practice_vocab"
                        : "practice_we"
                    )
                  }
                  className="font-bold text-[#1B365D] hover:underline whitespace-nowrap"
                >
                  Latih Area Ini →
                </button>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate && onNavigate("practice_vocab")}
            className="text-left bg-white hover:border-[#1B365D]/40 rounded-2xl border border-[#E5E2DA] p-5 shadow-xs flex flex-col justify-between space-y-3 transition"
          >
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-amber-800">
                  <BookMarked className="w-3.5 h-3.5" />
                  Vocab &amp; Idiom 550+
                </span>
                <span className="font-mono tabular-nums text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  {vocabMasteredCount}/{ACADEMIC_VOCAB_DECK.length} Hafal
                </span>
              </div>
              <p className="text-base font-bold text-slate-900">
                30 Kartu Flashcard &amp; Kuis Cepat
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Reading academic verbs, Listening Part A idioms, dan pasangan
                kata jebakan Structure.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1B365D]">
              Buka Deck Flashcard
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>

        {/* Cek Kesiapan Cepat (6 Soal Lintas Section) */}
        <QuickDiagnosticWidget
          onRecordAttempt={onRecordAttempt}
          onNavigate={onNavigate}
          onAskLecturer={onAskLecturer}
        />

        {/* Kurikulum Sprint 5 Hari (Crash Course 550+) */}
        <div className="bg-white rounded-2xl border border-[#E5E2DA] p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 text-amber-700 text-[11px] font-bold uppercase tracking-[0.1em]">
                <Flame className="w-4 h-4" />
                Mode Kebut 5 Hari (Crash Course 550+)
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 mt-0.5">
                Strategi Taktis Khusus Pemburu TOEFL ITP
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate && onNavigate("legacy_modules")}
              className="text-xs font-semibold text-[#1B365D] hover:underline"
            >
              Lihat Silabus Lengkap 18 Modul →
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {SPRINT_5_DAYS.map((item) => {
              const active = activeDay === item.day;
              return (
                <button
                  key={item.day}
                  type="button"
                  onClick={() => setActiveDay(item.day)}
                  className={`relative px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors ${
                    active
                      ? "text-white"
                      : "bg-[#F2F0EA] text-slate-700 hover:bg-[#E8E4DA]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="sprint-day-pill"
                      transition={{ type: "spring", stiffness: 440, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-[#1B365D] shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{item.badge}: {item.section}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
          <motion.div
            key={sprintDay.day}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-display text-lg font-bold text-slate-900">
                {sprintDay.badge} — {sprintDay.title}
              </h4>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#1B365D]/10 text-[#1B365D]">
                {sprintDay.targetScoreTip}
              </span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{sprintDay.summary}</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {sprintDay.rules.map((r, i) => (
                <div
                  key={i}
                  className="bg-white rounded-xl p-4 border border-[#E5E2DA] space-y-1.5"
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
                    className="bg-amber-50/75 border border-amber-200/90 rounded-xl p-3.5 space-y-1"
                  >
                    <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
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

            {sprintDay.targetModules?.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Modul Terkait (Klik untuk Langsung Belajar)
                </p>
                <div className="flex flex-wrap gap-2">
                  {sprintDay.targetModules.map((mod) => (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => onOpenModule && onOpenModule(mod.id)}
                      className="btn-pill-secondary !min-h-[36px] !px-3.5 !py-1.5 text-xs"
                    >
                      <span className="text-[#1B365D] font-mono">{mod.code}</span>
                      <span>· {mod.label}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#1B365D]" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-1">
              <button
                type="button"
                onClick={() => {
                  const target = sprintDay.recommendedAction?.targetTab;
                  if (onNavigate && target) {
                    onNavigate(target);
                  }
                }}
                className="btn-pill-primary text-sm"
              >
                {sprintDay.recommendedAction?.label}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
          </AnimatePresence>
        </div>
      </div>
    );
  }

  // ==================== VIEW 2: REVIEW (SKOR 310–677, ANALITIK, ERROR LOG 2x, BACKUP) ====================
  return (
    <div className="space-y-6">
      {/* Kalkulator Konversi Skor TOEFL ITP (310–677) */}
      <div className="bg-white rounded-2xl border border-[#E5E2DA] p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-[#1B365D] text-[11px] font-bold uppercase tracking-[0.1em]">
              <Calculator className="w-4 h-4" />
              Kalkulator Konversi Resmi TOEFL ITP (310–677)
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 mt-0.5">
              Cek Jarak Skor Menuju Target Kamu
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {estimatedRaw.hasData && (
              <button
                type="button"
                onClick={handleSyncFromPractice}
                className="btn-pill-secondary !min-h-[38px] !px-3.5 !py-1.5 text-xs"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#1B365D]" />
                <span>Isi dari Akurasi Latihan</span>
              </button>
            )}

            <div className="inline-flex items-center gap-1.5 bg-[#F2F0EA] border border-[#E5E2DA] p-1 rounded-full text-xs font-bold">
              <Target className="w-4 h-4 ml-2 text-[#1B365D]" />
              {[500, 550, 600].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTargetScore(t)}
                  className={`px-3.5 py-1.5 rounded-full font-mono tabular-nums transition active:scale-95 ${
                    targetScore === t
                      ? "bg-[#1B365D] text-white shadow-xs"
                      : "text-slate-700 hover:bg-white/70"
                  }`}
                >
                  Target {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {!estimatedRaw.hasData && !hasCustomizedScore && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-950">
            <div className="space-y-0.5">
              <p className="font-bold">
                Contoh Simulasi Slider (Belum Ada Data Latihan)
              </p>
              <p className="text-amber-900">
                Angka 520 di bawah masih berupa contoh awal, bukan skor aslimu. Kerjakan Tes Cepat 6 Soal atau geser slider manual untuk menghitung targetmu.
              </p>
            </div>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate("sprint")}
                className="btn-pill-primary !min-h-[38px] !px-4 !py-1.5 text-xs shrink-0"
              >
                Mulai Tes Cepat 6 Soal
              </button>
            )}
          </div>
        )}

        {syncNotice && (
          <p className="text-xs font-semibold text-[#1B365D] bg-[#EEF2F6] border border-[#D4DCE6] rounded-xl px-3.5 py-2">
            {syncNotice}
          </p>
        )}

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
                color: "accent-[#1B365D]",
              },
              {
                key: "structure",
                label: "Section 2: Structure & Written Expression",
                max: 40,
                scaled: scoreReport.scaled.structure,
                gap: scoreReport.gaps.structure,
                color: "accent-[#1B365D]",
              },
              {
                key: "reading",
                label: "Section 3: Reading Comprehension",
                max: 50,
                scaled: scoreReport.scaled.reading,
                gap: scoreReport.gaps.reading,
                color: "accent-emerald-700",
              },
            ].map((sec) => (
              <div
                key={sec.key}
                className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E5E2DA] space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-bold text-slate-800">{sec.label}</span>
                  <span className="font-semibold text-slate-700 font-mono tabular-nums">
                    Benar {rawInputs[sec.key]}/{sec.max} → Skor{" "}
                    <strong className="text-[#1B365D]">{sec.scaled}</strong>
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={sec.max}
                  value={rawInputs[sec.key]}
                  onChange={(e) => {
                    setSyncNotice("");
                    setHasCustomizedScore(true);
                    setRawInputs((prev) => ({
                      ...prev,
                      [sec.key]: Number(e.target.value),
                    }));
                  }}
                  className={`w-full ${sec.color}`}
                />
                <p className="text-xs text-slate-600">
                  {sec.gap.needMore === 0 ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      Sudah aman di atas patokan target {targetScore}.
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

          {/* Kartu Skor Total dengan SVG Score Gauge */}
          <div className="rounded-2xl bg-[#162B4D] border border-[#233E68] text-white p-6 flex flex-col justify-between space-y-4">
            <div className="text-center space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-amber-300">
                {!estimatedRaw.hasData && !hasCustomizedScore
                  ? "Contoh Simulasi (Slider)"
                  : "Estimasi Skor TOEFL ITP"}
              </p>
              <ScoreGaugeArc score={scoreReport.totalScore} target={targetScore} darkBg />
              <p className="text-xs text-slate-300 pt-1">{scoreReport.cefr}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-white/[0.08] border border-white/12 text-xs leading-relaxed">
              {isLowSample && hasCustomizedScore ? (
                <span className="text-amber-200">
                  Sampel masih kecil ({attemptHistory.length} soal). Kerjakan minimal 10 soal atau Mini ITP 35 soal untuk memvalidasi skor target {targetScore}.
                </span>
              ) : scoreReport.isTargetMet ? (
                <span className="text-emerald-300 font-semibold inline-flex items-start gap-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Target {targetScore} sudah tercapai. Pertahankan stabilitas
                    dengan melunasi Error Log.
                  </span>
                </span>
              ) : (
                <span>
                  Kurang{" "}
                  <strong className="text-amber-300 font-mono tabular-nums">
                    +{scoreReport.pointsNeeded} poin
                  </strong>{" "}
                  lagi untuk menembus target {targetScore}. Fokus dongkrak
                  section yang gap-nya paling kecil dulu.
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Aktivitas Belajar 7 Hari Terakhir & Penguasaan Vocab 550+ */}
      <div className="bg-white rounded-2xl border border-[#E5E2DA] p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#1B365D]" />
            <h3 className="text-lg font-bold tracking-tight text-slate-900">
              Konsistensi Latihan 7 Hari Terakhir
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums">
            <span className="px-2.5 py-1 rounded-lg bg-[#F2F0EA] text-slate-700 font-bold">
              Hari ini: {dailyActivity.todayCount}/{dailyGoal} soal
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold">
              Vocab 550+: {vocabMasteredCount}/{ACADEMIC_VOCAB_DECK.length} Hafal
            </span>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 pt-2">
          {dailyActivity.days.map((d) => {
            const barPct =
              d.total === 0
                ? 0
                : Math.max(14, Math.round((d.total / dailyActivity.maxTotal) * 100));
            return (
              <div
                key={d.dateKey}
                className="flex flex-col items-center gap-1.5"
              >
                <span className="text-[11px] font-mono tabular-nums font-bold text-slate-600">
                  {d.total}
                </span>
                <div className="w-full h-16 sm:h-20 rounded-xl bg-[#F4F2EC] border border-[#E5E2DA] flex items-end p-1">
                  <div
                    className={`w-full rounded-lg transition-all duration-300 ${
                      d.isToday
                        ? "bg-[#1B365D]"
                        : d.total > 0
                        ? "bg-emerald-600/80"
                        : "bg-transparent"
                    }`}
                    style={{ height: `${barPct}%` }}
                  />
                </div>
                <span
                  className={`text-[11px] font-semibold ${
                    d.isToday ? "text-[#1B365D] font-bold" : "text-slate-500"
                  }`}
                >
                  {d.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Analitik Kelemahan per Sub-Topik */}
      <div className="bg-white rounded-2xl border border-[#E5E2DA] p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-[#1B365D]" />
          <h3 className="text-lg font-bold tracking-tight text-slate-900">
            Analitik Akurasi per Sub-Topik (Terlemah di Atas)
          </h3>
        </div>

        {subTopicStats.length === 0 ? (
          <div className="p-6 rounded-xl bg-[#F8F7F4] border border-dashed border-[#D6D1C4] text-center text-sm text-slate-500">
            Belum ada data latihan. Kerjakan beberapa soal di tab{" "}
            <strong>Latihan (Listening Studio / Written Expression)</strong>{" "}
            agar grafik kebocoran skormu muncul otomatis di sini.
          </div>
        ) : (
          <div className="space-y-3">
            {subTopicStats.map((row) => {
              const barColor =
                row.status === "kuat"
                  ? "bg-emerald-600"
                  : row.status === "cukup"
                  ? "bg-amber-500"
                  : "bg-rose-600";
              return (
                <div key={`${row.section}-${row.topic}`} className="space-y-1">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="font-semibold text-slate-800">
                      [{row.section}] {row.topic}
                    </span>
                    <span className="font-bold font-mono tabular-nums text-slate-700">
                      {row.accuracy}% ({row.correct}/{row.total})
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-[#EFECE5] overflow-hidden">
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
      <div className="bg-white rounded-2xl border border-[#E5E2DA] p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-rose-700 text-[11px] font-bold uppercase tracking-[0.1em]">
              <ShieldCheck className="w-4 h-4" />
              Error Log · Aturan Lulus 2x Benar Berturut-Turut
            </div>
            <h3 className="text-lg font-bold tracking-tight text-slate-900 mt-0.5">
              Aktif: <span className="font-mono tabular-nums">{activeErrors.length}</span> soal · Lulus:{" "}
              <span className="font-mono tabular-nums">{masteredErrors.length}</span> soal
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
                  ? "bg-[#1B365D]/10 text-[#1B365D] border-[#1B365D]/30"
                  : "bg-[#F2F0EA] text-slate-700 border-[#E5E2DA]"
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
          <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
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
                  className="p-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#1B365D]">
                      {errItem.section} · {errItem.topic}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold font-mono tabular-nums bg-amber-100 text-amber-800">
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
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-[#1B365D]/5 text-[#1B365D] border border-[#E5E2DA] text-xs font-bold"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Coba Jawab Dulu → Buka Kunci &amp; Pembahasan</span>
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
                          Sudah Paham &amp; Benar (+1 Streak)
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
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#1B365D] hover:bg-[#142947] text-white text-xs font-semibold"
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

      {/* Kartu Skor Prediksi & Sertifikat Latihan V2 */}
      <div className="bg-white rounded-2xl border border-[#E5E2DA] p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#1B365D]">
              <Award className="w-4 h-4 text-amber-600" />
              <span>Kartu Skor Prediksi &amp; Sertifikat Latihan</span>
            </div>
            <p className="text-xs text-slate-600">
              Cetak atau simpan sebagai PDF progres belajar kamu ({completedModulesCount}/18 Modul · Skor Simulasi {scoreReport.totalScore}).
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowReportModal(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#1B365D] hover:bg-[#142947] text-white text-xs sm:text-sm font-bold transition shrink-0"
          >
            <Printer className="w-4 h-4" />
            <span>Buka &amp; Cetak Score Report</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
          <div className="rounded-xl bg-[#FAF9F6] border border-[#E5E2DA] p-3">
            <div className="text-[11px] text-slate-500 font-semibold">Total Prediksi</div>
            <div className="text-xl font-black text-[#1B365D] font-mono tabular-nums">
              {scoreReport.totalScore}
            </div>
          </div>
          <div className="rounded-xl bg-[#FAF9F6] border border-[#E5E2DA] p-3">
            <div className="text-[11px] text-slate-500 font-semibold">Listening</div>
            <div className="text-xl font-bold text-slate-900 font-mono tabular-nums">
              {scoreReport.scaled.listening}
            </div>
          </div>
          <div className="rounded-xl bg-[#FAF9F6] border border-[#E5E2DA] p-3">
            <div className="text-[11px] text-slate-500 font-semibold">Structure</div>
            <div className="text-xl font-bold text-slate-900 font-mono tabular-nums">
              {scoreReport.scaled.structure}
            </div>
          </div>
          <div className="rounded-xl bg-[#FAF9F6] border border-[#E5E2DA] p-3">
            <div className="text-[11px] text-slate-500 font-semibold">Reading</div>
            <div className="text-xl font-bold text-slate-900 font-mono tabular-nums">
              {scoreReport.scaled.reading}
            </div>
          </div>
        </div>
      </div>

      {/* Export / Import Progres & Reset Aman */}
      <div className="bg-white rounded-2xl border border-[#E5E2DA] p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">
              Backup &amp; Pindah Perangkat (Export / Import JSON)
            </h3>
            <p className="text-xs text-slate-600">
              Simpan riwayat latihan &amp; Error Log ke file{" "}
              <code className="px-1 py-0.5 rounded bg-[#EFECE5] font-mono text-xs">.json</code>{" "}
              agar aman saat pindah dari laptop ke HP.
            </p>
            {backupNotice && (
              <p className="text-xs font-semibold text-[#1B365D] flex items-center gap-1 pt-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {backupNotice}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] rounded-xl bg-[#162B4D] hover:bg-[#142947] text-white text-xs font-semibold"
            >
              <Download className="w-4 h-4" />
              Export .JSON
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] rounded-xl bg-[#F2F0EA] hover:bg-[#E8E4DA] text-[#1B365D] border border-[#E5E2DA] text-xs font-semibold"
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

        {onResetProgress && (
          <div className="pt-4 border-t border-[#E5E2DA] flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              Ingin mulai ulang dari nol? Hapus seluruh riwayat latihan, Error Log, dan progres 18 modul di perangkat ini.
            </p>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-bold transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Reset Progres</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                    setBackupNotice("Seluruh progres latihan berhasil direset.");
                  }}
                  className="px-3.5 py-2 min-h-[40px] rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition"
                >
                  Ya, Hapus Semua
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3.5 py-2 min-h-[40px] rounded-xl bg-[#F2F0EA] hover:bg-[#E8E4DA] text-slate-700 text-xs font-bold transition"
                >
                  Batal
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal Score Report Cetak PDF */}
      {showReportModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowReportModal(false)}
        >
          <div
            className="bg-white w-full max-w-xl rounded-3xl border border-[#E5E2DA] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#1B365D] px-5 py-3.5 text-white flex items-center justify-between print:hidden">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-300" />
                <span className="text-sm font-extrabold">Score Report Simulasi TOEFL 550 Academy</span>
              </div>
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className="p-2 min-h-[36px] min-w-[36px] rounded-lg bg-white/10 hover:bg-white/20 text-white"
                aria-label="Tutup Score Report"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div className="p-5 sm:p-6 rounded-2xl border-2 border-[#1B365D]/20 bg-[#FAF9F6] text-center space-y-3">
                <div className="text-[11px] font-extrabold uppercase tracking-widest text-[#1B365D]">
                  TOEFL 550 Academy • Score Report Latihan
                </div>
                <div className="text-xl sm:text-2xl font-black text-slate-900 border-b border-[#E5E2DA] pb-2 max-w-sm mx-auto">
                  {studentName.trim() || "Peserta Latihan 550+"}
                </div>
                <div className="py-1">
                  <ScoreGaugeArc score={scoreReport.totalScore} target={targetScore} darkBg={false} />
                </div>
                <div className="grid grid-cols-3 gap-2 pt-2 text-xs">
                  <div className="rounded-xl bg-white border border-[#E5E2DA] p-2">
                    <div className="text-slate-500">Listening</div>
                    <div className="font-extrabold text-slate-900 font-mono">
                      {scoreReport.scaled.listening}
                    </div>
                  </div>
                  <div className="rounded-xl bg-white border border-[#E5E2DA] p-2">
                    <div className="text-slate-500">Structure</div>
                    <div className="font-extrabold text-slate-900 font-mono">
                      {scoreReport.scaled.structure}
                    </div>
                  </div>
                  <div className="rounded-xl bg-white border border-[#E5E2DA] p-2">
                    <div className="text-slate-500">Reading</div>
                    <div className="font-extrabold text-slate-900 font-mono">
                      {scoreReport.scaled.reading}
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 pt-1">
                  Kurikulum: {completedModulesCount}/18 Modul Tuntas · Catatan: Score Report simulasi latihan (bukan sertifikat resmi ETS).
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 print:hidden">
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Ketik nama lengkap untuk laporan..."
                  className="flex-1 px-3.5 py-2.5 min-h-[42px] rounded-xl border border-[#E5E2DA] text-xs sm:text-sm focus:outline-none focus:border-[#1B365D]"
                />
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#1B365D] hover:bg-[#142947] text-white text-xs sm:text-sm font-bold shrink-0"
                >
                  <Printer className="w-4 h-4" />
                  <span>Cetak / Simpan PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
