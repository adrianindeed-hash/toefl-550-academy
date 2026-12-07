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
          setMessages((prev) => [...prev, { role: "model", text: data.reply }]);
          return;
        }
        throw new Error("Fallback");
      } catch {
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
      className={`bg-white border border-slate-200 shadow-sm overflow-hidden flex flex-col ${
        compact ? "h-full rounded-t-3xl sm:rounded-3xl" : "rounded-3xl min-h-[540px]"
      }`}
    >
      <div className="bg-slate-900 text-white p-4 sm:p-5 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-indigo-500/25 border border-indigo-400/30 flex items-center justify-center text-indigo-300 shrink-0">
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
          <span className="hidden sm:inline-flex px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300">
            Auto Code-Switch
          </span>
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
      <div className="p-2.5 sm:p-3 bg-slate-50 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto shrink-0">
        {quickPrompts.map((q, i) => (
          <button
            key={i}
            type="button"
            onClick={() => sendMessage(q)}
            disabled={loading}
            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/50 text-[11px] font-medium text-slate-700 transition disabled:opacity-50"
          >
            <Sparkles className="w-3 h-3 text-indigo-500 shrink-0" />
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
              className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === "user"
                  ? "bg-indigo-600 text-white rounded-br-sm"
                  : "bg-slate-100 text-slate-800 border border-slate-200 rounded-bl-sm"
              }`}
            >
              {msg.text}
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
        className="p-3 border-t border-slate-200 bg-white flex items-center gap-2 shrink-0"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Tanya grammar, reading, listening (ID / EN)..."
          className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold disabled:opacity-50 shrink-0"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Kirim</span>
        </button>
      </form>
    </div>
  );
}
