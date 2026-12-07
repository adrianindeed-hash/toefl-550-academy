"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  BookOpen,
  Headphones,
  BarChart3,
  Bot,
  PenTool,
  ArrowLeft,
} from "lucide-react";
import DashboardAndAnalytics from "../components/DashboardAndAnalytics";
import ListeningStudioPlayer from "../components/ListeningStudioPlayer";
import WrittenExpressionCard from "../components/WrittenExpressionCard";
import AiTutorPanel from "../components/AiTutorPanel";
import { updateErrorLogMastery } from "../lib/toeflScoring";

const STORAGE_KEY = "toefl_550_v2_progress";

export default function AcademyV2Page() {
  const [mainTab, setMainTab] = useState("learn"); // "learn" | "practice" | "review" | "tutor"
  const [practiceSub, setPracticeSub] = useState("listening"); // "listening" | "we"
  const [attemptHistory, setAttemptHistory] = useState([]);
  const [errorLog, setErrorLog] = useState({});
  const [hydrated, setHydrated] = useState(false);

  // Load aman dari localStorage (anti hydration mismatch Next.js)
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

  // Auto-save ke localStorage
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
    } else if (target === "review") {
      setMainTab("review");
    } else if (target === "tutor") {
      setMainTab("tutor");
    } else {
      setMainTab("learn");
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

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header + 4 Tab Navigasi Inti */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <a
              href="/"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              18 Modul
            </a>
            <div>
              <h1 className="font-black text-base sm:text-lg tracking-tight text-slate-900">
                TOEFL 550 Academy{" "}
                <span className="text-indigo-600">Studio v2</span>
              </h1>
            </div>
          </div>

          {/* 4 Tab Inti */}
          <nav className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl">
            {[
              { id: "learn", label: "Belajar", icon: BookOpen },
              { id: "practice", label: "Latihan", icon: Headphones },
              {
                id: "review",
                label: activeErrorCount > 0 ? `Review (${activeErrorCount})` : "Review",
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
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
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

      <main className="max-w-5xl mx-auto px-4 py-6 sm:py-8">
        {mainTab === "learn" && (
          <DashboardAndAnalytics
            viewMode="learn"
            attemptHistory={attemptHistory}
            errorLog={errorLog}
            onNavigate={handleNavigate}
            storageKey={STORAGE_KEY}
          />
        )}

        {mainTab === "practice" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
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
            </div>

            {practiceSub === "listening" ? (
              <ListeningStudioPlayer onRecordAttempt={handleRecordAttempt} />
            ) : (
              <WrittenExpressionCard onRecordAttempt={handleRecordAttempt} />
            )}
          </div>
        )}

        {mainTab === "review" && (
          <DashboardAndAnalytics
            viewMode="review"
            attemptHistory={attemptHistory}
            errorLog={errorLog}
            onReviewErrorItem={handleReviewErrorItem}
            onNavigate={handleNavigate}
            onImportFullData={handleImportFullData}
            storageKey={STORAGE_KEY}
          />
        )}

        {mainTab === "tutor" && (
          <AiTutorPanel
            activeContext={`TOEFL 550 Academy Studio v2 (${practiceSub})`}
          />
        )}
      </main>
    </div>
  );
}
