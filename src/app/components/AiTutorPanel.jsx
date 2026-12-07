"use client";

import React, { useState } from "react";
import { Send, Sparkles, GraduationCap } from "lucide-react";

const QUICK_PROMPTS = [
  "Jelaskan rumus Reduced Adjective Clause (Anti-Kena-Prank)",
  "Apa bedanya 'The number of' vs 'A number of'?",
  "Kasih 3 trik cepat Listening Part A untuk hindari bunyi mirip",
  "Cara membedakan Word Form Noun vs Adjective di Written Expression",
];

export default function AiTutorPanel({ activeContext = "TOEFL ITP 550+" }) {
  const [messages, setMessages] = useState([
    {
      role: "model",
      text: "Halo! Saya Prof. Arya Pratama. Tanyakan soal Structure, jebakan Listening, atau strategi Reading apa saja—kita bedah cepat sampai tembus 550+.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async (textToSend) => {
    const clean = (textToSend || input).trim();
    if (!clean || loading) return;

    const nextMessages = [...messages, { role: "user", text: clean }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: clean,
          context: activeContext,
          history: messages,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menghubungi Prof. Arya.");
      }
      setMessages((prev) => [...prev, { role: "model", text: data.reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: `⚠️ ${err.message} (Pastikan GEMINI_API_KEY sudah dipasang di Vercel Environment Variables).`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[540px]">
      <div className="bg-slate-900 text-white p-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-500/25 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-base">Prof. Arya Pratama (AI Tutor)</h3>
            <p className="text-xs text-slate-300">
              Terhubung aman lewat Server API Route · Fokus Target 550+
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300">
          Server Protected
        </span>
      </div>

      {/* Quick Prompts */}
      <div className="p-3 bg-slate-50 border-b border-slate-200 flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((q, i) => (
          <button
            key={i}
            onClick={() => sendMessage(q)}
            disabled={loading}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-indigo-400 text-xs text-slate-700 transition"
          >
            <Sparkles className="w-3 h-3 text-indigo-500" />
            {q}
          </button>
        ))}
      </div>

      {/* Chat Messages */}
      <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[420px]">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === "user"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-800 border border-slate-200"
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="text-xs text-slate-500 animate-pulse">
            Prof. Arya sedang menulis pembahasan...
          </div>
        )}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="p-3 border-t border-slate-200 bg-white flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Tempel soal TOEFL atau tanyakan rumus ke Prof. Arya..."
          className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
          Kirim
        </button>
      </form>
    </div>
  );
}
