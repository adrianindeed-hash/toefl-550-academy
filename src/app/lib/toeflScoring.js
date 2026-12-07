// Tabel konversi resmi pendekatan TOEFL ITP (Raw Score -> Scaled Score)
const LISTENING_SCALE = [
  31, 31, 31, 31, 31, 31, 32, 32, 33, 33, // 0 - 9
  35, 36, 37, 38, 39, 41, 41, 42, 43, 44, // 10 - 19
  45, 45, 46, 47, 47, 48, 48, 49, 49, 50, // 20 - 29
  51, 51, 52, 52, 53, 54, 54, 55, 56, 57, // 30 - 39
  57, 58, 59, 60, 61, 62, 63, 65, 66, 67, // 40 - 49
  68, // 50
];

const STRUCTURE_SCALE = [
  31, 31, 31, 31, 31, 31, 31, 31, 32, 33, // 0 - 9
  35, 36, 37, 38, 39, 40, 41, 42, 43, 43, // 10 - 19
  44, 45, 46, 47, 48, 49, 50, 51, 52, 53, // 20 - 29
  54, 55, 56, 57, 58, 60, 61, 63, 65, 67, // 30 - 39
  68, // 40
];

const READING_SCALE = [
  31, 31, 31, 31, 31, 31, 31, 31, 31, 31, // 0 - 9
  31, 32, 33, 34, 35, 36, 37, 38, 39, 40, // 10 - 19
  40, 41, 42, 43, 43, 44, 45, 46, 46, 47, // 20 - 29
  48, 48, 49, 50, 51, 52, 52, 53, 54, 55, // 30 - 39
  55, 56, 57, 58, 59, 60, 61, 63, 65, 66, // 40 - 49
  67, // 50
];

const clamp = (val, min, max) => Math.max(min, Math.min(max, Math.round(val)));

export function getRawNeededForScaled(scaleTable, targetScaled = 55) {
  const idx = scaleTable.findIndex((score) => score >= targetScaled);
  return idx === -1 ? scaleTable.length - 1 : idx;
}

export function calculateToeflScore({
  listeningRaw = 0,
  structureRaw = 0,
  readingRaw = 0,
  targetTotal = 550,
}) {
  const lRaw = clamp(listeningRaw, 0, 50);
  const sRaw = clamp(structureRaw, 0, 40);
  const rRaw = clamp(readingRaw, 0, 50);

  const listeningScaled = LISTENING_SCALE[lRaw];
  const structureScaled = STRUCTURE_SCALE[sRaw];
  const readingScaled = READING_SCALE[rRaw];

  const totalScore = Math.round(
    ((listeningScaled + structureScaled + readingScaled) * 10) / 3
  );

  const targetSectionScaled = Math.ceil(targetTotal / 10);

  const lTargetRaw = getRawNeededForScaled(LISTENING_SCALE, targetSectionScaled);
  const sTargetRaw = getRawNeededForScaled(STRUCTURE_SCALE, targetSectionScaled);
  const rTargetRaw = getRawNeededForScaled(READING_SCALE, targetSectionScaled);

  let cefr = "A2 (Foundation)";
  if (totalScore >= 627) cefr = "C1 (Effective Operational Proficiency)";
  else if (totalScore >= 543) cefr = "B2 (Target 550+ Tercapai)";
  else if (totalScore >= 460) cefr = "B1 (Intermediate)";

  return {
    raw: { listening: lRaw, structure: sRaw, reading: rRaw },
    scaled: {
      listening: listeningScaled,
      structure: structureScaled,
      reading: readingScaled,
    },
    totalScore,
    cefr,
    isTargetMet: totalScore >= targetTotal,
    pointsNeeded: Math.max(0, targetTotal - totalScore),
    gaps: {
      listening: {
        currentRaw: lRaw,
        targetRaw: lTargetRaw,
        needMore: Math.max(0, lTargetRaw - lRaw),
      },
      structure: {
        currentRaw: sRaw,
        targetRaw: sTargetRaw,
        needMore: Math.max(0, sTargetRaw - sRaw),
      },
      reading: {
        currentRaw: rRaw,
        targetRaw: rTargetRaw,
        needMore: Math.max(0, rTargetRaw - rRaw),
      },
    },
  };
}

/**
 * Analitik kelemahan per sub-topik
 * attemptHistory: Array<{ id, section, topic, isCorrect, timestamp }>
 */
export function analyzeSubTopics(attemptHistory = []) {
  const map = {};

  for (const item of attemptHistory) {
    const topic = item.topic || "Umum";
    const section = item.section || "Structure";
    const key = `${section}::${topic}`;

    if (!map[key]) {
      map[key] = { section, topic, correct: 0, total: 0 };
    }
    map[key].total += 1;
    if (item.isCorrect) map[key].correct += 1;
  }

  return Object.values(map)
    .map((entry) => ({
      ...entry,
      accuracy: Math.round((entry.correct / entry.total) * 100),
      status:
        entry.correct / entry.total >= 0.8
          ? "kuat"
          : entry.correct / entry.total >= 0.6
          ? "cukup"
          : "lemah",
    }))
    .sort((a, b) => a.accuracy - b.accuracy || b.total - a.total);
}

/**
 * Sistem Error Log dengan syarat "Lulus" = 2x benar berturut-turut
 * errorLog: Record<questionId, { id, section, topic, prompt, correctAnswer, explanation, wrongCount, consecutiveCorrect, status, updatedAt }>
 */
export function updateErrorLogMastery(
  currentLog = {},
  questionMeta,
  isCorrect
) {
  const nextLog = { ...currentLog };
  const id = questionMeta.id;
  const existing = nextLog[id];
  const now = new Date().toISOString();

  if (!isCorrect) {
    nextLog[id] = {
      id,
      section: questionMeta.section || "Structure",
      topic: questionMeta.topic || "Umum",
      prompt: questionMeta.prompt || "",
      correctAnswer: questionMeta.correctAnswer || "",
      explanation: questionMeta.explanation || "",
      wrongCount: (existing?.wrongCount || 0) + 1,
      consecutiveCorrect: 0,
      status: "active",
      updatedAt: now,
    };
    return nextLog;
  }

  // Jika benar dan soal ini memang tercatat di Error Log
  if (existing) {
    const nextStreak = (existing.consecutiveCorrect || 0) + 1;
    nextLog[id] = {
      ...existing,
      consecutiveCorrect: nextStreak,
      status: nextStreak >= 2 ? "mastered" : "active",
      updatedAt: now,
    };
  }

  return nextLog;
}

/**
 * Export seluruh progres localStorage ke file .json (1 klik)
 */
export function exportProgressToJson(storageKey, extraState = null) {
  if (typeof window === "undefined") return;

  let payload = extraState;
  if (!payload) {
    const raw = window.localStorage.getItem(storageKey);
    payload = raw ? JSON.parse(raw) : {};
  }

  const backupObject = {
    app: "TOEFL 550 Academy",
    version: "2.0",
    exportedAt: new Date().toISOString(),
    data: payload,
  };

  const blob = new Blob([JSON.stringify(backupObject, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const dateTag = new Date().toISOString().slice(0, 10);

  link.href = url;
  link.download = `toefl-550-backup-${dateTag}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Import file .json untuk memulihkan progres lintas perangkat
 */
export function parseImportedProgress(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error("File tidak ditemukan."));
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result);
        const data = parsed?.data ? parsed.data : parsed;
        if (!data || typeof data !== "object") {
          throw new Error("Format file backup tidak valid.");
        }
        resolve(data);
      } catch (err) {
        reject(new Error("Gagal membaca file JSON: " + err.message));
      }
    };
    reader.onerror = () => reject(new Error("Gagal membaca file dari perangkat."));
    reader.readAsText(file);
  });
}
