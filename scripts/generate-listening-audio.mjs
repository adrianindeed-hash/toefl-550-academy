/**
 * Generator MP3 Listening TOEFL ITP via Gemini Native TTS
 * Cara pakai di terminal laptop (folder root repo):
 *   GEMINI_API_KEY="isi_key_kamu" node scripts/generate-listening-audio.mjs
 *
 * Syarat: Node.js 18+ dan ffmpeg terpasang di laptop.
 */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { LISTENING_PART_A_BANK } from "../src/app/data/listeningPartABank.js";
import { LISTENING_PART_BC_BANK } from "../src/app/data/upgradeBank.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const OUTPUT_DIR = path.join(ROOT_DIR, "public", "audio", "listening");

const API_KEY = process.env.GEMINI_API_KEY;
const TTS_MODEL = process.env.GEMINI_TTS_MODEL || "gemini-2.5-flash-preview-tts";
const NARRATOR_VOICE = "Charon";
const PROFESSOR_VOICES = ["Orus", "Aoede"];

function checkPrerequisites() {
  if (!API_KEY) {
    console.error("❌ GEMINI_API_KEY belum diisi.");
    console.error(
      '   Jalankan: GEMINI_API_KEY="AIza..." node scripts/generate-listening-audio.mjs'
    );
    process.exit(1);
  }
  try {
    execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
  } catch {
    console.error("❌ ffmpeg belum terpasang di komputer kamu.");
    console.error("   Windows: winget install Gyan.FFmpeg");
    console.error("   macOS:   brew install ffmpeg");
    process.exit(1);
  }
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function callGeminiTts({ prompt, speechConfig }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${TTS_MODEL}:generateContent?key=${API_KEY}`;

  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig,
    },
  };

  let lastErr;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json?.error?.message || `HTTP ${res.status}`);
      }

      const inlineData =
        json?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)
          ?.inlineData;

      if (!inlineData?.data) {
        throw new Error("Respons Gemini TTS tidak berisi data audio.");
      }

      return Buffer.from(inlineData.data, "base64");
    } catch (err) {
      lastErr = err;
      console.warn(`   ⚠️ Percobaan ${attempt} gagal: ${err.message}`);
      await sleep(2000 * attempt);
    }
  }
  throw lastErr;
}

function pcmToWav(pcmBuffer, wavPath) {
  const sampleRate = 24000;
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcmBuffer.length;

  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(dataSize, 40);

  fs.writeFileSync(wavPath, Buffer.concat([header, pcmBuffer]));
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

async function generateSingleVoiceMp3(outPath, prompt, voiceName) {
  if (fs.existsSync(outPath)) {
    console.log(`⏭️  Skip (sudah ada): ${path.basename(outPath)}`);
    return;
  }

  console.log(`🎙️  Generating: ${path.basename(outPath)} (${voiceName})...`);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "toefl-tts-"));
  try {
    const pcm = await callGeminiTts({
      prompt,
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName } },
      },
    });
    const wavPath = path.join(tmpDir, "clip.wav");
    pcmToWav(pcm, wavPath);
    concatWavToMp3([wavPath], outPath);
    console.log(`✅ Selesai: ${path.basename(outPath)}`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
  await sleep(1200);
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
    const dialogueScript = item.dialogue
      .map((line) => `${line.speaker}: ${line.text}`)
      .join("\n");

    const dialoguePrompt = `Speak this short TOEFL ITP American English campus dialogue naturally with authentic conversational rhythm, contractions, and clear intonation.
Style direction: ${item.directionNote || "Natural American college students."}

${dialogueScript}`;

    const dialoguePcm = await callGeminiTts({
      prompt: dialoguePrompt,
      speechConfig: {
        multiSpeakerVoiceConfig: {
          speakerVoiceConfigs: [
            {
              speaker: "Man",
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: item.voicePair?.man || "Puck" },
              },
            },
            {
              speaker: "Woman",
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: item.voicePair?.woman || "Kore",
                },
              },
            },
          ],
        },
      },
    });

    await sleep(1000);

    const narratorPrompt = `Read this TOEFL ITP exam question clearly in a calm, authoritative American narrator voice at a steady exam pace:
"Number ${index + 1}. ${item.question}"`;

    const narratorPcm = await callGeminiTts({
      prompt: narratorPrompt,
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: NARRATOR_VOICE } },
      },
    });

    const wDialogue = path.join(tmpDir, "1-dialogue.wav");
    const wPause = path.join(tmpDir, "2-pause.wav");
    const wQuestion = path.join(tmpDir, "3-question.wav");

    pcmToWav(dialoguePcm, wDialogue);
    makeSilenceWav(1.1, wPause);
    pcmToWav(narratorPcm, wQuestion);

    concatWavToMp3([wDialogue, wPause, wQuestion], outPath);
    console.log(`✅ Selesai: ${item.id}.mp3`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
  await sleep(1200);
}

async function generatePartBCSet(set, setIndex) {
  const talkOutPath = path.join(OUTPUT_DIR, `${set.id}-talk.mp3`);

  if (!fs.existsSync(talkOutPath)) {
    console.log(`🎙️  Generating ${set.part} Talk: ${set.id}-talk.mp3...`);
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "toefl-partbc-"));
    try {
      const introPcm = await callGeminiTts({
        prompt: `Read this TOEFL ITP exam direction in a calm, clear American narrator voice: "${set.intro}"`,
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: NARRATOR_VOICE } },
        },
      });
      await sleep(1000);

      let bodyPcm;
      if (set.part === "Part B") {
        const scriptText = set.script
          .map((line) => `${line.speaker}: ${line.text}`)
          .join("\n");
        bodyPcm = await callGeminiTts({
          prompt: `Perform this TOEFL ITP Part B long campus conversation naturally with American English accents, realistic pauses, and subtle emotional expression:\n\n${scriptText}`,
          speechConfig: {
            multiSpeakerVoiceConfig: {
              speakerVoiceConfigs: [
                {
                  speaker: "Man",
                  voiceConfig: {
                    prebuiltVoiceConfig: {
                      voiceName: setIndex % 2 === 0 ? "Fenrir" : "Puck",
                    },
                  },
                },
                {
                  speaker: "Woman",
                  voiceConfig: {
                    prebuiltVoiceConfig: {
                      voiceName: setIndex % 2 === 0 ? "Kore" : "Leda",
                    },
                  },
                },
              ],
            },
          },
        });
      } else {
        const lectureText = set.script.map((line) => line.text).join("\n\n");
        const profVoice = PROFESSOR_VOICES[setIndex % PROFESSOR_VOICES.length];
        bodyPcm = await callGeminiTts({
          prompt: `Deliver this TOEFL ITP Part C academic university mini-lecture clearly, engagingly, and at a natural professor's teaching pace with brief pauses between ideas:\n\n${lectureText}`,
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: profVoice } },
          },
        });
      }

      const wIntro = path.join(tmpDir, "1-intro.wav");
      const wPause = path.join(tmpDir, "2-pause.wav");
      const wBody = path.join(tmpDir, "3-body.wav");

      pcmToWav(introPcm, wIntro);
      makeSilenceWav(1.2, wPause);
      pcmToWav(bodyPcm, wBody);

      concatWavToMp3([wIntro, wPause, wBody], talkOutPath);
      console.log(`✅ Selesai: ${set.id}-talk.mp3`);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
    await sleep(1200);
  } else {
    console.log(`⏭️  Skip (sudah ada): ${set.id}-talk.mp3`);
  }

  for (let qIdx = 0; qIdx < set.questions.length; qIdx++) {
    const q = set.questions[qIdx];
    const qOutPath = path.join(OUTPUT_DIR, `${q.id}.mp3`);
    await generateSingleVoiceMp3(
      qOutPath,
      `Read this TOEFL ITP listening comprehension question clearly in a steady American narrator voice: "Question ${qIdx + 1}. ${q.prompt}"`,
      NARRATOR_VOICE
    );
  }
}

async function main() {
  checkPrerequisites();
  console.log("🚀 Memulai pre-generate MP3 TOEFL 550 Academy...");

  // 1. Audio Cek Volume & Headphone (pembuka kunci autoplay browser)
  await generateSingleVoiceMp3(
    path.join(OUTPUT_DIR, "test-audio.mp3"),
    'Read clearly in a warm, authoritative American TOEFL narrator voice: "Audio check. If you can hear this voice clearly, adjust your volume and click Start Listening Test."',
    NARRATOR_VOICE
  );

  // 2. Semua soal Listening Part A
  for (let i = 0; i < LISTENING_PART_A_BANK.length; i++) {
    await generatePartAItem(LISTENING_PART_A_BANK[i], i);
  }

  // 3. Semua paket Listening Part B & C (audio utama + tiap pertanyaan)
  for (let i = 0; i < LISTENING_PART_BC_BANK.length; i++) {
    await generatePartBCSet(LISTENING_PART_BC_BANK[i], i);
  }

  console.log("\n🎉 Semua file audio selesai dibuat di: public/audio/listening/");
}

main().catch((err) => {
  console.error("❌ Terjadi error:", err);
  process.exit(1);
});
