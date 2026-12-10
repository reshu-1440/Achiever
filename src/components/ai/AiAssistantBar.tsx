"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Bot, Send, Sparkles, Wand2, X } from "lucide-react";

interface ChatMessage {
  role: "user" | "model";
  text: string;
}

interface RegeneratedPreview {
  rationale: string;
  plan: {
    date: string;
    dayNumber: number;
    tasks: Array<{ id: number; block: string; title: string; timeBudgetMin: number }>;
  };
}

export function AiAssistantBar({ hasGeminiKey }: { hasGeminiKey: boolean }) {
  const [regenerating, setRegenerating] = useState(false);
  const [regenPreview, setRegenPreview] = useState<RegeneratedPreview | null>(null);
  const [regenError, setRegenError] = useState<string | null>(null);

  const [coachOpen, setCoachOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  if (!hasGeminiKey) {
    return (
      <div className="rounded-[8px] border border-dashed border-border px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-text-3">
        <span className="flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5" />
          Optional AI Coach &amp; AI Plan Regeneration available when a Gemini API key is set.
        </span>
        <Link href="/settings" className="text-accent hover:underline font-medium">
          Add key in Settings →
        </Link>
      </div>
    );
  }

  async function handleRegenerate() {
    if (regenerating) return;
    setRegenerating(true);
    setRegenError(null);
    try {
      const res = await fetch("/api/ai/regenerate", { method: "POST" });
      const data = (await res.json()) as {
        error?: string;
        rationale?: string;
        plan?: RegeneratedPreview["plan"];
      };
      if (!res.ok || !data.plan) {
        setRegenError(data.error ?? "Failed to regenerate tomorrow's plan.");
        return;
      }
      setRegenPreview({
        rationale: data.rationale ?? "Plan updated.",
        plan: data.plan,
      });
    } catch {
      setRegenError("Network error contacting AI endpoint.");
    } finally {
      setRegenerating(false);
    }
  }

  async function sendCoachMessage(textToSend: string) {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;
    setChatError(null);
    const nextHistory: ChatMessage[] = [...messages, { role: "user", text: trimmed }];
    setMessages(nextHistory);
    setInput("");
    setSending(true);

    try {
      const res = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: messages,
        }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        setChatError(data.error ?? "Coach could not reply right now.");
        return;
      }
      setMessages([...nextHistory, { role: "model", text: data.reply }]);
    } catch {
      setChatError("Network error contacting AI coach.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="rounded-[8px] border border-border bg-surface p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Bot className="h-4 w-4 text-accent" strokeWidth={1.75} />
          <div>
            <h3 className="text-sm font-semibold text-text">AI Study Assistant</h3>
            <p className="text-xs text-text-3">
              Uses your live streak, DSA weak topics, and recent reflections.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRegenerate}
            disabled={regenerating}
            className="inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-surface-2 hover:bg-border px-3 py-1.5 text-xs font-medium text-text disabled:opacity-60"
          >
            <Wand2 className="h-3.5 w-3.5 text-accent" />
            {regenerating
              ? "Regenerating..."
              : "Regenerate tomorrow's plan with AI"}
          </button>

          <button
            type="button"
            onClick={() => setCoachOpen((o) => !o)}
            className="inline-flex items-center gap-1.5 rounded-[6px] bg-accent text-white dark:text-[#141413] px-3 py-1.5 text-xs font-medium hover:opacity-90"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {coachOpen ? "Hide Coach" : "Ask my coach"}
          </button>
        </div>
      </div>

      {regenError && (
        <div className="rounded-[6px] border border-hard/40 bg-hard/10 px-3 py-2 text-xs text-hard">
          {regenError}
        </div>
      )}

      {regenPreview && (
        <div className="rounded-[6px] border border-accent/40 bg-accent-soft/40 p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold text-accent">
              Tomorrow ({regenPreview.plan.date} · Day {regenPreview.plan.dayNumber}) Saved
            </span>
            <button
              type="button"
              onClick={() => setRegenPreview(null)}
              className="text-text-3 hover:text-text"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="text-xs text-text-2">{regenPreview.rationale}</p>
          <ul className="space-y-1 text-xs text-text">
            {regenPreview.plan.tasks.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-2">
                <span className="truncate">
                  <span className="font-mono text-[10px] text-text-3 mr-1.5">[{t.block}]</span>
                  {t.title}
                </span>
                <span className="font-mono text-[11px] text-text-3 shrink-0">
                  {t.timeBudgetMin}m
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {coachOpen && (
        <div className="rounded-[6px] border border-border bg-surface-2/60 p-3.5 space-y-3">
          {messages.length === 0 && (
            <div className="flex flex-wrap gap-1.5">
              {[
                "What should I focus on this week?",
                "How should I revise my weak DSA topics?",
                "Am I on track for Month 3 applications?",
              ].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => void sendCoachMessage(chip)}
                  className="rounded-[4px] border border-border bg-surface px-2.5 py-1 text-[11px] text-text-2 hover:text-text hover:border-border-strong"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          {messages.length > 0 && (
            <div className="max-h-64 overflow-y-auto space-y-2.5 pr-1">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`rounded-[6px] px-3 py-2 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed ${
                    m.role === "user"
                      ? "bg-accent text-white dark:text-[#141413] ml-8"
                      : "bg-surface border border-border text-text mr-8"
                  }`}
                >
                  {m.text}
                </div>
              ))}
              {sending && (
                <div className="text-xs text-text-3 font-mono">Coach is thinking...</div>
              )}
            </div>
          )}

          {chatError && (
            <div className="text-xs text-hard">{chatError}</div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendCoachMessage(input);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask your coach about DSA, ML projects, or internship prep..."
              className="flex-1 rounded-[6px] border border-border bg-surface px-3 py-2 text-xs sm:text-sm text-text"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="inline-flex items-center gap-1 rounded-[6px] bg-accent text-white dark:text-[#141413] px-3.5 py-2 text-xs font-medium disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              Send
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
