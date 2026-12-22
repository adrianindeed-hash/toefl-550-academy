"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion } from "motion/react";
import {
  BookOpen,
  Headphones,
  FileText,
  Layers,
  CheckCircle2,
  Play,
  ChevronRight,
  Zap,
} from "lucide-react";
import { CURRICULUM } from "../toeflData";
import ModuleReader from "./ModuleReader";
import MicroDrillModal from "./MicroDrillModal";

const PHASES = [
  {
    level: "Basic",
    title: "Fase 1: Basic (Fondasi 450–500)",
    desc: "Bangun dasar Subject-Verb, tenses, trik mendengar pembicara ke-2, dan ide pokok bacaan.",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  {
    level: "Intermediate",
    title: "Fase 2: Intermediate (Naik ke 520+)",
    desc: "Kuasai klausa, passive voice, gerund/infinitive, double negative, dan detail bacaan.",
    badgeClass: "bg-amber-50 text-amber-900 border-amber-200",
  },
  {
    level: "Advance",
    title: "Fase 3: Advance (Tembus 550+)",
    desc: "Taklukkan inversi, reduced clause, word forms, Part B/C panjang, dan inference reading.",
    badgeClass: "bg-[#EEF2F6] text-[#1B365D] border-[#D4DCE6]",
  },
];

const SECTION_BADGE = {
  Structure: "bg-[#EEF2F6] text-[#1B365D]",
  Listening: "bg-teal-50 text-teal-800",
  Reading: "bg-amber-50 text-amber-900",
};

const SECTION_FILTERS = [
  { id: "All", label: "Semua (18)", icon: Layers },
  { id: "Structure", label: "Structure (9)", icon: BookOpen },
  { id: "Listening", label: "Listening (5)", icon: Headphones },
  { id: "Reading", label: "Reading (4)", icon: FileText },
];

export default function CurriculumHub({
  moduleProgress = {},
  moduleNotes = {},
  lastModuleId = null,
  requestedModuleId = null,
  onConsumeRequestedModule,
  sfxEnabled = true,
  onFocusModeChange,
  onSelectModule,
  onRecordModuleAnswer,
  onCompleteModule,
  onChangeModuleNote,
  onRecordAttempt,
  onAskLecturer,
  onSwitchToSprint,
}) {
  const [activeModuleId, setActiveModuleId] = useState(null);
  const [sectionFilter, setSectionFilter] = useState("All");
  const [microOpen, setMicroOpen] = useState(false);

  useEffect(() => {
    if (!requestedModuleId) return;
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setActiveModuleId(requestedModuleId);
      if (onFocusModeChange) onFocusModeChange(true);
      if (onSelectModule) onSelectModule(requestedModuleId);
      if (onConsumeRequestedModule) onConsumeRequestedModule();
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [requestedModuleId, onConsumeRequestedModule, onFocusModeChange, onSelectModule]);

  const completedCount = useMemo(
    () => CURRICULUM.filter((m) => moduleProgress[m.id]?.completed).length,
    [moduleProgress]
  );

  const resumeModule = useMemo(() => {
    if (lastModuleId) {
      const found = CURRICULUM.find((m) => m.id === lastModuleId);
      if (found) return found;
    }
    return CURRICULUM.find((m) => !moduleProgress[m.id]?.completed) || CURRICULUM[0];
  }, [lastModuleId, moduleProgress]);

  const activeIndex = useMemo(
    () => CURRICULUM.findIndex((m) => m.id === activeModuleId),
    [activeModuleId]
  );
  const activeModule = activeIndex >= 0 ? CURRICULUM[activeIndex] : null;

  const openModule = (modId) => {
    setActiveModuleId(modId);
    if (onFocusModeChange) onFocusModeChange(true);
    if (onSelectModule) onSelectModule(modId);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const closeModule = () => {
    setActiveModuleId(null);
    if (onFocusModeChange) onFocusModeChange(false);
  };

  if (activeModule) {
    return (
      <ModuleReader
        key={activeModule.id}
        module={activeModule}
        moduleIndex={activeIndex}
        totalModules={CURRICULUM.length}
        progress={moduleProgress[activeModule.id]}
        note={moduleNotes[activeModule.id] || ""}
        onChangeNote={(val) => onChangeModuleNote?.(activeModule.id, val)}
        sfxEnabled={sfxEnabled}
        onBack={closeModule}
        onRecordModuleAnswer={onRecordModuleAnswer}
        onCompleteModule={onCompleteModule}
        onNextModule={() => {
          if (activeIndex < CURRICULUM.length - 1) {
            openModule(CURRICULUM[activeIndex + 1].id);
          } else {
            closeModule();
          }
        }}
        onAskLecturer={onAskLecturer}
      />
    );
  }

  const pct = Math.round((completedCount / CURRICULUM.length) * 100);

  return (
    <div className="space-y-5">
      {/* Progress & Resume Hero Card */}
      <section className="bg-white rounded-2xl border border-[#E5E2DA] p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#1B365D]">
              <Layers className="w-4 h-4" />
              <span>Kurikulum Terpadu 18 Modul</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              Peta Belajar Target 550+
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl">
              {completedCount === 0
                ? "Baru mulai? Tiap modul berisi 3 langkah singkat: Rumus Inti, Jebakan ETS, dan Latihan."
                : "3 langkah per modul: Rumus Inti, Jebakan ETS, dan Latihan."}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => openModule(resumeModule.id)}
              className="btn-pill-primary text-xs sm:text-sm"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>
                {lastModuleId ? "Lanjutkan Belajar" : "Mulai Modul 01"}
              </span>
            </button>

            {completedCount === 0 && onSwitchToSprint ? (
              <button
                type="button"
                onClick={onSwitchToSprint}
                className="btn-pill-amber text-xs sm:text-sm"
              >
                <Zap className="w-4 h-4 text-amber-600" />
                <span>Tes Cepat 6 Soal</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setMicroOpen(true)}
                className="btn-pill-amber text-xs sm:text-sm"
              >
                <Zap className="w-4 h-4 text-amber-600" />
                <span>Latihan 2 Menit</span>
              </button>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-slate-700">
              Progres Kurikulum:{" "}
              <strong className="text-[#1B365D] font-mono tabular-nums">
                {completedCount} / {CURRICULUM.length} Modul Tuntas
              </strong>
            </span>
            <span className="text-slate-500 font-mono tabular-nums">{pct}%</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-[#EFECE5] overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
              className="h-full bg-[#1B365D] rounded-full"
            />
          </div>
        </div>
      </section>

      {/* 1-Row Section Filter */}
      <div className="flex flex-wrap items-center gap-1.5">
        {SECTION_FILTERS.map((f) => {
          const Icon = f.icon;
          const active = sectionFilter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setSectionFilter(f.id)}
              className={`relative inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full text-xs sm:text-sm font-bold transition-colors ${
                active
                  ? "text-white"
                  : "bg-white border border-[#E5E2DA] text-slate-700 hover:border-[#1B365D]/40"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="curriculum-filter-pill"
                  transition={{ type: "spring", stiffness: 440, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-[#1B365D] shadow-sm"
                />
              )}
              <Icon className="w-3.5 h-3.5 relative z-10" />
              <span className="relative z-10">{f.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3-Phase Module Grid */}
      <div className="space-y-6">
        {PHASES.map((phase) => {
          const phaseModules = CURRICULUM.map((m, idx) => ({
            ...m,
            globalNum: idx + 1,
          })).filter(
            (m) =>
              m.level === phase.level &&
              (sectionFilter === "All" || m.section === sectionFilter)
          );

          if (phaseModules.length === 0) return null;

          return (
            <section key={phase.level} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg sm:text-xl font-extrabold text-slate-900">
                    {phase.title}
                  </h3>
                  <p className="text-xs text-slate-600">{phase.desc}</p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full border text-xs font-bold ${phase.badgeClass}`}
                >
                  {phaseModules.length} Modul
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {phaseModules.map((mod) => {
                  const modProg = moduleProgress[mod.id] || {};
                  const totalQ = mod.questions?.length || 0;
                  const ansCount = Object.keys(modProg.answers || {}).length;
                  const isDone = Boolean(modProg.completed);
                  const isLast = lastModuleId === mod.id;

                  return (
                    <motion.button
                      key={mod.id}
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.985 }}
                      transition={{ type: "spring", stiffness: 420, damping: 28 }}
                      onClick={() => openModule(mod.id)}
                      className={`card-elevated h-full group text-left rounded-2xl border p-4 flex items-start justify-between gap-3 ${
                        isDone
                          ? "bg-emerald-50/40 border-emerald-200 hover:border-emerald-400 hover:shadow-md"
                          : isLast
                          ? "bg-white border-[#1B365D] ring-1 ring-[#1B365D]/15 shadow-xs hover:shadow-md"
                          : "bg-white border-[#E5E2DA] hover:border-[#1B365D]/50 shadow-2xs hover:shadow-md"
                      }`}
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                          <span className="px-2 py-0.5 rounded-md bg-[#F2F0EA] text-slate-800 font-mono tabular-nums">
                            {String(mod.globalNum).padStart(2, "0")}
                          </span>
                          <span className={`px-2 py-0.5 rounded-md ${SECTION_BADGE[mod.section] || "bg-[#EEF2F6] text-[#1B365D]"}`}>
                            {mod.section}
                          </span>
                          {isDone ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Tuntas
                            </span>
                          ) : ansCount > 0 ? (
                            <span className="text-amber-700 font-mono tabular-nums">
                              {ansCount}/{totalQ} soal
                            </span>
                          ) : (
                            <span className="text-slate-400">Belum</span>
                          )}
                        </div>
                        <h4 className="font-bold text-sm sm:text-[15px] text-slate-900 group-hover:text-[#1B365D] leading-snug">
                          {mod.title}
                        </h4>
                      </div>

                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#1B365D] shrink-0 mt-1 transition-transform group-hover:translate-x-0.5" />
                    </motion.button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <MicroDrillModal
        isOpen={microOpen}
        onClose={() => setMicroOpen(false)}
        sfxEnabled={sfxEnabled}
        onRecordAttempt={onRecordAttempt}
      />
    </div>
  );
}
