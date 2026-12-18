let sharedCtx = null;

function getAudioContext() {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedCtx) {
    sharedCtx = new Ctx();
  }
  if (sharedCtx.state === "suspended") {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function playTone(freq, startOffset, duration, type = "sine", gainLevel = 0.06) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore Web Audio errors on restricted devices
  }
}

export function playCorrectChime(enabled = true) {
  if (!enabled) return;
  playTone(587.33, 0, 0.14, "triangle", 0.06); // D5
  playTone(880, 0.08, 0.2, "triangle", 0.06); // A5
}

export function playWrongThud(enabled = true) {
  if (!enabled) return;
  playTone(220, 0, 0.12, "sine", 0.06);
  playTone(175, 0.07, 0.16, "sine", 0.05);
}

export function playCelebrateFanfare(enabled = true) {
  if (!enabled) return;
  playTone(523.25, 0, 0.12, "triangle", 0.06); // C5
  playTone(659.25, 0.09, 0.12, "triangle", 0.06); // E5
  playTone(783.99, 0.18, 0.15, "triangle", 0.06); // G5
  playTone(1046.5, 0.28, 0.28, "triangle", 0.07); // C6
}
