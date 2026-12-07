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
} from "lucide-react";
import DashboardAndAnalytics from "./components/DashboardAndAnalytics";
import ListeningStudioPlayer from "./components/ListeningStudioPlayer";
import WrittenExpressionCard from "./components/WrittenExpressionCard";
import AiTutorPanel from "./components/AiTutorPanel";
import LegacyAcademy from "./LegacyAcademy";
import { updateErrorLogMastery } from "./lib/toeflScoring";

const STORAGE_KEY = "toefl_550_v2_progress";

export default function UnifiedAcademyPage() {
  const [mainTab, setMainTab] = useState("learn"); // "learn" | "practice" | "review" | "tutor"
  const [learnSub, setLearnSub] = useState("sprint"); // "sprint" | "modules"
  const [practiceSub, setPracticeSub] = useState("listening"); // "listening" | "we" | "full"

  const [attemptHistory, setAttemptHistory] = useState([]);
  const [errorLog, setErrorLog] = useState({});
  const [hydrated, setHydrated] = useState(false);

  // Load aman dari localStorage (bebas hydration error)
  useEffect(() => {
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
      }
    } catch {
      // Abaikan jika storage korup
    } finally {
      setHydrated(true);
    }
  }, []);

  // Auto-save progres
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ attemptHistory, errorLog })
      );
    } catch {
      // Abaikan jika kuota penuh
    }
  }, [attemptHistory, errorLog, hydrated]);

  const handleRecordAttempt = useCallback((meta) => {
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
  }, []);

  const handleReviewErrorItem = useCallback((errItem, isCorrect) => {
    setErrorLog((prev) => updateErrorLogMastery(prev, errItem, isCorrect));
  }, []);

  const handleNavigate = (target) => {
    if (target === "practice_listening") {
      setMainTab("practice");
      setPracticeSub("listening");
    } else if (target === "practice_we") {
      setMainTab("practice");
      setPracticeSub("we");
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
    if (Array.isArray(data.attemptHistory)) {
      setAttemptHistory(data.attemptHistory);
    }
    if (data.errorLog && typeof data.errorLog === "object") {
      setErrorLog(data.errorLog);
    }
  };

  const activeErrorCount = Object.values(errorLog).filter(
    (e) => e.status !== "mastered"
  ).length;

  const isShowingLegacy =
    (mainTab === "learn" && learnSub === "modules") ||
    (mainTab === "practice" && practiceSub === "full");

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header Utama 1 Web — 4 Tab Inti */}
      <header
        className={`${
          isShowingLegacy ? "relative" : "sticky top-0"
        } z-40 bg-white/95 backdrop-blur border-b border-slate-200`}
      >
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setMainTab("learn");
              setLearnSub("sprint");
            }}
            className="text-left focus:outline-none"
          >
            <h1 className="font-black text-base sm:text-lg tracking-tight text-slate-900">
              TOEFL 550 <span className="text-indigo-600">Academy</span>
            </h1>
            <p className="text-[11px] text-slate-500 hidden sm:block">
              18 Modul · Listening Studio ETS · Written Expression · Skor 310–677
            </p>
          </button>

          {/* 4 Tab Inti */}
          <nav className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl overflow-x-auto max-w-full">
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
              { id: "tutor", label: "AI Tutor", icon: Bot },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = mainTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setMainTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap ${
                    active
                      ? "bg-white text-indigo-700 shadow-sm"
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
          <div className="max-w-6xl mx-auto px-4 pt-5 pb-3 flex flex-wrap items-center gap-2">
            <button
              onClick={() => setLearnSub("sprint")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold transition ${
                learnSub === "sprint"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-700 hover:border-indigo-300"
              }`}
            >
              <Flame className="w-4 h-4" />
              Mulai dari Sini & Sprint 5 Hari
            </button>
            <button
              onClick={() => setLearnSub("modules")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold transition ${
                learnSub === "modules"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-700 hover:border-indigo-300"
              }`}
            >
              <Layers className="w-4 h-4" />
              18 Modul Lengkap, Coret-Sorot, Game & Sertifikat
            </button>
          </div>

          {learnSub === "sprint" ? (
            <main className="max-w-6xl mx-auto px-4 py-4 pb-10">
              <DashboardAndAnalytics
                viewMode="learn"
                attemptHistory={attemptHistory}
                errorLog={errorLog}
                onNavigate={handleNavigate}
                storageKey={STORAGE_KEY}
              />
            </main>
          ) : (
            <div className="border-t border-slate-200 mt-2">
              <LegacyAcademy />
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: LATIHAN ==================== */}
      {mainTab === "practice" && (
        <div>
          <div className="max-w-6xl mx-auto px-4 pt-5 pb-3 flex flex-wrap items-center gap-2">
            <button
              onClick={() => setPracticeSub("listening")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold transition ${
                practiceSub === "listening"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-700 hover:border-blue-300"
              }`}
            >
              <Headphones className="w-4 h-4" />
              Listening Studio (Part A, B & C)
            </button>
            <button
              onClick={() => setPracticeSub("we")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold transition ${
                practiceSub === "we"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-700 hover:border-indigo-300"
              }`}
            >
              <PenTool className="w-4 h-4" />
              Written Expression (Garis Bawah A–D)
            </button>
            <button
              onClick={() => setPracticeSub("full")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold transition ${
                practiceSub === "full"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-700 hover:border-emerald-300"
              }`}
            >
              <FileText className="w-4 h-4" />
              Split-Screen Reading, Diagnostic & Simulasi 140 Soal
            </button>
          </div>

          {practiceSub === "listening" && (
            <main className="max-w-6xl mx-auto px-4 py-4 pb-10">
              <ListeningStudioPlayer onRecordAttempt={handleRecordAttempt} />
            </main>
          )}

          {practiceSub === "we" && (
            <main className="max-w-6xl mx-auto px-4 py-4 pb-10">
              <WrittenExpressionCard onRecordAttempt={handleRecordAttempt} />
            </main>
          )}

          {practiceSub === "full" && (
            <div className="border-t border-slate-200 mt-2">
              <LegacyAcademy />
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
            onReviewErrorItem={handleReviewErrorItem}
            onNavigate={handleNavigate}
            onImportFullData={handleImportFullData}
            storageKey={STORAGE_KEY}
          />
        </main>
      )}

      {/* ==================== TAB 4: AI TUTOR ==================== */}
      {mainTab === "tutor" && (
        <main className="max-w-5xl mx-auto px-4 py-6 pb-10">
          <AiTutorPanel
            activeContext={`TOEFL 550 Academy (${mainTab} - ${practiceSub})`}
          />
        </main>
      )}
    </div>
  );
}
