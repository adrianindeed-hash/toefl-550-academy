"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  BookOpen,
  Headphones,
  BarChart3,
  Bot,
  PenTool,
  Layers,
  Flame,
  FileText,
  MessageSquare,
  BookMarked,
  Sun,
  Moon,
  Volume2,
  VolumeX,
} from "lucide-react";
import DashboardAndAnalytics from "./components/DashboardAndAnalytics";
import ListeningStudioPlayer from "./components/ListeningStudioPlayer";
import WrittenExpressionCard from "./components/WrittenExpressionCard";
import ReadingLabCard from "./components/ReadingLabCard";
import VocabFlashcardDeck from "./components/VocabFlashcardDeck";
import AiTutorPanel from "./components/AiTutorPanel";
import CurriculumHub from "./components/CurriculumHub";
import FormulaSheetModal from "./components/FormulaSheetModal";
import CelebrationToast from "./components/CelebrationToast";
import LegacyAcademy from "./LegacyAcademy";
import { playCelebrateFanfare } from "./lib/soundFx";
import {
  updateErrorLogMastery,
  computeUpdatedDailyStreak,
  estimateRawScoresFromAttempts,
  calculateToeflScore,
  V2_STORAGE_KEY,
  LEGACY_STORAGE_KEY,
} from "./lib/toeflScoring";
import { LECTURER_NAME } from "@/lib/lecturerAI";

const STORAGE_KEY = V2_STORAGE_KEY;

export default function UnifiedAcademyPage() {
  const [mainTab, setMainTab] = useState("learn"); // "learn" | "practice" | "review" | "tutor"
  const [learnSub, setLearnSub] = useState("modules"); // "modules" | "sprint"
  const [practiceSub, setPracticeSub] = useState("listening"); // "listening" | "we" | "vocab" | "full"

  const [attemptHistory, setAttemptHistory] = useState([]);
  const [errorLog, setErrorLog] = useState({});
  const [vocabMastery, setVocabMastery] = useState({});
  const [moduleProgress, setModuleProgress] = useState({});
  const [moduleNotes, setModuleNotes] = useState({});
  const [lastModuleId, setLastModuleId] = useState(null);
  const [requestedModuleId, setRequestedModuleId] = useState(null);
  const [dailyGoal, setDailyGoal] = useState(10);
  const [dailyStreak, setDailyStreak] = useState(1);
  const [lastActiveDate, setLastActiveDate] = useState(null);
  const [hydrated, setHydrated] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pendingTutorPrompt, setPendingTutorPrompt] = useState(null);
  const [theme, setTheme] = useState("light");
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [formulaOpen, setFormulaOpen] = useState(false);
  const [moduleFocused, setModuleFocused] = useState(false);
  const [celebration, setCelebration] = useState(null);

  // Load aman dari localStorage (bebas hydration & react-hooks/set-state-in-effect error)
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed.attemptHistory)) {
            setAttemptHistory(parsed.attemptHistory);
          }
          if (parsed.errorLog && typeof parsed.errorLog === "object") {
            setErrorLog(parsed.errorLog);
          }
          if (parsed.vocabMastery && typeof parsed.vocabMastery === "object") {
            setVocabMastery(parsed.vocabMastery);
          }
          if (parsed.moduleProgress && typeof parsed.moduleProgress === "object") {
            setModuleProgress(parsed.moduleProgress);
          }
          if (parsed.moduleNotes && typeof parsed.moduleNotes === "object") {
            setModuleNotes(parsed.moduleNotes);
          }
          if (typeof parsed.lastModuleId === "string") {
            setLastModuleId(parsed.lastModuleId);
          }
          if (typeof parsed.dailyGoal === "number" && parsed.dailyGoal >= 5) {
            setDailyGoal(parsed.dailyGoal);
          }
          const updated = computeUpdatedDailyStreak(
            parsed.dailyStreak,
            parsed.lastActiveDate
          );
          setDailyStreak(updated.streakCount);
          setLastActiveDate(updated.lastActiveDate);
        } else {
          const initial = computeUpdatedDailyStreak(0, null);
          setDailyStreak(initial.streakCount);
          setLastActiveDate(initial.lastActiveDate);
        }
      } catch {
        // Abaikan jika storage korup
      } finally {
        if (!cancelled) setHydrated(true);
      }
      try {
        const savedTheme = window.localStorage.getItem("toefl550_theme");
        if (savedTheme === "dark" || savedTheme === "light") {
          setTheme(savedTheme);
        }
        const savedSfx = window.localStorage.getItem("toefl550_sfx");
        if (savedSfx === "false") setSfxEnabled(false);
      } catch {
        // Ignore preference read errors
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Auto-save progres
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          attemptHistory,
          errorLog,
          vocabMastery,
          moduleProgress,
          moduleNotes,
          lastModuleId,
          dailyGoal,
          dailyStreak,
          lastActiveDate,
        })
      );
    } catch {
      // Abaikan jika kuota penuh
    }
  }, [
    attemptHistory,
    errorLog,
    vocabMastery,
    moduleProgress,
    moduleNotes,
    lastModuleId,
    dailyGoal,
    dailyStreak,
    lastActiveDate,
    hydrated,
  ]);

  // Sinkron tema & SFX
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.dataset.theme = theme;
    }
    if (!hydrated) return;
    try {
      window.localStorage.setItem("toefl550_theme", theme);
      window.localStorage.setItem("toefl550_sfx", String(sfxEnabled));
    } catch {
      // Ignore preference save errors
    }
  }, [theme, sfxEnabled, hydrated]);

  useEffect(() => {
    if (!celebration) return;
    const t = setTimeout(() => setCelebration(null), 4000);
    return () => clearTimeout(t);
  }, [celebration]);

  const touchDailyStreak = useCallback(() => {
    setLastActiveDate((prevDate) => {
      let nextDate = prevDate;
      setDailyStreak((prevStreak) => {
        const updated = computeUpdatedDailyStreak(prevStreak, prevDate);
        nextDate = updated.lastActiveDate;
        return updated.streakCount;
      });
      return nextDate;
    });
  }, []);

  const handleRecordAttempt = useCallback(
    (meta) => {
      setAttemptHistory((prev) => [
        ...prev,
        {
          id: meta.id,
          section: meta.section,
          topic: meta.topic,
          isCorrect: meta.isCorrect,
          timestamp: new Date().toISOString(),
        },
      ]);
      setErrorLog((prev) => updateErrorLogMastery(prev, meta, meta.isCorrect));
      touchDailyStreak();
    },
    [touchDailyStreak]
  );

  const handleReviewErrorItem = useCallback(
    (errItem, isCorrect) => {
      setErrorLog((prev) => updateErrorLogMastery(prev, errItem, isCorrect));
      touchDailyStreak();
    },
    [touchDailyStreak]
  );

  const handleUpdateVocabMastery = useCallback(
    (cardId, status) => {
      setVocabMastery((prev) => ({ ...prev, [cardId]: status }));
      touchDailyStreak();
    },
    [touchDailyStreak]
  );

  const handleSelectModule = useCallback((moduleId) => {
    setLastModuleId(moduleId);
  }, []);

  const handleRecordModuleAnswer = useCallback(
    (moduleId, q, chosenKey, isCorrect) => {
      setLastModuleId(moduleId);
      setModuleProgress((prev) => {
        const cur = prev[moduleId] || { completed: false, answers: {} };
        return {
          ...prev,
          [moduleId]: {
            ...cur,
            answers: {
              ...(cur.answers || {}),
              [q.id]: { choice: chosenKey, isCorrect },
            },
          },
        };
      });
      handleRecordAttempt({
        id: q.id,
        section: q.section || "Structure",
        topic: q.skillTag || moduleId,
        isCorrect,
        question: q.prompt,
        explanation: q.formula || q.optionAnalysis?.[q.correctKey] || "",
      });
    },
    [handleRecordAttempt]
  );

  const handleCompleteModule = useCallback(
    (moduleId) => {
      setLastModuleId(moduleId);
      setModuleProgress((prev) => {
        const cur = prev[moduleId] || { completed: false, answers: {} };
        return {
          ...prev,
          [moduleId]: {
            ...cur,
            completed: true,
          },
        };
      });
      touchDailyStreak();
      playCelebrateFanfare(sfxEnabled);
      setCelebration({
        title: "Modul Tuntas!",
        subtitle: "Progres tersimpan & siap lanjut ke modul berikutnya.",
      });
    },
    [touchDailyStreak, sfxEnabled]
  );

  const handleNavigate = (target) => {
    if (target === "practice_listening") {
      setMainTab("practice");
      setPracticeSub("listening");
    } else if (target === "practice_we") {
      setMainTab("practice");
      setPracticeSub("we");
    } else if (target === "practice_reading") {
      setMainTab("practice");
      setPracticeSub("reading");
    } else if (target === "practice_vocab") {
      setMainTab("practice");
      setPracticeSub("vocab");
    } else if (target === "legacy_modules") {
      setMainTab("learn");
      setLearnSub("modules");
    } else if (target === "legacy_reading" || target === "practice_full") {
      setMainTab("practice");
      setPracticeSub("full");
    } else if (target === "review") {
      setMainTab("review");
    } else if (target === "tutor") {
      setMainTab("tutor");
    } else {
      setMainTab("learn");
      setLearnSub("sprint");
    }
  };

  const handleChangeModuleNote = useCallback((moduleId, text) => {
    setModuleNotes((prev) => ({ ...prev, [moduleId]: text }));
  }, []);

  const handleImportFullData = (data) => {
    const v2Data = data?.v2Progress && typeof data.v2Progress === "object" ? data.v2Progress : data;
    if (Array.isArray(v2Data.attemptHistory)) {
      setAttemptHistory(v2Data.attemptHistory);
    }
    if (v2Data.errorLog && typeof v2Data.errorLog === "object") {
      setErrorLog(v2Data.errorLog);
    }
    if (v2Data.vocabMastery && typeof v2Data.vocabMastery === "object") {
      setVocabMastery(v2Data.vocabMastery);
    }
    if (v2Data.moduleProgress && typeof v2Data.moduleProgress === "object") {
      setModuleProgress(v2Data.moduleProgress);
    }
    if (v2Data.moduleNotes && typeof v2Data.moduleNotes === "object") {
      setModuleNotes(v2Data.moduleNotes);
    }
    if (typeof v2Data.lastModuleId === "string") {
      setLastModuleId(v2Data.lastModuleId);
    }
    if (typeof v2Data.dailyGoal === "number" && v2Data.dailyGoal >= 5) {
      setDailyGoal(v2Data.dailyGoal);
    }
    if (typeof v2Data.dailyStreak === "number") {
      setDailyStreak(Math.max(1, v2Data.dailyStreak));
    }
    if (typeof v2Data.lastActiveDate === "string") {
      setLastActiveDate(v2Data.lastActiveDate);
    }
    if (data?.legacyProgress && typeof data.legacyProgress === "object") {
      try {
        window.localStorage.setItem(
          LEGACY_STORAGE_KEY,
          JSON.stringify(data.legacyProgress)
        );
      } catch {
        // Ignore storage quota errors
      }
    }
  };

  const handleResetProgress = useCallback(() => {
    setAttemptHistory([]);
    setErrorLog({});
    setVocabMastery({});
    setModuleProgress({});
    setModuleNotes({});
    setLastModuleId(null);
    setDailyStreak(1);
    setLastActiveDate(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleOpenModule = useCallback((moduleId) => {
    setMainTab("learn");
    setLearnSub("modules");
    setRequestedModuleId(moduleId);
  }, []);

  const handleOpenLecturerWithPrompt = useCallback((promptText) => {
    setPendingTutorPrompt(promptText);
    setDrawerOpen(true);
  }, []);

  const activeErrorCount = Object.values(errorLog).filter(
    (e) => e.status !== "mastered"
  ).length;

  const completedModulesCount = useMemo(
    () => Object.values(moduleProgress).filter((m) => m?.completed).length,
    [moduleProgress]
  );

  const syncedEstimatedScore = useMemo(() => {
    const raw = estimateRawScoresFromAttempts(attemptHistory);
    if (!raw.hasData) return null;
    return calculateToeflScore({
      listeningRaw: raw.listening ?? 25,
      structureRaw: raw.structure ?? 20,
      readingRaw: raw.reading ?? 25,
      targetTotal: 550,
    }).totalScore;
  }, [attemptHistory]);

  const navItems = [
    { id: "learn", label: "Belajar", mobileLabel: "Belajar", icon: BookOpen },
    { id: "practice", label: "Latihan", mobileLabel: "Latihan", icon: Headphones },
    {
      id: "review",
      label: activeErrorCount > 0 ? `Review (${activeErrorCount})` : "Review",
      mobileLabel: "Review",
      badge: activeErrorCount > 0 ? activeErrorCount : 0,
      icon: BarChart3,
    },
    { id: "tutor", label: "Lecturer AI", mobileLabel: "Lecturer", icon: Bot },
  ];

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-slate-900">
      {/* Header Utama 1 Web — Responsif tanpa horizontal scroll */}
      <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur border-b border-[#E5E2DA] print:hidden">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                setMainTab("learn");
                setLearnSub("sprint");
              }}
              className="text-left focus:outline-none min-w-0"
            >
              <h1 className="font-extrabold text-base sm:text-lg tracking-tight text-slate-900 truncate">
                TOEFL 550<span className="hidden sm:inline text-[#1B365D]"> Academy</span>
              </h1>
              <p className="text-[11px] text-slate-500 hidden lg:block">
                18 Modul · Listening Studio · Written Expression · Skor 310–677
              </p>
            </button>
            <span
              title="Daily Streak belajar berturut-turut"
              className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-amber-50 border border-amber-200/90 text-amber-900 text-xs font-bold font-mono tabular-nums"
            >
              <Flame className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
              <span>{dailyStreak}d</span>
            </span>
          </div>

          {/* 4 Tab Inti Desktop */}
          <nav className="hidden md:flex items-center gap-1 bg-[#EFECE5] border border-[#E5E2DA] p-1 rounded-2xl">
            {navItems.map((tab) => {
              const Icon = tab.icon;
              const active = mainTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMainTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl text-sm font-bold transition whitespace-nowrap ${
                    active
                      ? "bg-white text-[#1B365D] shadow-2xs border border-[#E5E2DA]"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Tombol Utilitas Header: Rumus Cepat, SFX, Dark Mode, Tanya AI */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setFormulaOpen(true)}
              aria-label="Buka Rumus Cepat TOEFL"
              className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-2 min-h-[40px] rounded-xl bg-[#EEF2F6] hover:bg-[#E2E8F0] border border-[#D4DCE6] text-[#1B365D] text-xs font-bold transition"
            >
              <BookMarked className="w-3.5 h-3.5 shrink-0" />
              <span>Rumus</span>
            </button>

            <button
              type="button"
              onClick={() => setSfxEnabled((v) => !v)}
              aria-label={sfxEnabled ? "Matikan efek suara" : "Aktifkan efek suara"}
              title={sfxEnabled ? "Efek suara aktif" : "Efek suara mati"}
              className="inline-flex items-center justify-center p-2 min-h-[40px] min-w-[40px] rounded-xl bg-[#F2F0EA] hover:bg-[#E8E4DA] border border-[#E5E2DA] text-slate-700 transition"
            >
              {sfxEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              aria-label={theme === "dark" ? "Aktifkan mode terang" : "Aktifkan mode malam"}
              title={theme === "dark" ? "Mode Terang" : "Mode Malam"}
              className="inline-flex items-center justify-center p-2 min-h-[40px] min-w-[40px] rounded-xl bg-[#F2F0EA] hover:bg-[#E8E4DA] border border-[#E5E2DA] text-slate-700 transition"
            >
              {theme === "dark" ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {mainTab !== "tutor" && (
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label={`Buka chat ${LECTURER_NAME}`}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 min-h-[40px] rounded-xl bg-[#1B365D] hover:bg-[#142947] text-white text-xs sm:text-sm font-bold transition shadow-2xs"
              >
                <MessageSquare className="w-4 h-4" />
                <span className="hidden sm:inline">Tanya AI</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ==================== TAB 1: BELAJAR ==================== */}
      {mainTab === "learn" && (
        <div key="tab-learn" className="animate-view-enter">
          {!(learnSub === "modules" && moduleFocused) && (
            <div className="max-w-6xl mx-auto px-3 sm:px-4 pt-3 sm:pt-4 pb-2 print:hidden">
              <div className="grid grid-cols-2 sm:inline-flex gap-1.5 bg-[#EFECE5]/80 border border-[#E5E2DA] p-1 rounded-2xl w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setLearnSub("modules")}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 min-h-[42px] rounded-xl text-xs sm:text-sm font-bold transition ${
                    learnSub === "modules"
                      ? "bg-[#1B365D] text-white shadow-2xs"
                      : "text-slate-700 hover:bg-white/70"
                  }`}
                >
                  <Layers className="w-4 h-4 shrink-0" />
                  <span>Peta 18 Modul</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLearnSub("sprint")}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 min-h-[42px] rounded-xl text-xs sm:text-sm font-bold transition ${
                    learnSub === "sprint"
                      ? "bg-[#1B365D] text-white shadow-2xs"
                      : "text-slate-700 hover:bg-white/70"
                  }`}
                >
                  <Flame className="w-4 h-4 shrink-0" />
                  <span>Sprint 5 Hari</span>
                </button>
              </div>
            </div>
          )}

          {learnSub === "modules" ? (
            <main className="max-w-6xl mx-auto px-3 sm:px-4 py-3 sm:py-4 pb-24 md:pb-10">
              <CurriculumHub
                moduleProgress={moduleProgress}
                moduleNotes={moduleNotes}
                lastModuleId={lastModuleId}
                requestedModuleId={requestedModuleId}
                onConsumeRequestedModule={() => setRequestedModuleId(null)}
                sfxEnabled={sfxEnabled}
                onFocusModeChange={setModuleFocused}
                onSelectModule={handleSelectModule}
                onRecordModuleAnswer={handleRecordModuleAnswer}
                onCompleteModule={handleCompleteModule}
                onChangeModuleNote={handleChangeModuleNote}
                onRecordAttempt={handleRecordAttempt}
                onAskLecturer={handleOpenLecturerWithPrompt}
                onSwitchToSprint={() => setLearnSub("sprint")}
              />
            </main>
          ) : (
            <main className="max-w-6xl mx-auto px-3 sm:px-4 py-3 sm:py-4 pb-24 md:pb-10">
              <DashboardAndAnalytics
                viewMode="learn"
                attemptHistory={attemptHistory}
                errorLog={errorLog}
                vocabMastery={vocabMastery}
                dailyGoal={dailyGoal}
                onChangeDailyGoal={setDailyGoal}
                onRecordAttempt={handleRecordAttempt}
                onNavigate={handleNavigate}
                onOpenModule={handleOpenModule}
                onAskLecturer={handleOpenLecturerWithPrompt}
                storageKey={STORAGE_KEY}
              />
            </main>
          )}
        </div>
      )}

      {/* ==================== TAB 2: LATIHAN ==================== */}
      {mainTab === "practice" && (
        <div>
          <div className="max-w-6xl mx-auto px-3 sm:px-4 pt-3 sm:pt-4 pb-2 print:hidden">
            <div className="grid grid-cols-2 sm:inline-flex flex-wrap gap-1.5 bg-[#EFECE5]/80 border border-[#E5E2DA] p-1 rounded-2xl w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setPracticeSub("listening")}
                className={`inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 min-h-[42px] rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap ${
                  practiceSub === "listening"
                    ? "bg-[#1B365D] text-white shadow-2xs"
                    : "text-slate-700 hover:bg-white/70"
                }`}
              >
                <Headphones className="w-4 h-4 shrink-0" />
                <span>Listening</span>
              </button>
              <button
                type="button"
                onClick={() => setPracticeSub("we")}
                className={`inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 min-h-[42px] rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap ${
                  practiceSub === "we"
                    ? "bg-[#1B365D] text-white shadow-2xs"
                    : "text-slate-700 hover:bg-white/70"
                }`}
              >
                <PenTool className="w-4 h-4 shrink-0" />
                <span>Written Exp.</span>
              </button>
              <button
                type="button"
                onClick={() => setPracticeSub("reading")}
                className={`inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 min-h-[42px] rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap ${
                  practiceSub === "reading"
                    ? "bg-[#1B365D] text-white shadow-2xs"
                    : "text-slate-700 hover:bg-white/70"
                }`}
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>Reading Lab</span>
              </button>
              <button
                type="button"
                onClick={() => setPracticeSub("vocab")}
                className={`inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 min-h-[42px] rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap ${
                  practiceSub === "vocab"
                    ? "bg-[#1B365D] text-white shadow-2xs"
                    : "text-slate-700 hover:bg-white/70"
                }`}
              >
                <BookMarked className="w-4 h-4 shrink-0" />
                <span>Vocab 550+</span>
              </button>
              <button
                type="button"
                onClick={() => setPracticeSub("full")}
                className={`col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 min-h-[42px] rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap ${
                  practiceSub === "full"
                    ? "bg-[#1B365D] text-white shadow-2xs"
                    : "text-slate-700 hover:bg-white/70"
                }`}
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span>Simulasi</span>
              </button>
            </div>
          </div>

          {practiceSub === "listening" && (
            <main className="max-w-6xl mx-auto px-3 sm:px-4 py-3 sm:py-4 pb-24 md:pb-10 animate-view-enter">
              <ListeningStudioPlayer
                sfxEnabled={sfxEnabled}
                onRecordAttempt={handleRecordAttempt}
                onAskLecturer={handleOpenLecturerWithPrompt}
              />
            </main>
          )}

          {practiceSub === "we" && (
            <main className="max-w-6xl mx-auto px-3 sm:px-4 py-3 sm:py-4 pb-24 md:pb-10 animate-view-enter">
              <WrittenExpressionCard
                sfxEnabled={sfxEnabled}
                onRecordAttempt={handleRecordAttempt}
                onAskLecturer={handleOpenLecturerWithPrompt}
              />
            </main>
          )}

          {practiceSub === "reading" && (
            <main className="max-w-6xl mx-auto px-3 sm:px-4 py-3 sm:py-4 pb-24 md:pb-10 animate-view-enter">
              <ReadingLabCard
                sfxEnabled={sfxEnabled}
                onRecordAttempt={handleRecordAttempt}
                onAskLecturer={handleOpenLecturerWithPrompt}
              />
            </main>
          )}

          {practiceSub === "vocab" && (
            <main className="max-w-6xl mx-auto px-3 sm:px-4 py-3 sm:py-4 pb-24 md:pb-10">
              <VocabFlashcardDeck
                vocabMastery={vocabMastery}
                onUpdateMastery={handleUpdateVocabMastery}
                onRecordAttempt={handleRecordAttempt}
                onAskLecturer={handleOpenLecturerWithPrompt}
              />
            </main>
          )}

          {practiceSub === "full" && (
            <div className="pb-20 md:pb-0">
              <LegacyAcademy
                key="legacy-exam"
                embedded
                examOnly
                initialMode="exam"
                syncedEstimatedScore={syncedEstimatedScore}
                onAskLecturer={handleOpenLecturerWithPrompt}
              />
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 3: REVIEW ==================== */}
      {mainTab === "review" && (
        <main className="max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-6 pb-24 md:pb-10">
          <DashboardAndAnalytics
            viewMode="review"
            attemptHistory={attemptHistory}
            errorLog={errorLog}
            vocabMastery={vocabMastery}
            dailyGoal={dailyGoal}
            onChangeDailyGoal={setDailyGoal}
            onReviewErrorItem={handleReviewErrorItem}
            onNavigate={handleNavigate}
            onImportFullData={handleImportFullData}
            onResetProgress={handleResetProgress}
            completedModulesCount={completedModulesCount}
            onAskLecturer={handleOpenLecturerWithPrompt}
            storageKey={STORAGE_KEY}
          />
        </main>
      )}

      {/* ==================== TAB 4: LECTURER AI ==================== */}
      {mainTab === "tutor" && (
        <main className="max-w-5xl mx-auto px-3 sm:px-4 py-4 sm:py-6 pb-24 md:pb-10">
          <AiTutorPanel
            activeContext={`TOEFL 550 Academy (${mainTab} - ${practiceSub})`}
            pendingPrompt={pendingTutorPrompt}
            onConsumePendingPrompt={() => setPendingTutorPrompt(null)}
          />
        </main>
      )}

      {/* MOBILE BOTTOM NAVIGATION BAR (4 Tab, 0 horizontal clip) */}
      <nav
        aria-label="Navigasi utama"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FAF9F6]/95 backdrop-blur border-t border-[#E5E2DA] pb-[env(safe-area-inset-bottom,0px)] print:hidden"
      >
        <div className="grid grid-cols-4 gap-1 px-2 py-1.5">
          {navItems.map((tab) => {
            const Icon = tab.icon;
            const active = mainTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMainTab(tab.id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[54px] rounded-xl text-[11px] font-bold transition ${
                  active
                    ? "bg-[#1B365D] text-white shadow-2xs"
                    : "text-slate-600 hover:bg-[#EFECE5]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.mobileLabel}</span>
                {tab.badge > 0 && (
                  <span
                    className={`absolute top-1.5 right-3 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-extrabold flex items-center justify-center ${
                      active ? "bg-amber-400 text-slate-900" : "bg-rose-600 text-white"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* QUICK CHAT DRAWER (dipicu dari tombol Header Tanya AI atau tombol Tanya Lecturer di soal) */}
      {mainTab !== "tutor" && drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center sm:justify-end sm:p-5 print:hidden"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-full sm:w-[420px] h-[82vh] sm:h-[620px] max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <AiTutorPanel
              compact
              activeContext={`TOEFL 550 Academy (${mainTab} - ${
                mainTab === "practice" ? practiceSub : learnSub
              })`}
              pendingPrompt={pendingTutorPrompt}
              onConsumePendingPrompt={() => setPendingTutorPrompt(null)}
              onClose={() => setDrawerOpen(false)}
            />
          </div>
        </div>
      )}

      <FormulaSheetModal
        isOpen={formulaOpen}
        onClose={() => setFormulaOpen(false)}
      />

      <CelebrationToast
        celebration={celebration}
        onClose={() => setCelebration(null)}
      />
    </div>
  );
}
