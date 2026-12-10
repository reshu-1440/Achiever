"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  BookA,
  Check,
  Mic,
  Plus,
  Shuffle,
  Sparkles,
  Trash2,
  Volume2,
} from "lucide-react";
import { SpeakingCountdown } from "@/components/today/SpeakingCountdown";

export interface VocabDTO {
  id: number;
  word: string;
  meaning: string;
  sentence: string;
  date: string;
}

export interface MistakeDTO {
  id: number;
  mistake: string;
  correction: string;
  note: string | null;
  date: string;
  resolved: boolean;
}

export interface PromptDTO {
  id: number;
  category: string;
  prompt: string;
  lastUsedDate: string | null;
}

export interface ConfidenceEntry {
  weekStart: string;
  rating: number;
}

export interface EnglishProfileDTO {
  id: number;
  selfIntroScript: string;
  weeklyConfidenceJson: string;
}

const CATEGORY_LABEL: Record<string, string> = {
  SELF_INTRO: "Self-Intro",
  PROJECT: "Explain a Project",
  HR: "HR Questions",
  TECH: "Tech Explanation",
};

function parseConfidence(raw: string): ConfidenceEntry[] {
  try {
    return JSON.parse(raw) as ConfidenceEntry[];
  } catch {
    return [];
  }
}

function getWeekStartDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const day = dt.getUTCDay();
  const diffToMon = day === 0 ? -6 : 1 - day;
  dt.setUTCDate(dt.getUTCDate() + diffToMon);
  return dt.toISOString().slice(0, 10);
}

export function EnglishTrackerClient({
  initialVocab,
  initialMistakes,
  initialPrompts,
  initialProfile,
  today,
}: {
  initialVocab: VocabDTO[];
  initialMistakes: MistakeDTO[];
  initialPrompts: PromptDTO[];
  initialProfile: EnglishProfileDTO;
  today: string;
}) {
  const [vocab, setVocab] = useState<VocabDTO[]>(initialVocab);
  const [mistakes, setMistakes] = useState<MistakeDTO[]>(initialMistakes);
  const [prompts, setPrompts] = useState<PromptDTO[]>(initialPrompts);
  const [introScript, setIntroScript] = useState(initialProfile.selfIntroScript);
  const [confidenceEntries, setConfidenceEntries] = useState<ConfidenceEntry[]>(
    parseConfidence(initialProfile.weeklyConfidenceJson)
  );

  const [word, setWord] = useState("");
  const [meaning, setMeaning] = useState("");
  const [sentence, setSentence] = useState("");

  const [mistakeText, setMistakeText] = useState("");
  const [correctionText, setCorrectionText] = useState("");
  const [mistakeNote, setMistakeNote] = useState("");

  const [promptCategory, setPromptCategory] = useState<string>("ALL");
  const [activePrompt, setActivePrompt] = useState<PromptDTO | null>(
    initialPrompts[0] ?? null
  );
  const [newPromptCat, setNewPromptCat] = useState<"SELF_INTRO" | "PROJECT" | "HR" | "TECH">("HR");
  const [newPromptText, setNewPromptText] = useState("");
  const [introSaved, setIntroSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const currentWeekStart = useMemo(() => getWeekStartDate(today), [today]);
  const currentWeekRating =
    confidenceEntries.find((e) => e.weekStart === currentWeekStart)?.rating ?? null;

  const filteredPrompts = useMemo(
    () =>
      promptCategory === "ALL"
        ? prompts
        : prompts.filter((p) => p.category === promptCategory),
    [prompts, promptCategory]
  );

  const wordCount = useMemo(() => {
    const trimmed = introScript.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [introScript]);
  const estSeconds = Math.round((wordCount / 130) * 60);

  async function postAction(payload: Record<string, unknown>) {
    setErrorMsg(null);
    const res = await fetch("/api/english", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = (await res.json()) as { error?: string };
      setErrorMsg(err.error ?? "Action failed");
      return null;
    }
    return res.json();
  }

  async function handleAddVocab(e: React.FormEvent) {
    e.preventDefault();
    const data = (await postAction({
      action: "add_vocab",
      word,
      meaning,
      sentence,
      date: today,
    })) as { vocab?: VocabDTO } | null;
    if (data?.vocab) {
      setVocab((prev) => [data.vocab!, ...prev]);
      setWord("");
      setMeaning("");
      setSentence("");
    }
  }

  async function handleDeleteVocab(id: number) {
    const data = await postAction({ action: "delete_vocab", id });
    if (data) setVocab((prev) => prev.filter((v) => v.id !== id));
  }

  async function handleAddMistake(e: React.FormEvent) {
    e.preventDefault();
    const data = (await postAction({
      action: "add_mistake",
      mistake: mistakeText,
      correction: correctionText,
      note: mistakeNote.trim() || undefined,
      date: today,
    })) as { mistake?: MistakeDTO } | null;
    if (data?.mistake) {
      setMistakes((prev) => [data.mistake!, ...prev]);
      setMistakeText("");
      setCorrectionText("");
      setMistakeNote("");
    }
  }

  async function handleToggleMistake(id: number, resolved: boolean) {
    const data = (await postAction({
      action: "toggle_mistake",
      id,
      resolved,
    })) as { mistake?: MistakeDTO } | null;
    if (data?.mistake) {
      setMistakes((prev) => prev.map((m) => (m.id === id ? data.mistake! : m)));
    }
  }

  async function handleDeleteMistake(id: number) {
    const data = await postAction({ action: "delete_mistake", id });
    if (data) setMistakes((prev) => prev.filter((m) => m.id !== id));
  }

  function pickRandomPrompt() {
    if (filteredPrompts.length === 0) return;
    const pool = filteredPrompts.filter((p) => p.id !== activePrompt?.id);
    const list = pool.length > 0 ? pool : filteredPrompts;
    const next = list[Math.floor(Math.random() * list.length)];
    setActivePrompt(next);
  }

  async function handleAddPrompt(e: React.FormEvent) {
    e.preventDefault();
    const data = (await postAction({
      action: "add_prompt",
      category: newPromptCat,
      prompt: newPromptText,
    })) as { prompt?: PromptDTO } | null;
    if (data?.prompt) {
      setPrompts((prev) => [...prev, data.prompt!]);
      setActivePrompt(data.prompt);
      setNewPromptText("");
    }
  }

  async function handleMarkPromptUsed(id: number) {
    const data = (await postAction({
      action: "mark_prompt_used",
      id,
      date: today,
    })) as { prompt?: PromptDTO } | null;
    if (data?.prompt) {
      setPrompts((prev) => prev.map((p) => (p.id === id ? data.prompt! : p)));
      setActivePrompt(data.prompt);
    }
  }

  async function handleSaveIntro() {
    const data = await postAction({
      action: "save_intro",
      selfIntroScript: introScript,
    });
    if (data) {
      setIntroSaved(true);
      window.setTimeout(() => setIntroSaved(false), 2000);
    }
  }

  function speakWord(text: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-US";
    utter.rate = 0.92;
    window.speechSynthesis.speak(utter);
  }

  async function handleLogConfidence(rating: number) {
    const data = (await postAction({
      action: "log_confidence",
      weekStart: currentWeekStart,
      rating,
    })) as { profile?: EnglishProfileDTO } | null;
    if (data?.profile) {
      setConfidenceEntries(parseConfidence(data.profile.weeklyConfidenceJson));
    }
  }

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-border">
        <h1 className="font-serif text-[28px] sm:text-[32px] leading-[1.15] tracking-[-0.01em] font-medium text-text">
          English & Communication Tracker
        </h1>
        <p className="text-[14px] text-text-2 mt-1">
          Build daily speaking confidence, eliminate repeated mistakes, and sharpen your vocabulary.
        </p>
      </div>

      {errorMsg && (
        <div className="rounded-[8px] border border-hard/40 bg-hard/10 px-4 py-2.5 text-sm text-hard">
          {errorMsg}
        </div>
      )}

      {/* Top Grid: Speaking Practice + Weekly Confidence */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <section className="lg:col-span-2 rounded-[8px] border border-border bg-surface p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Mic className="h-4 w-4 text-accent" strokeWidth={1.75} />
              <h2 className="text-base font-semibold text-text">Speaking Topic Bank</h2>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={promptCategory}
                onChange={(e) => setPromptCategory(e.target.value)}
                className="rounded-[6px] border border-border bg-surface-2 px-2.5 py-1.5 text-xs text-text"
              >
                <option value="ALL">All Categories</option>
                <option value="SELF_INTRO">Self-Intro</option>
                <option value="PROJECT">Explain a Project</option>
                <option value="HR">HR Questions</option>
                <option value="TECH">Tech Explanation</option>
              </select>
              <button
                type="button"
                onClick={pickRandomPrompt}
                className="inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-surface-2 hover:bg-border px-3 py-1.5 text-xs font-medium text-text"
              >
                <Shuffle className="h-3.5 w-3.5" /> Random
              </button>
            </div>
          </div>

          {activePrompt && (
            <SpeakingCountdown
              key={activePrompt.id}
              topic={activePrompt.prompt}
              isCompleted={activePrompt.lastUsedDate === today}
              onComplete={() => void handleMarkPromptUsed(activePrompt.id)}
            />
          )}

          <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
            {filteredPrompts.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setActivePrompt(p)}
                className={`w-full text-left rounded-[6px] px-3 py-2 text-xs sm:text-sm border transition-colors flex items-center justify-between gap-2 ${
                  activePrompt?.id === p.id
                    ? "border-accent bg-accent-soft/60 text-text"
                    : "border-border hover:bg-surface-2 text-text-2"
                }`}
              >
                <span className="truncate">{p.prompt}</span>
                <span className="shrink-0 font-mono text-[10px] px-2 py-0.5 rounded-[4px] bg-surface border border-border text-text-3">
                  {CATEGORY_LABEL[p.category] ?? p.category}
                </span>
              </button>
            ))}
          </div>

          <form onSubmit={handleAddPrompt} className="flex flex-wrap gap-2 pt-1">
            <select
              value={newPromptCat}
              onChange={(e) =>
                setNewPromptCat(
                  e.target.value as "SELF_INTRO" | "PROJECT" | "HR" | "TECH"
                )
              }
              className="rounded-[6px] border border-border bg-surface-2 px-2.5 py-2 text-xs text-text"
            >
              <option value="SELF_INTRO">Self-Intro</option>
              <option value="PROJECT">Project</option>
              <option value="HR">HR</option>
              <option value="TECH">Tech</option>
            </select>
            <input
              type="text"
              required
              value={newPromptText}
              onChange={(e) => setNewPromptText(e.target.value)}
              placeholder="Add your own speaking prompt..."
              className="flex-1 min-w-[180px] rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-xs sm:text-sm text-text placeholder:text-text-3"
            />
            <button
              type="submit"
              className="rounded-[6px] bg-accent text-white dark:text-[#141413] px-3.5 py-2 text-xs font-medium hover:opacity-90"
            >
              Add
            </button>
          </form>
        </section>

        {/* Weekly Speaking Confidence (1-5) */}
        <section className="rounded-[8px] border border-border bg-surface p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-accent" strokeWidth={1.75} />
              <h2 className="text-base font-semibold text-text">Weekly Confidence</h2>
            </div>
            <p className="text-xs text-text-2">
              Week of <span className="font-mono">{currentWeekStart}</span>: rate speaking comfort (1–5).
            </p>
            <div className="grid grid-cols-5 gap-1.5 pt-2">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleLogConfidence(num)}
                  className={`py-2.5 rounded-[6px] border text-sm font-mono font-semibold transition-all ${
                    currentWeekRating === num
                      ? "bg-accent border-accent text-white dark:text-[#141413]"
                      : "border-border text-text hover:bg-surface-2"
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-medium text-text-3">Confidence Trend</div>
            {confidenceEntries.length === 0 ? (
              <p className="text-xs text-text-3 py-4 text-center border border-dashed border-border rounded-[6px]">
                Tap a score above to start your weekly trend.
              </p>
            ) : (
              <div className="flex items-end gap-2 h-24 pt-2">
                {confidenceEntries.slice(-8).map((entry) => (
                  <div
                    key={entry.weekStart}
                    className="flex-1 flex flex-col items-center gap-1 h-full justify-end"
                  >
                    <span className="font-mono text-[11px] font-semibold text-text-2">
                      {entry.rating}
                    </span>
                    <div
                      className="w-full max-w-[26px] rounded-t-[4px] bg-accent"
                      style={{ height: `${(entry.rating / 5) * 100}%` }}
                      title={`${entry.weekStart}: ${entry.rating}/5`}
                    />
                    <span className="font-mono text-[9px] text-text-3">
                      {entry.weekStart.slice(5)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Self-Introduction Script Editor */}
      <section className="rounded-[8px] border border-border bg-surface p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-text">Self-Introduction Script Editor</h2>
            <p className="font-mono text-xs text-text-3">
              {wordCount} words · ~{estSeconds}s speaking time (aim for 60–90 seconds)
            </p>
          </div>
          <button
            type="button"
            onClick={handleSaveIntro}
            className="px-4 py-2 rounded-[6px] bg-accent text-white dark:text-[#141413] text-xs sm:text-sm font-medium hover:opacity-90"
          >
            {introSaved ? "Saved ✓" : "Save Script"}
          </button>
        </div>
        <textarea
          rows={4}
          value={introScript}
          onChange={(e) => setIntroScript(e.target.value)}
          placeholder="Write and refine your 60-90 second internship self-introduction..."
          className="w-full rounded-[6px] border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-text leading-relaxed"
        />
      </section>

      {/* Bottom Grid: Vocabulary Log + Mistakes I Repeat */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Vocabulary Log */}
        <section id="vocab" className="rounded-[8px] border border-border bg-surface p-5 space-y-4">
          <div className="flex items-center gap-2">
            <BookA className="h-4 w-4 text-easy" strokeWidth={1.75} />
            <h2 className="text-base font-semibold text-text">
              Daily Vocabulary ({vocab.length})
            </h2>
          </div>

          <form onSubmit={handleAddVocab} className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={word}
                onChange={(e) => setWord(e.target.value)}
                placeholder="New word (e.g. concise)"
                className="rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm text-text"
              />
              <input
                type="text"
                required
                value={meaning}
                onChange={(e) => setMeaning(e.target.value)}
                placeholder="Simple meaning"
                className="rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm text-text"
              />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={sentence}
                onChange={(e) => setSentence(e.target.value)}
                placeholder="Your own sentence using this word..."
                className="flex-1 rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm text-text"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-[6px] bg-accent text-white dark:text-[#141413] px-3.5 py-2 text-xs font-medium shrink-0 hover:opacity-90"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
          </form>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {vocab.length === 0 ? (
              <p className="text-xs text-text-3 py-6 text-center">
                No vocabulary entries yet. Add today&apos;s 5 words!
              </p>
            ) : (
              vocab.map((v) => (
                <div
                  key={v.id}
                  className="rounded-[6px] border border-border bg-surface-2/60 p-3 flex items-start justify-between gap-2"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-text">{v.word}</span>
                      <button
                        type="button"
                        onClick={() => speakWord(`${v.word}. ${v.sentence}`)}
                        title="Listen to pronunciation (offline TTS)"
                        aria-label={`Pronounce ${v.word}`}
                        className="p-1 rounded-[4px] text-accent hover:bg-surface border border-transparent hover:border-border"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                      <span className="text-xs text-text-2">— {v.meaning}</span>
                    </div>
                    <p className="text-xs text-text-2 italic">“{v.sentence}”</p>
                    <span className="font-mono text-[10px] text-text-3">{v.date}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteVocab(v.id)}
                    className="p-1 text-text-3 hover:text-hard"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Mistakes I Repeat */}
        <section id="mistakes" className="rounded-[8px] border border-border bg-surface p-5 space-y-4">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-streak" strokeWidth={1.75} />
            <h2 className="text-base font-semibold text-text">
              Mistakes I Repeat ({mistakes.filter((m) => !m.resolved).length} active)
            </h2>
          </div>

          <form onSubmit={handleAddMistake} className="space-y-2.5">
            <input
              type="text"
              required
              value={mistakeText}
              onChange={(e) => setMistakeText(e.target.value)}
              placeholder="What I said wrong (e.g. 'I am having 2 projects')"
              className="w-full rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm text-text"
            />
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={correctionText}
                onChange={(e) => setCorrectionText(e.target.value)}
                placeholder="Better phrasing (e.g. 'I have built 2 projects')"
                className="flex-1 rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm text-text"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-[6px] bg-streak text-white px-3.5 py-2 text-xs font-medium shrink-0 hover:opacity-90"
              >
                <Plus className="h-3.5 w-3.5" /> Log
              </button>
            </div>
            <input
              type="text"
              value={mistakeNote}
              onChange={(e) => setMistakeNote(e.target.value)}
              placeholder="Optional rule/tip..."
              className="w-full rounded-[6px] border border-border bg-surface-2 px-3 py-1.5 text-xs text-text"
            />
          </form>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {mistakes.length === 0 ? (
              <p className="text-xs text-text-3 py-6 text-center">
                No mistakes logged yet. Note 3 mistakes after your 2-min speech!
              </p>
            ) : (
              mistakes.map((m) => (
                <div
                  key={m.id}
                  className="rounded-[6px] border border-border bg-surface-2/60 p-3 flex items-start gap-2.5"
                >
                  <button
                    type="button"
                    onClick={() => handleToggleMistake(m.id, !m.resolved)}
                    className={`mt-0.5 h-5 w-5 shrink-0 rounded-[4px] border flex items-center justify-center ${
                      m.resolved
                        ? "bg-accent border-accent text-white dark:text-[#141413]"
                        : "border-border-strong"
                    }`}
                    title="Mark as fixed/resolved"
                  >
                    {m.resolved && <Check className="h-3.5 w-3.5" />}
                  </button>
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div
                      className={`text-xs line-through ${
                        m.resolved ? "text-text-3" : "text-hard"
                      }`}
                    >
                      {m.mistake}
                    </div>
                    <div className="text-xs sm:text-sm font-medium text-easy">
                      → {m.correction}
                    </div>
                    {m.note && <div className="text-[11px] text-text-3">{m.note}</div>}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteMistake(m.id)}
                    className="p-1 text-text-3 hover:text-hard"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
