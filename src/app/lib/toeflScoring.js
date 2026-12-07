const LISTENING_SCALE = [
  31, 31, 31, 31, 31, 31, 32, 32, 33, 33,
  35, 36, 37, 38, 39, 41, 41, 42, 43, 44,
  45, 45, 46, 47, 47, 48, 48, 49, 49, 50,
  51, 51, 52, 52, 53, 54, 54, 55, 56, 57,
  57, 58, 59, 60, 61, 62, 63, 65, 66, 67,
  68,
];

const STRUCTURE_SCALE = [
  31, 31, 31, 31, 31, 31, 31, 31, 32, 33,
  35, 36, 37, 38, 39, 40, 41, 42, 43, 43,
  44, 45, 46, 47, 48, 49, 50, 51, 52, 53,
  54, 55, 56, 57, 58, 60, 61, 63, 65, 67,
  68,
];

const READING_SCALE = [
  31, 31, 31, 31, 31, 31, 31, 31, 31, 31,
  31, 32, 33, 34, 35, 36, 37, 38, 39, 40,
  40, 41, 42, 43, 43, 44, 45, 46, 46, 47,
  48, 48, 49, 50, 51, 52, 52, 53, 54, 55,
  55, 56, 57, 58, 59, 60, 61, 63, 65, 66,
  67,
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

export const V2_STORAGE_KEY = "toefl_550_v2_progress";
export const LEGACY_STORAGE_KEY = "toefl_550_complete_syllabus_v6";

export function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Compute real calendar-day streak (increments at most once per consecutive local day).
 */
export function computeUpdatedDailyStreak(currentStreak = 0, lastActiveDate = null, now = new Date()) {
  const todayKey = getLocalDateKey(now);
  const safeStreak = Math.max(0, Number(currentStreak) || 0);

  if (!lastActiveDate || typeof lastActiveDate !== "string") {
    return { streakCount: Math.max(1, safeStreak || 1), lastActiveDate: todayKey };
  }

  if (lastActiveDate === todayKey) {
    return { streakCount: Math.max(1, safeStreak), lastActiveDate: todayKey };
  }

  const prevParts = lastActiveDate.split("-").map(Number);
  if (prevParts.length !== 3 || prevParts.some((n) => Number.isNaN(n))) {
    return { streakCount: 1, lastActiveDate: todayKey };
  }

  const prevUtc = Date.UTC(prevParts[0], prevParts[1] - 1, prevParts[2]);
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((todayUtc - prevUtc) / 86400000);

  if (diffDays === 1) {
    return { streakCount: Math.max(1, safeStreak) + 1, lastActiveDate: todayKey };
  }
  if (diffDays <= 0) {
    // Clock skew protection: keep existing streak
    return { streakCount: Math.max(1, safeStreak), lastActiveDate: todayKey };
  }
  return { streakCount: 1, lastActiveDate: todayKey };
}

function readLocalJsonSafe(key) {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

export function exportProgressToJson(storageKey, extraState = null) {
  if (typeof window === "undefined") return;

  let payload = extraState;
  if (!payload) {
    payload = readLocalJsonSafe(storageKey) || {};
  }

  const legacySnapshot =
    storageKey === LEGACY_STORAGE_KEY
      ? payload
      : readLocalJsonSafe(LEGACY_STORAGE_KEY);
  const v2Snapshot =
    storageKey === V2_STORAGE_KEY
      ? payload
      : readLocalJsonSafe(V2_STORAGE_KEY);

  const backupObject = {
    app: "TOEFL 550 Academy",
    version: "2.1",
    exportedAt: new Date().toISOString(),
    data: {
      ...payload,
      ...(legacySnapshot ? { legacyProgress: legacySnapshot } : {}),
      ...(v2Snapshot ? { v2Progress: v2Snapshot } : {}),
    },
  };

  const blob = new Blob([JSON.stringify(backupObject, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const dateTag = getLocalDateKey();

  link.href = url;
  link.download = `toefl-550-backup-${dateTag}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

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
    reader.onerror = () =>
      reject(new Error("Gagal membaca file dari perangkat."));
    reader.readAsText(file);
  });
}

const SHORT_DAY_LABELS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

/**
 * Compute real per-day practice volume over the last `days` local calendar days.
 */
export function computeDailyActivity(
  attemptHistory = [],
  days = 7,
  now = null
) {
  if (!now || !(now instanceof Date) || Number.isNaN(now.getTime())) {
    return {
      days: [],
      todayCount: 0,
      todayCorrect: 0,
      maxTotal: 1,
    };
  }

  const buckets = [];
  const byKey = {};

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const d = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - offset
    );
    const dateKey = getLocalDateKey(d);
    const entry = {
      dateKey,
      label: SHORT_DAY_LABELS[d.getDay()],
      dayNum: d.getDate(),
      total: 0,
      correct: 0,
      isToday: offset === 0,
    };
    buckets.push(entry);
    byKey[dateKey] = entry;
  }

  for (const item of attemptHistory) {
    if (!item?.timestamp) continue;
    const parsed = new Date(item.timestamp);
    if (Number.isNaN(parsed.getTime())) continue;
    const key = getLocalDateKey(parsed);
    const bucket = byKey[key];
    if (!bucket) continue;
    bucket.total += 1;
    if (item.isCorrect) bucket.correct += 1;
  }

  const todayEntry = buckets[buckets.length - 1] || { total: 0, correct: 0 };
  const maxTotal = Math.max(1, ...buckets.map((b) => b.total));

  return {
    days: buckets,
    todayCount: todayEntry.total,
    todayCorrect: todayEntry.correct,
    maxTotal,
  };
}

/**
 * Estimate TOEFL ITP raw scores (Listening /50, Structure /40, Reading /50)
 * from recorded practice accuracy. Sections without attempts stay null so the
 * caller can keep the user's current slider value.
 */
export function estimateRawScoresFromAttempts(attemptHistory = []) {
  const tally = {
    listening: { total: 0, correct: 0, max: 50 },
    structure: { total: 0, correct: 0, max: 40 },
    reading: { total: 0, correct: 0, max: 50 },
  };

  for (const item of attemptHistory) {
    const sec = String(item?.section || "").toLowerCase();
    let key = null;
    if (sec.includes("listen")) key = "listening";
    else if (sec.includes("struct") || sec.includes("written")) key = "structure";
    else if (sec.includes("read")) key = "reading";
    if (!key) continue;

    tally[key].total += 1;
    if (item.isCorrect) tally[key].correct += 1;
  }

  const project = (entry) =>
    entry.total > 0
      ? clamp((entry.correct / entry.total) * entry.max, 0, entry.max)
      : null;

  return {
    listening: project(tally.listening),
    structure: project(tally.structure),
    reading: project(tally.reading),
    counts: {
      listening: tally.listening.total,
      structure: tally.structure.total,
      reading: tally.reading.total,
    },
    hasData:
      tally.listening.total + tally.structure.total + tally.reading.total > 0,
  };
}

