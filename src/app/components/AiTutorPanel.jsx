"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Send, Sparkles, GraduationCap, X } from "lucide-react";
import {
  LECTURER_NAME,
  detectPromptLanguageStyle,
  generateSmartFallbackReply,
} from "@/lib/lecturerAI";

function buildContextualQuickPrompts(activeContext) {
  const ctx = String(activeContext || "").toLowerCase();
  if (ctx.includes("listening")) {
    return [
      "Trik cepat Listening Part A biar nggak kejebak bunyi mirip?",
      "Explain Listening passive restatements with an example",
      "Gimana cara tangkap makna idiom & wishes di Part A?",
    ];
  }
  if (ctx.includes("we") || ctx.includes("structure")) {
    return [
      "Bedanya Reduced Adjective Clause sama Participle gimana?",
      "Explain negative inversion traps in TOEFL Structure",
      "Cara cepat bedain Word Form Noun vs Adjective di Part B",
    ];
  }
  if (ctx.includes("review")) {
    return [
      "Strategi paling cepat naikin skor dari 480 ke 550+?",
      "Give me 1 tricky 550+ Structure question to test me",
      "Bedanya 'The number of' vs 'A number of' apa ya?",
    ];
  }
  return [
    "Jelaskan rumus Reduced Adjective Clause + contohnya",
    "Explain negative inversion in English with an example",
    "Trik cepat Listening Part A hindari distractor bunyi mirip",
    "Bedanya Gerund vs Infinitive yang paling sering keluar?",
  ];
}

export default function AiTutorPanel({
  activeContext = "TOEFL ITP 550+",
  pendingPrompt = null,
  onConsumePendingPrompt = null,
  compact = false,
  onClose = null,
}) {
  const [messages, setMessages] = useState([
    {
      role: "model",
      text: `Hai! Saya ${LECTURER_NAME}, mentor TOEFL ITP kamu untuk target 550+. Tanya soal Structure, jebakan Listening, atau strategi Reading apa saja—bebas pakai bahasa Indonesia, full English, atau campur keduanya!`,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastSource, setLastSource] = useState(null); // "gemini" | "fallback" | null
  const [fallbackReason, setFallbackReason] = useState(null);
  const bottomRef = useRef(null);
  const messagesRef = useRef(messages);

  useEffect(() => {
    messagesRef.current = messages;
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = useCallback(
    async (textToSend) => {
      const clean = String(textToSend || "").trim();
      if (!clean || loading) return;

      const historySnapshot = messagesRef.current.slice(-6);
      setMessages((prev) => [...prev, { role: "user", text: clean }]);
      setInput("");
      setLoading(true);

      const detectedStyle = detectPromptLanguageStyle(clean);

      try {
        const res = await fetch("/api/lecturer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: clean,
            context: activeContext,
            history: historySnapshot,
          }),
        });
        const data = await res.json();
        if (res.status === 429) {
          setMessages((prev) => [
            ...prev,
            {
              role: "model",
              text:
                data?.error ||
                "Sebentar ya, permintaan terlalu cepat. Tunggu beberapa detik lalu coba kirim lagi.",
            },
          ]);
          return;
        }
        if (res.ok && data?.reply) {
          const isGemini = data.source === "gemini";
          setLastSource(isGemini ? "gemini" : "fallback");
          setFallbackReason(isGemini ? null : data.fallbackReason || null);
          setMessages((prev) => [...prev, { role: "model", text: data.reply }]);
          return;
        }
        throw new Error("Fallback");
      } catch {
        setLastSource("fallback");
        setFallbackReason("network_error");
        const fallback = generateSmartFallbackReply(
          clean,
          { title: activeContext },
          null,
          detectedStyle
        );
        setMessages((prev) => [...prev, { role: "model", text: fallback }]);
      } finally {
        setLoading(false);
      }
    },
    [activeContext, loading]
  );

  // Auto-send incoming prompt (e.g. from "Bedah Bareng Lecturer AI" button in Error Log)
  useEffect(() => {
    if (!pendingPrompt || loading) return;
    const promptText = String(pendingPrompt).trim();
    if (!promptText) return;
    if (onConsumePendingPrompt) onConsumePendingPrompt();
    queueMicrotask(() => {
      sendMessage(promptText);
    });
  }, [pendingPrompt, loading, onConsumePendingPrompt, sendMessage]);

  const quickPrompts = buildContextualQuickPrompts(activeContext);

  return (
    <div
      className={`bg-white border border-[#E5E2DA] shadow-xs overflow-hidden flex flex-col ${
        compact ? "h-full rounded-t-2xl sm:rounded-2xl" : "rounded-2xl min-h-[540px]"
      }`}
    >
      <div className="bg-[#162B4D] text-white p-4 sm:p-5 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-amber-300 shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-sm sm:text-base truncate">{LECTURER_NAME}</h3>
            <p className="text-[11px] text-slate-300 truncate">
              Auto ID ↔ EN · Mentor TOEFL ITP 550+
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {lastSource === "gemini" ? (
            <span className="inline-flex px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300">
              AI Online
            </span>
          ) : lastSource === "fallback" ? (
            <span
              className="inline-flex px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-400/20 text-amber-300 cursor-help"
              title={
                fallbackReason === "missing_api_key"
                  ? "GEMINI_API_KEY belum terpasang di server"
                  : fallbackReason === "invalid_api_key"
                  ? "GEMINI_API_KEY tidak valid atau ditolak Google"
                  : fallbackReason === "quota_exceeded"
                  ? "Kuota Gemini API sedang penuh atau rate-limited"
                  : fallbackReason === "model_unavailable"
                  ? "Model Gemini yang diminta tidak tersedia"
                  : fallbackReason === "network_error"
                  ? "Gagal terhubung ke server atau Gemini API"
                  : fallbackReason
                  ? `Fallback aktif (${fallbackReason})`
                  : "Menggunakan mode offline lokal"
              }
            >
              {fallbackReason === "missing_api_key"
                ? "Mode Offline (No Key)"
                : fallbackReason === "quota_exceeded"
                ? "Mode Offline (Kuota)"
                : "Mode Offline"}
            </span>
          ) : (
            <span className="hidden sm:inline-flex px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300">
              Auto ID ↔ EN
            </span>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel chat"
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Contextual Quick-Prompt Chips */}
      <div className="p-2.5 sm:p-3 bg-[#F8F7F4] border-b border-[#E5E2DA] flex flex-wrap items-center gap-1.5 shrink-0">
        {quickPrompts.map((q, i) => (
          <button
            key={i}
            type="button"
            onClick={() => sendMessage(q)}
            disabled={loading}
            className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[38px] rounded-full bg-white border border-[#E5E2DA] hover:border-[#1B365D] hover:bg-[#1B365D]/5 text-[11px] font-medium text-slate-700 transition disabled:opacity-50 text-left"
          >
            <Sparkles className="w-3 h-3 text-[#1B365D] shrink-0" />
            <span>{q}</span>
          </button>
        ))}
      </div>

      {/* Chat Messages */}
      <div
        className={`flex-1 p-4 sm:p-5 space-y-3 overflow-y-auto ${
          compact ? "min-h-0" : "max-h-[420px]"
        }`}
      >
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-[#1B365D] text-white rounded-br-sm whitespace-pre-wrap"
                  : "bg-[#F8F7F4] text-slate-800 border border-[#E5E2DA] rounded-bl-sm space-y-1.5"
              }`}
            >
              {msg.role === "user" ? msg.text : renderRichMessage(msg.text)}
            </div>
          </div>
        ))}
        {loading && (
          <div className="text-xs text-slate-500 italic animate-pulse">
            {LECTURER_NAME} sedang menyiapkan penjelasan...
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="p-3 border-t border-[#E5E2DA] bg-white flex items-center gap-2 shrink-0"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Tanya grammar, reading, listening (ID / EN)..."
          className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-[#E5E2DA] bg-[#FAF9F5] text-xs sm:text-sm focus:outline-none focus:border-[#1B365D]"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#1B365D] hover:bg-[#142947] text-white text-xs sm:text-sm font-semibold disabled:opacity-50 shrink-0"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Kirim</span>
        </button>
      </form>
    </div>
  );
}

function renderInlineMarkdown(text) {
  const parts = String(text || "").split(/(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`\n]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-bold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1 py-0.5 rounded bg-black/5 font-mono text-[0.92em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

function renderRichMessage(text) {
  const lines = String(text || "").split(/\r?\n/);
  return lines.map((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return <div key={idx} className="h-1" />;
    }
    const bulletMatch = trimmed.match(/^(?:[-•*]|\d+\.)\s+(.*)$/);
    if (bulletMatch) {
      return (
        <div key={idx} className="flex items-start gap-2 pl-1">
          <span className="text-[#1B365D] font-bold mt-0.5">•</span>
          <span>{renderInlineMarkdown(bulletMatch[1])}</span>
        </div>
      );
    }
    return <p key={idx}>{renderInlineMarkdown(line)}</p>;
  });
}
