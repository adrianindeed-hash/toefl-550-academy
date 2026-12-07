"use client";

import React, { useState, useEffect, useCallback } from "react";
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
} from "lucide-react";
import DashboardAndAnalytics from "./components/DashboardAndAnalytics";
import ListeningStudioPlayer from "./components/ListeningStudioPlayer";
import WrittenExpressionCard from "./components/WrittenExpressionCard";
import VocabFlashcardDeck from "./components/VocabFlashcardDeck";
import AiTutorPanel from "./components/AiTutorPanel";
import LegacyAcademy from "./LegacyAcademy";
import {
  updateErrorLogMastery,
  computeUpdatedDailyStreak,
  V2_STORAGE_KEY,
  LEGACY_STORAGE_KEY,
} from "./lib/toeflScoring";
import { LECTURER_NAME } from "@/lib/lecturerAI";

const STORAGE_KEY = V2_STORAGE_KEY;

export default function UnifiedAcademyPage() {
  const [mainTab, setMainTab] = useState("learn"); // "learn" | "practice" | "review" | "tutor"
  const [learnSub, setLearnSub] = useState("sprint"); // "sprint" | "modules"
  const [practiceSub, setPracticeSub] = useState("listening"); // "listening" | "we" | "vocab" | "full"

  const [attemptHistory, setAttemptHistory] = useState([]);
  const [errorLog, setErrorLog] = useState({});
  const [vocabMastery, setVocabMastery] = useState({});
  const [dailyGoal, setDailyGoal] = useState(10);
  const [dailyStreak, setDailyStreak] = useState(1);
  const [lastActiveDate, setLastActiveDate] = useState(null);
  const [hydrated, setHydrated] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pendingTutorPrompt, setPendingTutorPrompt] = useState(null);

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
    dailyGoal,
    dailyStreak,
    lastActiveDate,
    hydrated,
  ]);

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

  const handleNavigate = (target) => {
    if (target === "practice_listening") {
      setMainTab("practice");
      setPracticeSub("listening");
    } else if (target === "practice_we") {
      setMainTab("practice");
      setPracticeSub("we");
    } else if (target === "practice_vocab") {
      setMainTab("practice");
      setPracticeSub("vocab");
    } else if (target === "legacy_modules") {
      setMainTab("learn");
      setLearnSub("modules");
    } else if (target === "legacy_reading") {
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

  const handleOpenLecturerWithPrompt = useCallback((promptText) => {
    setPendingTutorPrompt(promptText);
    setDrawerOpen(true);
  }, []);

  const activeErrorCount = Object.values(errorLog).filter(
    (e) => e.status !== "mastered"
  ).length;

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-slate-900">
      {/* Header Utama 1 Web — 4 Tab Inti */}
      <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur border-b border-[#E5E2DA] print:hidden">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setMainTab("learn");
                setLearnSub("sprint");
              }}
              className="text-left focus:outline-none"
            >
              <h1 className="font-extrabold text-base sm:text-lg tracking-tight text-slate-900">
                TOEFL 550 <span className="text-[#1B365D]">Academy</span>
              </h1>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                18 Modul · Listening Studio ETS · Written Expression · Skor 310–677
              </p>
            </button>
            <span
              title="Daily Streak belajar berturut-turut"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200/90 text-amber-900 text-xs font-bold font-mono tabular-nums"
            >
              <Flame className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
              <span>{dailyStreak}d</span>
            </span>
          </div>

          {/* 4 Tab Inti */}
          <nav className="flex items-center gap-1 bg-[#EFECE5] border border-[#E5E2DA] p-1 rounded-2xl overflow-x-auto max-w-full">
            {[
              { id: "learn", label: "Belajar", icon: BookOpen },
              { id: "practice", label: "Latihan", icon: Headphones },
              {
                id: "review",
                label:
                  activeErrorCount > 0
                    ? `Review (${activeErrorCount})`
                    : "Review",
                icon: BarChart3,
              },
              { id: "tutor", label: "Lecturer AI", icon: Bot },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = mainTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMainTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap ${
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
        </div>
      </header>

      {/* ==================== TAB 1: BELAJAR ==================== */}
      {mainTab === "learn" && (
        <div>
          <div className="max-w-6xl mx-auto px-4 pt-5 pb-3 flex flex-wrap items-center gap-2 print:hidden">
            <button
              type="button"
              onClick={() => setLearnSub("sprint")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition ${
                learnSub === "sprint"
                  ? "bg-[#1B365D] text-white shadow-2xs"
                  : "bg-white border border-[#E5E2DA] text-slate-700 hover:border-[#1B365D]/40"
              }`}
            >
              <Flame className="w-4 h-4" />
              Mulai dari Sini &amp; Sprint 5 Hari
            </button>
            <button
              type="button"
              onClick={() => setLearnSub("modules")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition ${
                learnSub === "modules"
                  ? "bg-[#1B365D] text-white shadow-2xs"
                  : "bg-white border border-[#E5E2DA] text-slate-700 hover:border-[#1B365D]/40"
              }`}
            >
              <Layers className="w-4 h-4" />
              18 Modul Lengkap, Coret-Sorot, Game &amp; Sertifikat
            </button>
          </div>

          {learnSub === "sprint" ? (
            <main className="max-w-6xl mx-auto px-4 py-4 pb-10">
              <DashboardAndAnalytics
                viewMode="learn"
                attemptHistory={attemptHistory}
                errorLog={errorLog}
                vocabMastery={vocabMastery}
                dailyGoal={dailyGoal}
                onChangeDailyGoal={setDailyGoal}
                onRecordAttempt={handleRecordAttempt}
                onNavigate={handleNavigate}
                onAskLecturer={handleOpenLecturerWithPrompt}
                storageKey={STORAGE_KEY}
              />
            </main>
          ) : (
            <div className="border-t border-[#E5E2DA] mt-2">
              <LegacyAcademy
                key="legacy-modules"
                embedded
                initialMode="curriculum"
                onAskLecturer={handleOpenLecturerWithPrompt}
              />
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: LATIHAN ==================== */}
      {mainTab === "practice" && (
        <div>
          <div className="max-w-6xl mx-auto px-4 pt-5 pb-3 flex flex-wrap items-center gap-2 print:hidden">
            <button
              type="button"
              onClick={() => setPracticeSub("listening")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition ${
                practiceSub === "listening"
                  ? "bg-[#1B365D] text-white shadow-2xs"
                  : "bg-white border border-[#E5E2DA] text-slate-700 hover:border-[#1B365D]/40"
              }`}
            >
              <Headphones className="w-4 h-4" />
              Listening Studio (Part A, B &amp; C)
            </button>
            <button
              type="button"
              onClick={() => setPracticeSub("we")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition ${
                practiceSub === "we"
                  ? "bg-[#1B365D] text-white shadow-2xs"
                  : "bg-white border border-[#E5E2DA] text-slate-700 hover:border-[#1B365D]/40"
              }`}
            >
              <PenTool className="w-4 h-4" />
              Written Expression (20 Soal A–D)
            </button>
            <button
              type="button"
              onClick={() => setPracticeSub("vocab")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition ${
                practiceSub === "vocab"
                  ? "bg-[#1B365D] text-white shadow-2xs"
                  : "bg-white border border-[#E5E2DA] text-slate-700 hover:border-[#1B365D]/40"
              }`}
            >
              <BookMarked className="w-4 h-4" />
              Vocab &amp; Idiom 550+
            </button>
            <button
              type="button"
              onClick={() => setPracticeSub("full")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition ${
                practiceSub === "full"
                  ? "bg-[#1B365D] text-white shadow-2xs"
                  : "bg-white border border-[#E5E2DA] text-slate-700 hover:border-[#1B365D]/40"
              }`}
            >
              <FileText className="w-4 h-4" />
              Split-Screen Reading, Diagnostic &amp; Simulasi 140 Soal
            </button>
          </div>

          {practiceSub === "listening" && (
            <main className="max-w-6xl mx-auto px-4 py-4 pb-10">
              <ListeningStudioPlayer
                onRecordAttempt={handleRecordAttempt}
                onAskLecturer={handleOpenLecturerWithPrompt}
              />
            </main>
          )}

          {practiceSub === "we" && (
            <main className="max-w-6xl mx-auto px-4 py-4 pb-10">
              <WrittenExpressionCard
                onRecordAttempt={handleRecordAttempt}
                onAskLecturer={handleOpenLecturerWithPrompt}
              />
            </main>
          )}

          {practiceSub === "vocab" && (
            <main className="max-w-6xl mx-auto px-4 py-4 pb-10">
              <VocabFlashcardDeck
                vocabMastery={vocabMastery}
                onUpdateMastery={handleUpdateVocabMastery}
                onRecordAttempt={handleRecordAttempt}
                onAskLecturer={handleOpenLecturerWithPrompt}
              />
            </main>
          )}

          {practiceSub === "full" && (
            <div className="border-t border-[#E5E2DA] mt-2">
              <LegacyAcademy
                key="legacy-exam"
                embedded
                initialMode="exam"
                onAskLecturer={handleOpenLecturerWithPrompt}
              />
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 3: REVIEW ==================== */}
      {mainTab === "review" && (
        <main className="max-w-6xl mx-auto px-4 py-6 pb-10">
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
            onAskLecturer={handleOpenLecturerWithPrompt}
            storageKey={STORAGE_KEY}
          />
        </main>
      )}

      {/* ==================== TAB 4: LECTURER AI ==================== */}
      {mainTab === "tutor" && (
        <main className="max-w-5xl mx-auto px-4 py-6 pb-10">
          <AiTutorPanel
            activeContext={`TOEFL 550 Academy (${mainTab} - ${practiceSub})`}
            pendingPrompt={pendingTutorPrompt}
            onConsumePendingPrompt={() => setPendingTutorPrompt(null)}
          />
        </main>
      )}

      {/* FLOATING LECTURER TOEFL AI BUTTON & MOBILE/QUICK CHAT DRAWER */}
      {mainTab !== "tutor" && !drawerOpen && (
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label={`Buka chat ${LECTURER_NAME}`}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#1B365D] hover:bg-[#142947] text-white shadow-lg shadow-slate-900/20 text-xs sm:text-sm font-bold transition-transform active:scale-95 print:hidden"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Tanya {LECTURER_NAME}</span>
        </button>
      )}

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
    </div>
  );
}
