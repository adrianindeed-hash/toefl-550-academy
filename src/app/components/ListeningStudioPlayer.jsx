"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Headphones,
  Volume2,
  Play,
  RotateCcw,
  Clock,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  ChevronRight,
  Sparkles,
  AlertTriangle,
} from "lucide-react";
import { LISTENING_PART_A_BANK } from "../data/listeningPartABank";
import { LISTENING_PART_BC_BANK } from "../data/upgradeBank";
import { playCorrectChime, playWrongThud } from "../lib/soundFx";

function playSoftChime() {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.32);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.34);
  } catch {
    // Abaikan jika AudioContext tidak tersedia
  }
}

function speakFallbackLines(lines, rate = 1.0, onEnd) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    if (onEnd) onEnd();
    return;
  }
  window.speechSynthesis.cancel();
  const queue = lines.filter(Boolean);
  if (queue.length === 0) {
    if (onEnd) onEnd();
    return;
  }

  let idx = 0;
  const speakNext = () => {
    if (idx >= queue.length) {
      if (onEnd) onEnd();
      return;
    }
    const item = queue[idx];
    const utter = new SpeechSynthesisUtterance(item.text);
    utter.lang = "en-US";
    utter.rate = rate;
    utter.pitch = item.speaker === "Woman" ? 1.12 : item.speaker === "Narrator" ? 0.92 : 0.96;
    utter.onend = () => {
      idx += 1;
      setTimeout(speakNext, 350);
    };
    utter.onerror = () => {
      if (onEnd) onEnd();
    };
    window.speechSynthesis.speak(utter);
  };
  speakNext();
}

const PARAPHRASE_DRILL = [
  { id: "pp-01", spoken: "I couldn't agree with you more.", options: ["She strongly disagrees.", "She completely agrees.", "She needs more time to think.", "She wants to hear it again."], ans: 1, tip: "'couldn't agree more' = double negative bermakna 100% setuju." },
  { id: "pp-02", spoken: "That's out of the question right now.", options: ["It is completely impossible.", "It wasn't on the exam.", "She forgot to ask.", "The answer is obvious."], ans: 0, tip: "'out of the question' = mustahil / tidak mungkin dilakukan." },
  { id: "pp-03", spoken: "I'm afraid I'm broke until Friday.", options: ["He injured his arm.", "He has no money right now.", "He broke his phone.", "He is afraid of Friday's test."], ans: 1, tip: "'broke' dalam percakapan kampus berarti kehabisan uang." },
  { id: "pp-04", spoken: "You can say that again!", options: ["Please repeat the sentence.", "I totally agree with you.", "You spoke too softly.", "That is a strange story."], ans: 1, tip: "'You can say that again!' adalah idiom persetujuan penuh." },
  { id: "pp-05", spoken: "I wish I had studied harder for the quiz.", options: ["She studied very hard.", "She regrets not studying enough.", "She passed with ease.", "The quiz was canceled."], ans: 1, tip: "'I wish I had...' menyatakan penyesalan atas hal yang tidak terjadi di masa lalu." },
  { id: "pp-06", spoken: "It's now or never to take her seminar.", options: ["The seminar is canceled.", "This is his only remaining chance.", "He never wants to take it.", "The class meets every day."], ans: 1, tip: "'now or never' = kesempatan terakhir yang tidak terulang." },
  { id: "pp-07", spoken: "He barely made it to the train on time.", options: ["He missed the train.", "He almost missed the train.", "He arrived an hour early.", "He took a bus instead."], ans: 1, tip: "'barely made it' = nyaris terlambat / hampir saja tidak sempat." },
  { id: "pp-08", spoken: "Let's call it a day and finish tomorrow.", options: ["Stop working for today.", "Call someone on the phone.", "Work through the night.", "Schedule a morning call."], ans: 0, tip: "'call it a day' = menyudahi pekerjaan untuk hari ini." },
  { id: "pp-09", spoken: "I'm all ears—tell me what happened.", options: ["He has an earache.", "He is listening attentively.", "He doesn't care at all.", "He is wearing headphones."], ans: 1, tip: "'I'm all ears' = siap mendengarkan dengan penuh perhatian." },
  { id: "pp-10", spoken: "The dorm couldn't be noisier tonight.", options: ["The dorm is very quiet.", "The dorm is extremely loud.", "Nobody is in the dorm.", "She likes the loud music."], ans: 1, tip: "'couldn't be noisier' = superlatif negatif bermakna sangat bising." },
  { id: "pp-11", spoken: "Why don't I give you a hand with those boxes?", options: ["He wants to clap.", "He is offering to help carry them.", "He needs a bandage.", "He refuses to touch the boxes."], ans: 1, tip: "'give someone a hand' = menawarkan bantuan." },
  { id: "pp-12", spoken: "I'll pass on dessert this evening.", options: ["She wants two desserts.", "She declines eating dessert.", "She will pass the plate.", "She baked a cake."], ans: 1, tip: "'pass on [something]' = menolak dengan sopan." },
  { id: "pp-13", spoken: "She's been under the weather all week.", options: ["She loves rainy days.", "She has been feeling sick.", "She works outdoors.", "She forgot her umbrella."], ans: 1, tip: "'under the weather' = kurang sehat / sedang sakit." },
  { id: "pp-14", spoken: "That assignment was a piece of cake.", options: ["She ate cake while studying.", "The assignment was very easy.", "The assignment was too long.", "She forgot the bakery."], ans: 1, tip: "'a piece of cake' = sangat mudah." },
  { id: "pp-15", spoken: "I'm not quite up to going out tonight.", options: ["She doesn't feel well enough to go out.", "She is already downstairs.", "She wants to go out early.", "She forgot her coat."], ans: 0, tip: "'not up to [doing something]' = tidak cukup fit / tidak berminat melakukannya." },
  { id: "pp-16", spoken: "It slipped my mind completely!", options: ["She dropped her notebook.", "She completely forgot about it.", "She changed her opinion.", "She memorized every detail."], ans: 1, tip: "'slip one's mind' = lupa." },
  { id: "pp-17", spoken: "You're telling me! The exam was brutal.", options: ["Please explain the exam.", "He strongly agrees that it was hard.", "He didn't take the exam.", "He thinks it was easy."], ans: 1, tip: "'You're telling me!' = ungkapan setuju kuat ('Benar sekali!')." },
  { id: "pp-18", spoken: "We're running short on printer paper.", options: ["The paper is too small.", "Almost out of printer paper.", "They need to run faster.", "The printer is brand new."], ans: 1, tip: "'run short on' = persediaannya hampir habis." },
  { id: "pp-19", spoken: "I have my hands full with two lab reports.", options: ["She is carrying lab equipment.", "She is very busy right now.", "She finished both reports.", "She dropped her folders."], ans: 1, tip: "'have one's hands full' = sedang sangat sibuk." },
  { id: "pp-20", spoken: "It's up in the air whether we'll travel.", options: ["They already booked a flight.", "The plan is still undecided.", "They are currently flying.", "The trip was canceled."], ans: 1, tip: "'up in the air' = belum pasti / masih menggantung." },
];

export default function ListeningStudioPlayer({
  sfxEnabled = true,
  onRecordAttempt,
  onAskLecturer,
}) {
  const [audioChecked, setAudioChecked] = useState(false);
  const [checkingAudio, setCheckingAudio] = useState(false);

  const [partTab, setPartTab] = useState("partA"); // "partA" | "partBC"
  const [mode, setMode] = useState("lab"); // "lab" | "exam"
  const [playbackRate, setPlaybackRate] = useState(1.0);

  // Part A state
  const [partAIdx, setPartAIdx] = useState(0);
  const [selectedA, setSelectedA] = useState(null);
  const [showTranscriptA, setShowTranscriptA] = useState(false);
  const [partAWrongIds, setPartAWrongIds] = useState([]);
  const [partAWrongOnly, setPartAWrongOnly] = useState(false);

  // Paraphrase drill state
  const [paraIdx, setParaIdx] = useState(0);
  const [paraChoice, setParaChoice] = useState(null);

  // Part B/C state
  const [setIdx, setSetIdx] = useState(0);
  const [qIdxBC, setQIdxBC] = useState(0);
  const [bcPhase, setBcPhase] = useState("idle"); // "idle" | "curistart" | "talk" | "question" | "done"
  const [curiStartSec, setCuriStartSec] = useState(6);
  const [answersBC, setAnswersBC] = useState({});
  const [showTranscriptBC, setShowTranscriptBC] = useState(false);

  // Shared audio & timer state
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  const [usingFallback, setUsingFallback] = useState(false);
  const [timerSec, setTimerSec] = useState(null);

  const audioRef = useRef(null);
  const timerRef = useRef(null);
  const curiRef = useRef(null);
  const checkTimeoutRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled || typeof window === "undefined") return;
      try {
        if (window.sessionStorage.getItem("toefl550_audio_checked") === "1") {
          setAudioChecked(true);
        }
      } catch {
        // Ignore sessionStorage errors
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const partAList =
    partAWrongOnly && partAWrongIds.length > 0
      ? LISTENING_PART_A_BANK.filter((item) => partAWrongIds.includes(item.id))
      : LISTENING_PART_A_BANK;
  const currentA = partAList[partAIdx] || partAList[0];
  const currentSet = LISTENING_PART_BC_BANK[setIdx];
  const currentQBC = currentSet.questions[qIdxBC];

  const stopAllAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (curiRef.current) {
      clearInterval(curiRef.current);
      curiRef.current = null;
    }
    if (checkTimeoutRef.current) {
      clearTimeout(checkTimeoutRef.current);
      checkTimeoutRef.current = null;
    }
    setIsPlaying(false);
    setTimerSec(null);
  }, []);

  useEffect(() => {
    return () => stopAllAudio();
  }, [stopAllAudio]);

  // Preload audio soal berikutnya di background (0 detik loading)
  useEffect(() => {
    if (typeof window === "undefined" || !audioChecked) return;
    if (partTab === "partA") {
      const nextItem = LISTENING_PART_A_BANK[partAIdx + 1];
      if (nextItem?.audioUrl) {
        const pre = new Audio(nextItem.audioUrl);
        pre.preload = "auto";
      }
    } else {
      const nextQ = currentSet.questions[qIdxBC + 1];
      if (nextQ) {
        const pre = new Audio(`/audio/listening/${nextQ.id}.mp3`);
        pre.preload = "auto";
      }
    }
  }, [audioChecked, partTab, partAIdx, currentSet, qIdxBC]);

  const startExamCountdown = useCallback((onExpire) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setTimerSec(12);
    timerRef.current = setInterval(() => {
      setTimerSec((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(timerRef.current);
          timerRef.current = null;
          if (onExpire) onExpire();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  const playMp3WithFallback = useCallback(
    ({ url, fallbackLines, rate = 1.0, markPlayed = true, onEnded }) => {
      stopAllAudio();
      setIsPlaying(true);
      setUsingFallback(false);

      const audio = new Audio(url);
      audio.playbackRate = mode === "exam" ? 1.0 : rate;
      audioRef.current = audio;

      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        setIsPlaying(false);
        if (markPlayed) {
          setHasPlayedOnce(true);
        }
        if (onEnded) onEnded();
      };

      audio.onended = finish;
      audio.onerror = () => {
        if (settled) return;
        setUsingFallback(true);
        speakFallbackLines(
          fallbackLines,
          mode === "exam" ? 1.0 : rate,
          finish
        );
      };

      audio.play().catch(() => {
        if (settled) return;
        setUsingFallback(true);
        speakFallbackLines(
          fallbackLines,
          mode === "exam" ? 1.0 : rate,
          finish
        );
      });
    },
    [mode, stopAllAudio]
  );

  const completeAudioCheck = useCallback(() => {
    if (checkTimeoutRef.current) {
      clearTimeout(checkTimeoutRef.current);
      checkTimeoutRef.current = null;
    }
    setCheckingAudio(false);
    setHasPlayedOnce(false);
    setAudioChecked(true);
    if (typeof window !== "undefined") {
      try {
        window.sessionStorage.setItem("toefl550_audio_checked", "1");
      } catch {
        // Ignore sessionStorage errors
      }
    }
  }, []);

  // Layar Cek Volume & Headphone (pembuka kunci autoplay HP/Safari)
  const handleAudioCheck = () => {
    playSoftChime();
    setCheckingAudio(true);
    if (checkTimeoutRef.current) clearTimeout(checkTimeoutRef.current);
    checkTimeoutRef.current = setTimeout(() => {
      stopAllAudio();
      completeAudioCheck();
    }, 4500);

    playMp3WithFallback({
      url: "/audio/listening/test-audio.mp3",
      fallbackLines: [
        {
          speaker: "Narrator",
          text: "Audio check. If you can hear this voice clearly, adjust your volume and click Start Listening Test.",
        },
      ],
      rate: 1.0,
      markPlayed: false,
      onEnded: completeAudioCheck,
    });
  };

  // Putar soal Part A
  const handlePlayPartA = () => {
    if (mode === "exam" && hasPlayedOnce) return;
    playSoftChime();
    const fallbackLines = [
      ...currentA.dialogue,
      { speaker: "Narrator", text: `Number ${partAIdx + 1}. ${currentA.question}` },
    ];
    playMp3WithFallback({
      url: currentA.audioUrl,
      fallbackLines,
      rate: playbackRate,
      onEnded: () => {
        if (mode === "exam") {
          startExamCountdown(() => {
            setSelectedA((prev) => (prev === null ? -1 : prev));
          });
        }
      },
    });
  };

  const handleAnswerPartA = (optionIdx) => {
    if (selectedA !== null) return;
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setSelectedA(optionIdx);
    const isCorrect = optionIdx === currentA.answerIndex;
    if (isCorrect) {
      playCorrectChime(sfxEnabled);
      setPartAWrongIds((prev) => prev.filter((id) => id !== currentA.id));
    } else {
      playWrongThud(sfxEnabled);
      setPartAWrongIds((prev) =>
        prev.includes(currentA.id) ? prev : [...prev, currentA.id]
      );
    }
    if (onRecordAttempt) {
      onRecordAttempt({
        id: currentA.id,
        section: "Listening",
        topic: currentA.topic,
        prompt: `${currentA.dialogue[1].speaker}: "${currentA.dialogue[1].text}" → ${currentA.question}`,
        correctAnswer: currentA.options[currentA.answerIndex],
        explanation: currentA.explanation,
        isCorrect,
      });
    }
  };

  const handleNextPartA = () => {
    stopAllAudio();
    setSelectedA(null);
    setHasPlayedOnce(false);
    setShowTranscriptA(false);
    setPartAIdx((prev) => (prev + 1) % partAList.length);
  };

  // Mulai Paket Part B/C dengan Fase "Curi Start" 6 Detik
  const handleStartPartBC = () => {
    stopAllAudio();
    setAnswersBC({});
    setQIdxBC(0);
    setShowTranscriptBC(false);
    setBcPhase("curistart");
    setCuriStartSec(6);

    curiRef.current = setInterval(() => {
      setCuriStartSec((prev) => {
        if (prev <= 1) {
          clearInterval(curiRef.current);
          curiRef.current = null;
          playPartBCTalk();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const playPartBCTalk = () => {
    playSoftChime();
    setBcPhase("talk");
    const fallbackLines = [
      { speaker: "Narrator", text: currentSet.intro },
      ...currentSet.script,
    ];
    playMp3WithFallback({
      url: `/audio/listening/${currentSet.id}-talk.mp3`,
      fallbackLines,
      rate: playbackRate,
      onEnded: () => {
        setBcPhase("question");
        playPartBCQuestion(0);
      },
    });
  };

  const playPartBCQuestion = (index) => {
    const q = currentSet.questions[index];
    if (!q) {
      setBcPhase("done");
      return;
    }
    setQIdxBC(index);
    playMp3WithFallback({
      url: `/audio/listening/${q.id}.mp3`,
      fallbackLines: [
        { speaker: "Narrator", text: `Question ${index + 1}. ${q.prompt}` },
      ],
      rate: playbackRate,
      onEnded: () => {
        if (mode === "exam") {
          startExamCountdown(() => {
            setAnswersBC((prev) =>
              prev[q.id] !== undefined ? prev : { ...prev, [q.id]: -1 }
            );
          });
        }
      },
    });
  };

  const handleAnswerPartBC = (q, optIdx) => {
    if (answersBC[q.id] !== undefined) return;
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setAnswersBC((prev) => ({ ...prev, [q.id]: optIdx }));
    const isCorrect = optIdx === q.answerIndex;
    if (isCorrect) playCorrectChime(sfxEnabled);
    else playWrongThud(sfxEnabled);
    if (onRecordAttempt) {
      onRecordAttempt({
        id: q.id,
        section: "Listening",
        topic: q.topic,
        prompt: `[${currentSet.title}] ${q.prompt}`,
        correctAnswer: q.options[q.answerIndex],
        explanation: q.explanation,
        isCorrect,
      });
    }
  };

  // Layar awal Cek Volume & Headphone
  if (!audioChecked) {
    return (
      <div className="bg-[#162B4D] text-white rounded-2xl p-6 sm:p-8 border border-[#233E68] shadow-sm">
        <div className="max-w-xl mx-auto text-center space-y-5">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-amber-300">
            <Headphones className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <span className="inline-block text-[11px] font-bold uppercase tracking-[0.14em] text-amber-300">
              TOEFL ITP Listening Studio
            </span>
            <h2 className="text-2xl font-bold tracking-tight">
              Cek Volume &amp; Headphone Sebelum Mulai
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Klik tombol di bawah untuk mengetes suara Narrator Amerika sekaligus
              membuka kunci pemutar otomatis di HP / Safari agar transisi soal
              berjalan mulus seperti ujian ETS asli.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <button
              type="button"
              onClick={handleAudioCheck}
              disabled={checkingAudio}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold transition disabled:opacity-60"
            >
              <Volume2 className="w-5 h-5" />
              {checkingAudio ? "Memutar Tes Audio..." : "Tes Suara & Masuk Studio"}
            </button>
            <button
              type="button"
              onClick={() => {
                stopAllAudio();
                completeAudioCheck();
              }}
              className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 text-sm font-medium transition"
            >
              Lewati Cek Audio
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header Kontrol Part & Mode */}
      <div className="bg-white rounded-2xl border border-[#E5E2DA] p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              stopAllAudio();
              setPartTab("partA");
              setHasPlayedOnce(false);
            }}
            className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs sm:text-sm font-semibold transition ${
              partTab === "partA"
                ? "bg-[#1B365D] text-white shadow-2xs"
                : "bg-[#F2F0EA] text-slate-700 hover:bg-[#E8E4DA]"
            }`}
          >
            Part A (Short)
          </button>
          <button
            type="button"
            onClick={() => {
              stopAllAudio();
              setPartTab("partBC");
              setBcPhase("idle");
            }}
            className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs sm:text-sm font-semibold transition ${
              partTab === "partBC"
                ? "bg-[#1B365D] text-white shadow-2xs"
                : "bg-[#F2F0EA] text-slate-700 hover:bg-[#E8E4DA]"
            }`}
          >
            Part B &amp; C
          </button>
          <button
            type="button"
            onClick={() => {
              stopAllAudio();
              setPartTab("paraphrase");
            }}
            className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs sm:text-sm font-semibold transition ${
              partTab === "paraphrase"
                ? "bg-teal-700 text-white shadow-2xs"
                : "bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100"
            }`}
          >
            Tebak Parafrase (20)
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-[#F2F0EA] p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                stopAllAudio();
                setMode("lab");
                setHasPlayedOnce(false);
              }}
              className={`px-3 py-2 min-h-[40px] rounded-lg transition ${
                mode === "lab"
                  ? "bg-white text-[#1B365D] shadow-2xs"
                  : "text-slate-600"
              }`}
            >
              Mode Lab
            </button>
            <button
              type="button"
              onClick={() => {
                stopAllAudio();
                setMode("exam");
                setHasPlayedOnce(false);
              }}
              className={`px-3 py-2 min-h-[40px] rounded-lg transition ${
                mode === "exam"
                  ? "bg-rose-600 text-white shadow-2xs"
                  : "text-slate-600"
              }`}
            >
              Mode Ujian (1x Play)
            </button>
          </div>

          {mode === "lab" && (
            <div className="inline-flex items-center gap-1 bg-[#F2F0EA] rounded-xl p-1 text-xs font-semibold font-mono tabular-nums">
              {[0.85, 1.0, 1.15].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setPlaybackRate(r)}
                  className={`px-3 py-2 min-h-[40px] min-w-[40px] rounded-lg transition ${
                    playbackRate === r
                      ? "bg-[#1B365D] text-white"
                      : "text-slate-600 hover:bg-white"
                  }`}
                >
                  {r}x
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {usingFallback && (
        <div className="flex items-center gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            Audio studio sedang memakai suara cadangan browser agar latihan tetap berjalan lancar.
          </span>
        </div>
      )}

      {/* ==================== PART A ==================== */}
      {partTab === "partA" && (
        <div className="bg-white rounded-2xl border border-[#E5E2DA] p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold font-mono tabular-nums bg-[#1B365D]/10 text-[#1B365D]">
                Soal {partAIdx + 1} / {LISTENING_PART_A_BANK.length}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F2F0EA] text-slate-700">
                {currentA.level}
              </span>
              {selectedA !== null && (
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                  Jebakan: {currentA.trapType}
                </span>
              )}
            </div>

            {partAWrongIds.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  stopAllAudio();
                  setSelectedA(null);
                  setHasPlayedOnce(false);
                  setShowTranscriptA(false);
                  setPartAIdx(0);
                  setPartAWrongOnly((v) => !v);
                }}
                className={`px-3 py-1.5 min-h-[36px] rounded-full text-xs font-bold transition ${
                  partAWrongOnly
                    ? "bg-rose-600 text-white"
                    : "bg-rose-50 border border-rose-200 text-rose-800 hover:bg-rose-100"
                }`}
              >
                {partAWrongOnly
                  ? `Semua (${LISTENING_PART_A_BANK.length})`
                  : `Salah Saja (${partAWrongIds.length})`}
              </button>
            )}

            {timerSec !== null && (
              <div
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold font-mono tabular-nums ${
                  timerSec <= 4
                    ? "bg-rose-100 text-rose-700 animate-pulse"
                    : "bg-[#1B365D]/10 text-[#1B365D]"
                }`}
              >
                <svg className="w-5 h-5 -rotate-90" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
                  <circle
                    cx="12"
                    cy="12"
                    r="9"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeDasharray="56.55"
                    strokeDashoffset={56.55 * (1 - Math.max(0, Math.min(12, timerSec)) / 12)}
                    strokeLinecap="round"
                  />
                </svg>
                <span>{timerSec}s</span>
              </div>
            )}
          </div>

          {/* Panel Pemutar Audio Part A */}
          <div className="rounded-xl bg-[#162B4D] border border-[#233E68] text-white p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                  isPlaying ? "bg-amber-400 text-slate-950" : "bg-white/10 text-amber-300"
                }`}
              >
                {isPlaying ? (
                  <div className="flex items-end gap-1 h-5" aria-label="Audio sedang diputar">
                    <span className="eq-bar w-1 h-5 rounded-full bg-slate-950" style={{ animationDelay: "0ms" }} />
                    <span className="eq-bar w-1 h-4 rounded-full bg-slate-950" style={{ animationDelay: "180ms" }} />
                    <span className="eq-bar w-1 h-5 rounded-full bg-slate-950" style={{ animationDelay: "340ms" }} />
                    <span className="eq-bar w-1 h-3 rounded-full bg-slate-950" style={{ animationDelay: "120ms" }} />
                  </div>
                ) : (
                  <Volume2 className="w-6 h-6" />
                )}
              </div>
              <div>
                <p className="font-semibold text-sm">
                  {isPlaying
                    ? "Audio sedang diputar—fokus ke Pembicara ke-2..."
                    : mode === "exam" && hasPlayedOnce
                    ? "Audio selesai (Mode Ujian: terkunci 1x putar)"
                    : hasPlayedOnce && mode === "lab"
                    ? "Audio selesai diputar. Klik Putar Ulang jika perlu."
                    : "Klik Putar Audio untuk mendengarkan percakapan & pertanyaan"}
                </p>
                <p className="text-xs text-slate-300">
                  {mode === "exam"
                    ? "Mode Ujian ETS: 1x Putar → Timer 12 detik otomatis"
                    : `Mode Lab: Kecepatan ${playbackRate}x · Bebas ulang & buka transkrip`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handlePlayPartA}
              disabled={isPlaying || (mode === "exam" && hasPlayedOnce)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm transition disabled:opacity-45"
            >
              {hasPlayedOnce && mode === "lab" ? (
                <RotateCcw className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4" />
              )}
              {isPlaying
                ? "Memutar..."
                : hasPlayedOnce && mode === "lab"
                ? "Putar Ulang"
                : "Putar Audio"}
            </button>
          </div>

          {/* Pilihan Jawaban A-D */}
          <div className="space-y-2.5">
            {currentA.options.map((opt, idx) => {
              const letter = String.fromCharCode(65 + idx);
              const isSelected = selectedA === idx;
              const isCorrectOpt = idx === currentA.answerIndex;

              let style =
                "border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 text-slate-800";
              if (selectedA !== null) {
                if (isCorrectOpt) {
                  style =
                    "border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold";
                } else if (isSelected) {
                  style = "border-rose-400 bg-rose-50 text-rose-900";
                } else {
                  style = "border-slate-200 bg-slate-50/60 text-slate-500";
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleAnswerPartA(idx)}
                  disabled={selectedA !== null}
                  className={`w-full text-left p-4 rounded-2xl border-2 transition flex items-center justify-between gap-3 ${style}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-xs font-bold shrink-0">
                      {letter}
                    </span>
                    <span className="text-sm sm:text-base">{opt}</span>
                  </div>
                  {selectedA !== null && isCorrectOpt && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  )}
                  {selectedA !== null && isSelected && !isCorrectOpt && (
                    <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Pembahasan, Sorot Pembicara ke-2, & Peta Parafrase */}
          {(selectedA !== null || (mode === "lab" && showTranscriptA)) && (
            <div
              className={`rounded-2xl border p-5 space-y-4 ${
                selectedA === currentA.answerIndex
                  ? "border-emerald-200 bg-emerald-50/40 animate-correct-pop"
                  : selectedA !== null
                  ? "border-rose-200 bg-rose-50/40 animate-wrong-shake"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Transkrip & Sorotan Kalimat Kunci
                </p>
                {currentA.dialogue.map((line, i) => {
                  const isKey = i === currentA.keySpeakerIndex;
                  return (
                    <div
                      key={i}
                      className={`p-3 rounded-xl text-sm ${
                        isKey
                          ? "bg-amber-100/80 border border-amber-300 text-slate-900 font-medium"
                          : "bg-white border border-slate-200 text-slate-700"
                      }`}
                    >
                      <span className="font-bold mr-2">{line.speaker}:</span>
                      &ldquo;{line.text}&rdquo;
                      {isKey && (
                        <span className="ml-2 inline-block px-2 py-0.5 text-[11px] font-bold rounded bg-amber-500 text-white">
                          Kunci Jawaban
                        </span>
                      )}
                    </div>
                  );
                })}
                <p className="text-xs text-slate-600 italic pt-1">
                  Narrator: {currentA.question}
                </p>
              </div>

              {selectedA !== null && (
                <>
                  {/* Kotak Peta Parafrase */}
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-blue-800 uppercase">
                      <Sparkles className="w-4 h-4" />
                      Peta Parafrase (Audio → Opsi Benar)
                    </div>
                    <div className="space-y-1.5">
                      {currentA.paraphraseMap.map((pair, idx) => (
                        <div
                          key={idx}
                          className="flex flex-wrap items-center gap-2 text-sm"
                        >
                          <span className="px-2.5 py-1 rounded-lg bg-white border border-blue-200 font-medium text-slate-800">
                            &ldquo;{pair.audio}&rdquo;
                          </span>
                          <span className="text-blue-600 font-bold">→</span>
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 font-semibold">
                            {pair.option}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="text-sm text-slate-700 space-y-2">
                    <p>
                      <span className="font-bold text-rose-700">
                        Waspada Jebakan:{" "}
                      </span>
                      {currentA.trapNote}
                    </p>
                    <p>{currentA.explanation}</p>
                    {onAskLecturer && (
                      <button
                        type="button"
                        onClick={() => {
                          const keyLine =
                            currentA.dialogue[currentA.keySpeakerIndex]?.text ||
                            "";
                          onAskLecturer(
                            `Bedah soal Listening Part A (${currentA.topic}) ini dong. Pembicara kedua bilang: "${keyLine}". Pertanyaan: "${currentA.question}". Jawaban benar: "${currentA.options[currentA.answerIndex]}". Jelaskan pola parafrasenya dan jebakan bunyinya.`
                          );
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white border border-[#D4DCE6] text-[#1B365D] hover:bg-[#EEF2F6] text-xs font-bold transition"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Bedah Parafrase dengan Lecturer AI</span>
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {mode === "lab" ? (
              <button
                type="button"
                onClick={() => setShowTranscriptA((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl text-xs font-semibold text-slate-600 hover:text-[#1B365D] hover:bg-[#F2F0EA] transition"
              >
                {showTranscriptA ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
                {showTranscriptA ? "Sembunyikan Transkrip" : "Intip Transkrip (Mode Lab)"}
              </button>
            ) : (
              <span className="text-xs text-slate-500 flex items-center gap-1">
                <ShieldAlert className="w-4 h-4 text-rose-500" />
                Transkrip otomatis terbuka setelah memilih jawaban.
              </span>
            )}

            <button
              onClick={handleNextPartA}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition"
            >
              Soal Berikutnya
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ==================== PART B & C ==================== */}
      {partTab === "partBC" && (
        <div className="space-y-4">
          {/* Pemilih Paket Audio */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {LISTENING_PART_BC_BANK.map((set, idx) => (
              <button
                key={set.id}
                type="button"
                onClick={() => {
                  stopAllAudio();
                  setSetIdx(idx);
                  setBcPhase("idle");
                  setAnswersBC({});
                  setQIdxBC(0);
                }}
                className={`p-3.5 rounded-xl border text-left transition ${
                  setIdx === idx
                    ? "bg-[#1B365D]/5 border-[#1B365D] ring-1 ring-[#1B365D]/30"
                    : "bg-white border-[#E5E2DA] hover:border-[#1B365D]/50"
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                  <span className="text-[#1B365D]">{set.part}</span>
                  <span className="text-slate-500 font-mono tabular-nums">{set.questions.length} Soal</span>
                </div>
                <p className="text-sm font-semibold text-slate-800 line-clamp-1">
                  {set.title}
                </p>
              </button>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-[#E5E2DA] p-5 sm:p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold text-[#1B365D] uppercase tracking-[0.1em]">
                  {currentSet.part} · {currentSet.category} · {currentSet.level}
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                  {currentSet.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={handleStartPartBC}
                disabled={bcPhase === "curistart" || bcPhase === "talk"}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1B365D] hover:bg-[#142947] text-white text-sm font-semibold transition disabled:opacity-50"
              >
                <Play className="w-4 h-4" />
                {bcPhase === "idle"
                  ? "Mulai (Curi Start 6 dtk → Audio)"
                  : "Ulangi Paket Ini"}
              </button>
            </div>

            {/* Banner Status Fase Curi Start / Audio Berputar */}
            {bcPhase === "curistart" && (
              <div className="rounded-xl bg-amber-50 border border-amber-300 p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-amber-950 text-sm">
                    FASE CURI START: Pindai pilihan jawaban di bawah
                  </p>
                  <p className="text-xs text-amber-800">
                    Tangkap kata kunci opsi sebelum audio {currentSet.part} otomatis
                    mulai.
                  </p>
                </div>
                <span className="w-11 h-11 rounded-xl bg-amber-500 text-white font-black font-mono tabular-nums text-lg flex items-center justify-center shrink-0">
                  {curiStartSec}
                </span>
              </div>
            )}

            {bcPhase === "talk" && (
              <div className="rounded-xl bg-[#162B4D] border border-[#233E68] text-white p-4 flex items-center gap-3">
                <Volume2 className="w-6 h-6 text-amber-300 animate-pulse shrink-0" />
                <div>
                  <p className="font-semibold text-sm">
                    Audio {currentSet.part} sedang diputar...
                  </p>
                  <p className="text-xs text-slate-300">
                    Dengarkan gagasan utama, masalah, dan detail penting. Setelah
                    selesai, Narrator akan membacakan {currentSet.questions.length}{" "}
                    pertanyaan berurutan.
                  </p>
                </div>
              </div>
            )}

            {/* Daftar Pertanyaan Terikat dalam 1 Audio */}
            <div className="space-y-4">
              {currentSet.questions.map((q, idx) => {
                const chosen = answersBC[q.id];
                const isActiveQ = bcPhase === "question" && qIdxBC === idx;

                return (
                  <div
                    key={q.id}
                    className={`rounded-xl border p-4 space-y-3 transition ${
                      isActiveQ
                        ? "border-[#1B365D] bg-[#1B365D]/[0.04] ring-1 ring-[#1B365D]/30"
                        : "border-[#E5E2DA] bg-[#FAF9F5]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#1B365D]">
                        Pertanyaan {idx + 1} · {q.topic}
                      </span>
                      <div className="flex items-center gap-2">
                        {isActiveQ && timerSec !== null && (
                          <span className="text-xs font-bold font-mono tabular-nums px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700">
                            {timerSec} dtk
                          </span>
                        )}
                        {(mode === "lab" || bcPhase === "question" || bcPhase === "done") && (
                          <button
                            type="button"
                            onClick={() => playPartBCQuestion(idx)}
                            className="text-xs font-semibold text-[#1B365D] hover:underline inline-flex items-center gap-1"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                            Putar Pertanyaan {idx + 1}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Di Mode Ujian, teks pertanyaan disembunyikan saat Curi Start & Talk persis buku soal ETS */}
                    <p className="text-sm font-semibold text-slate-900">
                      {mode === "exam" && (bcPhase === "curistart" || bcPhase === "talk")
                        ? "(Pertanyaan dibacakan setelah audio selesai—scan opsi jawaban di bawah)"
                        : q.prompt}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, optIdx) => {
                        const letter = String.fromCharCode(65 + optIdx);
                        const isPicked = chosen === optIdx;
                        const isRight = optIdx === q.answerIndex;

                        let cls =
                          "bg-white border-slate-200 hover:border-blue-400 text-slate-800";
                        if (chosen !== undefined) {
                          if (isRight) {
                            cls =
                              "bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold";
                          } else if (isPicked) {
                            cls = "bg-rose-50 border-rose-400 text-rose-900";
                          } else {
                            cls = "bg-slate-50 border-slate-200 text-slate-500";
                          }
                        }

                        return (
                          <button
                            key={optIdx}
                            onClick={() => handleAnswerPartBC(q, optIdx)}
                            disabled={
                              chosen !== undefined ||
                              bcPhase === "curistart" ||
                              bcPhase === "talk"
                            }
                            className={`text-left p-3 rounded-xl border text-xs sm:text-sm transition flex items-start gap-2 ${cls}`}
                          >
                            <span className="font-bold">{letter}.</span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {chosen !== undefined && (
                      <div className="text-xs text-slate-700 bg-white border border-[#E5E2DA] rounded-xl p-3 space-y-2">
                        <p>
                          <span className="font-bold text-emerald-700">
                            Pembahasan:{" "}
                          </span>
                          {q.explanation}
                        </p>
                        {onAskLecturer && (
                          <button
                            type="button"
                            onClick={() =>
                              onAskLecturer(
                                `Bedah soal Listening ${currentSet.part} ("${currentSet.title}") ini: "${q.prompt}". Kenapa jawaban yang benar adalah "${q.options[q.answerIndex]}"?`
                              )
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EEF2F6] border border-[#D4DCE6] text-[#1B365D] hover:bg-[#E2E9F2] text-[11px] font-bold transition"
                          >
                            <Sparkles className="w-3 h-3" />
                            <span>Tanya Lecturer AI</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Transkrip Part B/C */}
            <div className="pt-2 border-t border-slate-100">
              <button
                onClick={() => setShowTranscriptBC((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600"
              >
                {showTranscriptBC ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
                {showTranscriptBC
                  ? "Sembunyikan Naskah Audio"
                  : "Buka Naskah Lengkap Audio (Evaluasi)"}
              </button>

              {showTranscriptBC && (
                <div className="mt-3 space-y-2 bg-slate-50 rounded-2xl p-4 border border-slate-200 text-sm text-slate-700">
                  {currentSet.script.map((line, i) => (
                    <p key={i}>
                      <span className="font-bold text-slate-900">
                        {line.speaker}:{" "}
                      </span>
                      {line.text}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== MINI-DRILL TEBAK PARAFRASE (20) ==================== */}
      {partTab === "paraphrase" && (
        <div className="bg-white rounded-2xl border border-[#E5E2DA] p-5 sm:p-6 shadow-xs space-y-5 animate-view-enter">
          {(() => {
            const pItem = PARAPHRASE_DRILL[paraIdx] || PARAPHRASE_DRILL[0];
            return (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-xs font-bold font-mono">
                    Parafrase {paraIdx + 1} / {PARAPHRASE_DRILL.length}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      speakFallbackLines([{ speaker: "Woman", text: pItem.spoken }], playbackRate)
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-[#1B365D] hover:bg-[#142947] text-white text-xs font-bold transition"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Dengar Ucapan</span>
                  </button>
                </div>

                <div className="rounded-xl bg-[#FAF9F6] border border-[#E5E2DA] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Ucapan Pembicara Ke-2
                  </p>
                  <p className="font-serif text-lg sm:text-xl text-slate-900 font-medium">
                    &ldquo;{pItem.spoken}&rdquo;
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {pItem.options.map((opt, oIdx) => {
                    const letter = String.fromCharCode(65 + oIdx);
                    const isSel = paraChoice === oIdx;
                    const isOk = oIdx === pItem.ans;
                    let cls =
                      "border-[#E5E2DA] bg-[#FAF9F6] hover:border-teal-600 text-slate-800";
                    if (paraChoice !== null) {
                      if (isOk) cls = "border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold";
                      else if (isSel) cls = "border-rose-400 bg-rose-50 text-rose-950";
                      else cls = "border-[#E5E2DA] bg-white text-slate-400";
                    }
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={paraChoice !== null}
                        onClick={() => {
                          setParaChoice(oIdx);
                          const ok = oIdx === pItem.ans;
                          if (ok) playCorrectChime(sfxEnabled);
                          else playWrongThud(sfxEnabled);
                          if (onRecordAttempt) {
                            onRecordAttempt({
                              id: pItem.id,
                              section: "Listening",
                              topic: "Listening Part A: Paraphrase & Idiom",
                              prompt: pItem.spoken,
                              correctAnswer: pItem.options[pItem.ans],
                              explanation: pItem.tip,
                              isCorrect: ok,
                            });
                          }
                        }}
                        className={`flex items-center gap-3 px-3.5 py-3 min-h-[48px] rounded-xl border-2 text-left text-sm transition ${cls}`}
                      >
                        <span className="w-7 h-7 rounded-full border border-current/25 flex items-center justify-center text-xs font-extrabold shrink-0">
                          {letter}
                        </span>
                        <span className="flex-1">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {paraChoice !== null && (
                  <div
                    className={`rounded-xl border p-4 space-y-2 ${
                      paraChoice === pItem.ans
                        ? "bg-emerald-50 border-emerald-200 animate-correct-pop"
                        : "bg-rose-50 border-rose-200 animate-wrong-shake"
                    }`}
                  >
                    <p className="text-xs sm:text-sm font-bold text-slate-900">
                      {paraChoice === pItem.ans ? "Tepat!" : `Kunci: ${String.fromCharCode(65 + pItem.ans)}`} — {pItem.tip}
                    </p>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setParaChoice(null);
                          setParaIdx((i) => (i + 1) % PARAPHRASE_DRILL.length);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-[#1B365D] hover:bg-[#142947] text-white text-xs font-bold"
                      >
                        <span>Parafrase Berikutnya</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
}
