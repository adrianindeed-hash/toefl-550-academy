import {
  buildLecturerSystemPrompt,
  detectPromptLanguageStyle,
  generateSmartFallbackReply,
  sanitizeLecturerOutput
} from "@/lib/lecturerAI";

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 12;
const ipHits = new Map();

function checkRateLimit(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  const clientKey = (forwarded?.split(",")[0] || realIp || "local").trim();
  const now = Date.now();

  // Opportunistic cleanup so map stays small
  if (ipHits.size > 500) {
    for (const [key, stamps] of ipHits.entries()) {
      const fresh = stamps.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
      if (fresh.length === 0) ipHits.delete(key);
      else ipHits.set(key, fresh);
    }
  }

  const prev = ipHits.get(clientKey) || [];
  const recent = prev.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = recent[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 1000));
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  ipHits.set(clientKey, recent);
  return { allowed: true, retryAfterSeconds: 0 };
}

function normalizeGeminiContents(history, currentMessage) {
  const safeHistory = Array.isArray(history) ? history.slice(-6) : [];
  const normalized = [];

  for (const item of safeHistory) {
    if (!item || typeof item.text !== "string") continue;
    const text = item.text.trim().slice(0, 700);
    if (!text) continue;
    const role = item.sender === "user" || item.role === "user" ? "user" : "model";

    // Gemini expects conversation turns to begin with a user message
    if (normalized.length === 0 && role === "model") continue;

    // Avoid consecutive duplicate roles by merging
    const prev = normalized[normalized.length - 1];
    if (prev && prev.role === role) {
      prev.parts[0].text = `${prev.parts[0].text}\n${text}`;
    } else {
      normalized.push({ role, parts: [{ text }] });
    }
  }

  // Append current user message (avoid duplicating if caller already included it at the tail)
  const last = normalized[normalized.length - 1];
  if (last && last.role === "user" && last.parts[0].text === currentMessage) {
    return normalized;
  }
  if (last && last.role === "user") {
    last.parts[0].text = `${last.parts[0].text}\n${currentMessage}`;
  } else {
    normalized.push({ role: "user", parts: [{ text: currentMessage }] });
  }

  return normalized;
}

export async function POST(request) {
  try {
    const rate = checkRateLimit(request);
    if (!rate.allowed) {
      return Response.json(
        {
          error: `Terlalu banyak permintaan. Coba lagi dalam ${rate.retryAfterSeconds} detik ya.`,
          retryAfterSeconds: rate.retryAfterSeconds
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) }
        }
      );
    }

    const body = await request.json();
    const message = typeof body?.message === "string" ? body.message.trim().slice(0, 1000) : "";

    if (!message) {
      return Response.json(
        { error: "Message is required." },
        { status: 400 }
      );
    }

    const currentTopic =
      body?.currentTopic && typeof body.currentTopic === "object"
        ? body.currentTopic
        : typeof body?.context === "string" && body.context.trim()
        ? { title: body.context.trim().slice(0, 140) }
        : null;
    const activeQuestion =
      body?.activeQuestion && typeof body.activeQuestion === "object"
        ? body.activeQuestion
        : null;
    const history = Array.isArray(body?.history) ? body.history : [];

    const languageStyle = detectPromptLanguageStyle(message);
    const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";

    if (!apiKey) {
      return Response.json({
        reply: generateSmartFallbackReply(message, currentTopic, activeQuestion, languageStyle),
        languageStyle,
        source: "fallback"
      });
    }

    const systemPrompt = buildLecturerSystemPrompt({
      languageStyle,
      currentTopic,
      activeQuestion
    });

    const contents = normalizeGeminiContents(history, message);
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(15_000),
      body: JSON.stringify({
        contents,
        systemInstruction: { parts: [{ text: systemPrompt }] },
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 700,
          thinkingConfig: { thinkingBudget: 0 }
        }
      })
    });

    if (response.ok) {
      const result = await response.json();
      const rawReply = result?.candidates?.[0]?.content?.parts?.[0]?.text;
      const cleanReply = sanitizeLecturerOutput(rawReply);

      if (cleanReply) {
        return Response.json({
          reply: cleanReply,
          languageStyle,
          source: "gemini"
        });
      }
    }

    return Response.json({
      reply: generateSmartFallbackReply(message, currentTopic, activeQuestion, languageStyle),
      languageStyle,
      source: "fallback"
    });
  } catch {
    return Response.json(
      {
        reply: generateSmartFallbackReply("", null, null, "id-mixed"),
        languageStyle: "id-mixed",
        source: "fallback"
      },
      { status: 200 }
    );
  }
}
