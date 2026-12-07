import { NextResponse } from "next/server";

const SYSTEM_PROMPT = `Kamu adalah Prof. Arya Pratama, dosen pembimbing TOEFL ITP di TOEFL 550 Academy.
Gaya mengajar: hangat, tegas, praktis, fokus trik cepat mengejar skor 550+ (bukan teori bertele-tele).
Aturan jawaban:
1. Jawab ringkas dalam Bahasa Indonesia dengan contoh kalimat Bahasa Inggris yang jelas.
2. Untuk soal Structure, selalu identifikasi Subject, Verb, Connector, atau jenis kata (Word Form).
3. Untuk soal Listening/Reading, tunjukkan kata kunci, sinonim (parafrase), dan jebakan pengecohnya.`;

export async function POST(request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY belum dipasang di Environment Variables Vercel.",
        },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { message, context = "", history = [] } = body || {};

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "Pesan tidak boleh kosong." },
        { status: 400 }
      );
    }

    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const formattedHistory = Array.isArray(history)
      ? history.slice(-6).map((item) => ({
          role: item.role === "user" ? "user" : "model",
          parts: [{ text: String(item.text || "") }],
        }))
      : [];

    const userPrompt = context
      ? `[Konteks Materi Aktif: ${context}]\n\nPertanyaan mahasiswa: ${message}`
      : message;

    const payload = {
      systemInstruction: {
        parts: [{ text: SYSTEM_PROMPT }],
      },
      contents: [
        ...formattedHistory,
        {
          role: "user",
          parts: [{ text: userPrompt }],
        },
      ],
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 700,
      },
    };

    const geminiRes = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await geminiRes.json();

    if (!geminiRes.ok) {
      return NextResponse.json(
        {
          error: data?.error?.message || "Gagal menghubungi Gemini API.",
        },
        { status: geminiRes.status }
      );
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Maaf, Prof. Arya sedang memproses ulang jawaban. Coba kirim pertanyaan lagi ya.";

    return NextResponse.json({ reply });
  } catch (err) {
    return NextResponse.json(
      { error: "Terjadi kesalahan server pada AI Tutor.", detail: err.message },
      { status: 500 }
    );
  }
}
