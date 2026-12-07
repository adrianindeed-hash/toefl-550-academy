/**
 * Generator MP3 Listening TOEFL ITP (Unlimited & Gratis via Microsoft Edge Neural TTS)
 * Dipakai otomatis oleh GitHub Actions (.github/workflows/generate-audio.yml)
 */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const OUTPUT_DIR = path.join(ROOT_DIR, "public", "audio", "listening");

const EDGE_TTS_BIN = process.env.EDGE_TTS_BIN || "edge-tts";

// 8 Suara Native US English Neural (Mirip standar ETS TOEFL ITP)
const NARRATOR_VOICE = "en-US-ChristopherNeural";
const MAN_VOICES = ["en-US-AndrewNeural", "en-US-GuyNeural", "en-US-BrianNeural"];
const WOMAN_VOICES = ["en-US-AvaNeural", "en-US-JennyNeural", "en-US-AriaNeural"];
const PROFESSOR_VOICES = ["en-US-BrianNeural", "en-US-EmmaNeural"];

function loadExportedConst(relativePath, exportName) {
  const absPath = path.join(ROOT_DIR, relativePath);
  const raw = fs.readFileSync(absPath, "utf8");
  const cleaned = raw.replace(/export\s+const\s+/g, "const ");
  const fn = new Function(`${cleaned}\nreturn ${exportName};`);
  return fn();
}

const LISTENING_PART_A_BANK = loadExportedConst(
  "src/app/data/listeningPartABank.js",
  "LISTENING_PART_A_BANK"
);
const LISTENING_PART_BC_BANK = loadExportedConst(
  "src/app/data/upgradeBank.js",
  "LISTENING_PART_BC_BANK"
);

function checkPrerequisites() {
  try {
    execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
  } catch {
    console.error("❌ ffmpeg belum terpasang.");
    process.exit(1);
  }
  try {
    execFileSync(EDGE_TTS_BIN, ["--version"], { stdio: "ignore" });
  } catch {
    console.error(`❌ edge-tts tidak ditemukan di: ${EDGE_TTS_BIN}`);
    process.exit(1);
  }
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function synthesizeToWav({ text, voice, rate = "+0%", outWavPath, tmpDir, tag }) {
  const txtPath = path.join(tmpDir, `${tag}.txt`);
  const rawMp3Path = path.join(tmpDir, `${tag}.mp3`);
  fs.writeFileSync(txtPath, text, "utf8");

  let lastErr;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      execFileSync(
        EDGE_TTS_BIN,
        [
          "--voice",
          voice,
          `--rate=${rate}`,
          "--file",
          txtPath,
          "--write-media",
          rawMp3Path,
        ],
        { stdio: "pipe" }
      );

      execFileSync(
        "ffmpeg",
        [
          "-y",
          "-i",
          rawMp3Path,
          "-ac",
          "1",
          "-ar",
          "24000",
          "-c:a",
          "pcm_s16le",
          outWavPath,
        ],
        { stdio: "ignore" }
      );
      return;
    } catch (err) {
      lastErr = err;
      console.warn(`   ⚠️ Percobaan ${attempt} gagal (${tag}): ${err.message}`);
      await sleep(1500 * attempt);
    }
  }
  throw lastErr;
}

function makeSilenceWav(durationSec, wavPath) {
  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-f",
      "lavfi",
      "-i",
      "anullsrc=r=24000:cl=mono",
      "-t",
      String(durationSec),
      "-c:a",
      "pcm_s16le",
      wavPath,
    ],
    { stdio: "ignore" }
  );
}

function concatWavToMp3(wavFiles, outMp3Path) {
  const tmpDir = path.dirname(wavFiles[0]);
  const listFile = path.join(tmpDir, "concat.txt");
  const listContent = wavFiles
    .map((f) => `file '${f.replace(/'/g, "'\\''")}'`)
    .join("\n");
  fs.writeFileSync(listFile, listContent);

  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-f",
      "concat",
      "-safe",
      "0",
      "-i",
      listFile,
      "-ac",
      "1",
      "-ar",
      "24000",
      "-b:a",
      "64k",
      outMp3Path,
    ],
    { stdio: "ignore" }
  );
}

async function generateSingleVoiceMp3(outPath, text, voice, rate = "-4%") {
  if (fs.existsSync(outPath)) {
    console.log(`⏭️  Skip (sudah ada): ${path.basename(outPath)}`);
    return;
  }

  console.log(`🎙️  Generating: ${path.basename(outPath)} (${voice})...`);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "toefl-edge-"));
  try {
    const wavPath = path.join(tmpDir, "clip.wav");
    await synthesizeToWav({ text, voice, rate, outWavPath: wavPath, tmpDir, tag: "single" });
    concatWavToMp3([wavPath], outPath);
    console.log(`✅ Selesai: ${path.basename(outPath)}`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
  await sleep(250);
}

async function generatePartAItem(item, index) {
  const outPath = path.join(OUTPUT_DIR, `${item.id}.mp3`);
  if (fs.existsSync(outPath)) {
    console.log(`⏭️  Skip (sudah ada): ${item.id}.mp3`);
    return;
  }

  console.log(`🎙️  Generating Part A #${index + 1}: ${item.id}.mp3...`);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "toefl-parta-"));

  try {
    const manVoice = MAN_VOICES[index % MAN_VOICES.length];
    const womanVoice = WOMAN_VOICES[index % WOMAN_VOICES.length];
    const wavSequence = [];

    for (let i = 0; i < item.dialogue.length; i++) {
      const line = item.dialogue[i];
      const voice = line.speaker === "Woman" ? womanVoice : manVoice;
      const lineWav = path.join(tmpDir, `line-${i}.wav`);
      await synthesizeToWav({
        text: line.text,
        voice,
        rate: "+0%",
        outWavPath: lineWav,
        tmpDir,
        tag: `line-${i}`,
      });
      wavSequence.push(lineWav);

      if (i < item.dialogue.length - 1) {
        const turnPause = path.join(tmpDir, `turn-pause-${i}.wav`);
        makeSilenceWav(0.45, turnPause);
        wavSequence.push(turnPause);
      }
    }

    const qPause = path.join(tmpDir, "q-pause.wav");
    makeSilenceWav(1.1, qPause);
    wavSequence.push(qPause);

    const qWav = path.join(tmpDir, "question.wav");
    await synthesizeToWav({
      text: `Number ${index + 1}. ${item.question}`,
      voice: NARRATOR_VOICE,
      rate: "-4%",
      outWavPath: qWav,
      tmpDir,
      tag: "question",
    });
    wavSequence.push(qWav);

    concatWavToMp3(wavSequence, outPath);
    console.log(`✅ Selesai: ${item.id}.mp3`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
  await sleep(250);
}

async function generatePartBCSet(set, setIndex) {
  const talkOutPath = path.join(OUTPUT_DIR, `${set.id}-talk.mp3`);

  if (!fs.existsSync(talkOutPath)) {
    console.log(`🎙️  Generating ${set.part} Talk: ${set.id}-talk.mp3...`);
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "toefl-partbc-"));
    try {
      const wavSequence = [];

      const introWav = path.join(tmpDir, "intro.wav");
      await synthesizeToWav({
        text: set.intro,
        voice: NARRATOR_VOICE,
        rate: "-4%",
        outWavPath: introWav,
        tmpDir,
        tag: "intro",
      });
      wavSequence.push(introWav);

      const introPause = path.join(tmpDir, "intro-pause.wav");
      makeSilenceWav(1.2, introPause);
      wavSequence.push(introPause);

      const manVoice = MAN_VOICES[(setIndex + 1) % MAN_VOICES.length];
      const womanVoice = WOMAN_VOICES[(setIndex + 1) % WOMAN_VOICES.length];
      const profVoice = PROFESSOR_VOICES[setIndex % PROFESSOR_VOICES.length];

      for (let i = 0; i < set.script.length; i++) {
        const line = set.script[i];
        let voice = profVoice;
        if (set.part === "Part B") {
          voice = line.speaker === "Woman" ? womanVoice : manVoice;
        }

        const segWav = path.join(tmpDir, `seg-${i}.wav`);
        await synthesizeToWav({
          text: line.text,
          voice,
          rate: set.part === "Part C" ? "-3%" : "+0%",
          outWavPath: segWav,
          tmpDir,
          tag: `seg-${i}`,
        });
        wavSequence.push(segWav);

        if (i < set.script.length - 1) {
          const segPause = path.join(tmpDir, `seg-pause-${i}.wav`);
          makeSilenceWav(set.part === "Part C" ? 0.65 : 0.4, segPause);
          wavSequence.push(segPause);
        }
      }

      concatWavToMp3(wavSequence, talkOutPath);
      console.log(`✅ Selesai: ${set.id}-talk.mp3`);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
    await sleep(250);
  } else {
    console.log(`⏭️  Skip (sudah ada): ${set.id}-talk.mp3`);
  }

  for (let qIdx = 0; qIdx < set.questions.length; qIdx++) {
    const q = set.questions[qIdx];
    const qOutPath = path.join(OUTPUT_DIR, `${q.id}.mp3`);
    await generateSingleVoiceMp3(
      qOutPath,
      `Question ${qIdx + 1}. ${q.prompt}`,
      NARRATOR_VOICE,
      "-4%"
    );
  }
}

async function main() {
  checkPrerequisites();
  console.log("🚀 Memulai pre-generate MP3 TOEFL 550 Academy (Edge Neural TTS)...");

  await generateSingleVoiceMp3(
    path.join(OUTPUT_DIR, "test-audio.mp3"),
    "Audio check. If you can hear this voice clearly, adjust your volume and click Start Listening Test.",
    NARRATOR_VOICE,
    "-4%"
  );

  for (let i = 0; i < LISTENING_PART_A_BANK.length; i++) {
    await generatePartAItem(LISTENING_PART_A_BANK[i], i);
  }

  for (let i = 0; i < LISTENING_PART_BC_BANK.length; i++) {
    await generatePartBCSet(LISTENING_PART_BC_BANK[i], i);
  }

  console.log("\n🎉 Semua 29 file MP3 selesai dibuat di: public/audio/listening/");
}

main().catch((err) => {
  console.error("❌ Terjadi error:", err);
  process.exit(1);
});
