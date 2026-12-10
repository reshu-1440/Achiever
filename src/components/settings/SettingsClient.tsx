"use client";

import React, { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  CalendarRange,
  Download,
  GraduationCap,
  KeyRound,
  Plus,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { ExamRange } from "@/lib/planner/generator";
import { SettingsGuideSection } from "@/components/settings/SettingsGuideSection";

const subscribeNoop = () => () => {};

function getNotificationSnapshot(): string {
  if (typeof window !== "undefined" && "Notification" in window) {
    return Notification.permission;
  }
  return "unsupported";
}

function getNotificationServerSnapshot(): string {
  return "checking";
}

export interface SettingsDTO {
  id: number;
  startDate: string;
  planDays: number;
  theme: string;
  lightMode: boolean;
  fullWeekendMode: boolean;
  freezeStreakOnExam: boolean;
  examRangesJson: string;
  reminderTime: string;
  reminderEnabled: boolean;
  weeklyAppTarget: number;
  geminiApiKey: string | null;
}

function parseExamRanges(raw: string): ExamRange[] {
  try {
    return JSON.parse(raw) as ExamRange[];
  } catch {
    return [];
  }
}

export function SettingsClient({
  initialSettings,
  today,
}: {
  initialSettings: SettingsDTO;
  today: string;
}) {
  const router = useRouter();
  const [startDate, setStartDate] = useState(initialSettings.startDate);
  const [planDays, setPlanDays] = useState(initialSettings.planDays);
  const [weeklyAppTarget, setWeeklyAppTarget] = useState(
    initialSettings.weeklyAppTarget
  );
  const [theme, setTheme] = useState<"dark" | "light">(
    initialSettings.theme === "light" ? "light" : "dark"
  );
  const [lightMode, setLightMode] = useState(initialSettings.lightMode);
  const [fullWeekendMode, setFullWeekendMode] = useState(
    initialSettings.fullWeekendMode
  );
  const [freezeStreakOnExam, setFreezeStreakOnExam] = useState(
    initialSettings.freezeStreakOnExam
  );
  const [examRanges, setExamRanges] = useState<ExamRange[]>(
    parseExamRanges(initialSettings.examRangesJson)
  );
  const [reminderEnabled, setReminderEnabled] = useState(
    initialSettings.reminderEnabled
  );
  const [reminderTime, setReminderTime] = useState(initialSettings.reminderTime);
  const [geminiApiKey, setGeminiApiKey] = useState(
    initialSettings.geminiApiKey ?? ""
  );

  // New Exam Range Form
  const [examLabel, setExamLabel] = useState("");
  const [examStart, setExamStart] = useState("");
  const [examEnd, setExamEnd] = useState("");

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [notifPermOverride, setNotifPermOverride] = useState<string | null>(null);
  const browserNotifPerm = useSyncExternalStore(
    subscribeNoop,
    getNotificationSnapshot,
    getNotificationServerSnapshot
  );
  const notifPerm = notifPermOverride ?? browserNotifPerm;

  async function savePatch(payload: Record<string, unknown>, successText: string) {
    setErrorMsg(null);
    setStatusMsg(null);
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        setErrorMsg(err.error ?? "Failed to update settings");
        return false;
      }

      if (payload.theme) {
        document.documentElement.classList.toggle("dark", payload.theme === "dark");
      }
      window.dispatchEvent(
        new CustomEvent("achiever:settings-updated", {
          detail: { reminderEnabled, reminderTime, ...payload },
        })
      );
      window.dispatchEvent(new CustomEvent("achiever:plan-updated"));
      router.refresh();
      setStatusMsg(successText);
      return true;
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveGeneral(e: React.FormEvent) {
    e.preventDefault();
    await savePatch(
      {
        startDate,
        planDays: Number(planDays),
        weeklyAppTarget: Number(weeklyAppTarget),
        theme,
      },
      "Plan settings saved."
    );
  }

  async function handleAddExamRange(e: React.FormEvent) {
    e.preventDefault();
    const newRange: ExamRange = {
      id: `exam-${Date.now()}`,
      label: examLabel.trim(),
      startDate: examStart,
      endDate: examEnd,
    };
    const nextRanges = [...examRanges, newRange];
    const ok = await savePatch(
      { examRanges: nextRanges },
      `Added exam range "${newRange.label}".`
    );
    if (ok) {
      setExamRanges(nextRanges);
      setExamLabel("");
      setExamStart("");
      setExamEnd("");
    }
  }

  async function handleDeleteExamRange(id: string) {
    const nextRanges = examRanges.filter((r) => r.id !== id);
    const ok = await savePatch({ examRanges: nextRanges }, "Removed exam range.");
    if (ok) {
      setExamRanges(nextRanges);
    }
  }

  async function requestNotificationPermission() {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotifPermOverride("unsupported");
      return;
    }
    const res = await Notification.requestPermission();
    setNotifPermOverride(res);
  }

  function testNotification() {
    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
      new Notification("Achiever — Test Reminder", {
        body: `Your daily study reminder is set for ${reminderTime}.`,
      });
    }
    setStatusMsg(`Reminder active for ${reminderTime} daily (browser alerts: ${notifPerm}).`);
  }

  async function handleImportBackup(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setStatusMsg(null);
    setImporting(true);

    try {
      const text = await file.text();
      const json = JSON.parse(text) as unknown;
      const res = await fetch("/api/backup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(json),
      });
      const data = (await res.json()) as {
        error?: string;
        restored?: {
          dailyPlans: number;
          dsaProblems: number;
          aimlTopics: number;
          projects: number;
          internshipApplications: number;
        };
      };
      if (!res.ok) {
        setErrorMsg(data.error ?? "Import failed");
        return;
      }
      setStatusMsg(
        `Backup restored: ${data.restored?.dailyPlans ?? 0} daily plans, ${data.restored?.dsaProblems ?? 0} DSA problems, ${data.restored?.projects ?? 0} projects.`
      );
      router.refresh();
    } catch {
      setErrorMsg("Could not parse JSON backup file.");
    } finally {
      setImporting(false);
      e.target.value = "";
    }
  }

  return (
    <div className="w-full space-y-6">
      <div className="pb-4 border-b border-border">
        <h1 className="font-serif text-[28px] sm:text-[32px] leading-[1.15] tracking-[-0.01em] font-medium text-text">
          Settings & Backup
        </h1>
        <p className="text-[14px] text-text-2 mt-1">
          Configure your 6-month start date, semester exam ranges, daily reminders, and JSON backups.
        </p>
      </div>

      {statusMsg && (
        <div className="rounded-[8px] border border-accent bg-accent-soft px-4 py-3 text-sm text-accent">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-[8px] border border-hard/40 bg-hard/10 px-4 py-3 text-sm text-hard">
          {errorMsg}
        </div>
      )}

      {/* 1. Plan & General Settings */}
      <section className="rounded-[8px] border border-border bg-surface p-5 space-y-4">
        <h2 className="text-base font-semibold text-text">6-Month Plan Configuration</h2>
        <form onSubmit={handleSaveGeneral} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-medium text-text-2 mb-1">Day 1 Start Date</label>
            <input
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm font-mono text-text"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-2 mb-1">Total Plan Days</label>
            <input
              type="number"
              min={30}
              max={365}
              value={planDays}
              onChange={(e) => setPlanDays(Number(e.target.value))}
              className="w-full rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm font-mono text-text"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-2 mb-1">Weekly App Target</label>
            <input
              type="number"
              min={1}
              max={50}
              value={weeklyAppTarget}
              onChange={(e) => setWeeklyAppTarget(Number(e.target.value))}
              className="w-full rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm font-mono text-text"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-2 mb-1">Theme</label>
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value as "dark" | "light")}
              className="w-full rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm text-text"
            >
              <option value="dark">Dark (Charcoal)</option>
              <option value="light">Light (Warm Paper)</option>
            </select>
          </div>
          <div className="sm:col-span-2 lg:col-span-4 flex justify-end pt-1">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-[6px] bg-accent text-white dark:text-[#141413] px-4 py-2 text-sm font-medium hover:opacity-90"
            >
              <Save className="h-4 w-4" /> Save Plan Settings
            </button>
          </div>
        </form>
      </section>

      {/* 2. Exam / Light Mode & Semester Exam Date Ranges */}
      <section className="rounded-[8px] border border-border bg-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-streak" strokeWidth={1.75} />
            <div>
              <h2 className="text-base font-semibold text-text">
                Exam / Light Mode & Semester Exam Dates
              </h2>
              <p className="text-xs text-text-2">
                Auto-switches daily plan to ~2 hours (1 DSA, 30m AI/ML, 15m English) during exam ranges.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !fullWeekendMode;
                setFullWeekendMode(next);
                void savePatch(
                  { fullWeekendMode: next },
                  `Full-Day Weekend Mode turned ${next ? "ON (~6.5h Sat / ~4.5h Sun)" : "OFF (Compact Weekend)"}.`
                );
              }}
              className={`px-3.5 py-1.5 rounded-[6px] border text-xs font-semibold transition-colors ${
                fullWeekendMode
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-border bg-surface-2 text-text-2 hover:text-text"
              }`}
            >
              Full-Day Weekends: {fullWeekendMode ? "ON" : "OFF"}
            </button>

            <button
              type="button"
              onClick={() => {
                const next = !freezeStreakOnExam;
                setFreezeStreakOnExam(next);
                void savePatch(
                  { freezeStreakOnExam: next },
                  `Exam Streak Freeze turned ${next ? "ON (streak protected during exam dates)" : "OFF"}.`
                );
              }}
              className={`px-3.5 py-1.5 rounded-[6px] border text-xs font-semibold transition-colors ${
                freezeStreakOnExam
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-border bg-surface-2 text-text-2 hover:text-text"
              }`}
              title="Keeps your daily streak intact if you skip a day inside an exam date range"
            >
              Exam Streak Freeze: {freezeStreakOnExam ? "ON" : "OFF"}
            </button>

            <button
              type="button"
              onClick={() => {
                const next = !lightMode;
                setLightMode(next);
                void savePatch(
                  { lightMode: next },
                  `Manual Exam / Light Mode turned ${next ? "ON" : "OFF"}.`
                );
              }}
              className={`px-3.5 py-1.5 rounded-[6px] border text-xs font-semibold transition-colors ${
                lightMode
                  ? "border-streak bg-[var(--medium-soft)] text-streak"
                  : "border-border bg-surface-2 text-text-2 hover:text-text"
              }`}
            >
              Manual Light Mode: {lightMode ? "ON" : "OFF"}
            </button>
          </div>
        </div>

        <form
          onSubmit={handleAddExamRange}
          className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-1"
        >
          <input
            type="text"
            required
            value={examLabel}
            onChange={(e) => setExamLabel(e.target.value)}
            placeholder="Exam name (e.g. End-Sem Exams)"
            className="sm:col-span-2 rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm text-text"
          />
          <input
            type="date"
            required
            value={examStart}
            onChange={(e) => setExamStart(e.target.value)}
            aria-label="Exam start date"
            className="rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-xs font-mono text-text"
          />
          <div className="flex gap-2">
            <input
              type="date"
              required
              value={examEnd}
              onChange={(e) => setExamEnd(e.target.value)}
              aria-label="Exam end date"
              className="flex-1 rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-xs font-mono text-text"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-[6px] bg-accent text-white dark:text-[#141413] px-3 py-2 text-xs font-medium shrink-0"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </div>
        </form>

        {examRanges.length === 0 ? (
          <p className="text-xs text-text-3 py-2">
            No semester exam dates added yet. Add them here whenever your college announces dates.
          </p>
        ) : (
          <div className="space-y-2">
            {examRanges.map((r) => {
              const activeToday = today >= r.startDate && today <= r.endDate;
              return (
                <div
                  key={r.id}
                  className="rounded-[6px] border border-border bg-surface-2/60 px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <CalendarRange className="h-3.5 w-3.5 text-text-3" />
                    <span className="font-medium text-text">{r.label}</span>
                    <span className="font-mono text-xs text-text-2">
                      {r.startDate} → {r.endDate}
                    </span>
                    {activeToday && (
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-[4px] bg-[var(--medium-soft)] text-streak">
                        ACTIVE TODAY
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteExamRange(r.id)}
                    className="p-1 text-text-3 hover:text-hard"
                    aria-label={`Delete ${r.label}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. Daily Study Reminder */}
      <section className="rounded-[8px] border border-border bg-surface p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-accent" strokeWidth={1.75} />
          <h2 className="text-base font-semibold text-text">Daily Session Reminder</h2>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 text-sm text-text cursor-pointer">
            <input
              type="checkbox"
              checked={reminderEnabled}
              onChange={(e) => setReminderEnabled(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            Enable daily reminder
          </label>

          <input
            type="time"
            value={reminderTime}
            onChange={(e) => setReminderTime(e.target.value)}
            className="rounded-[6px] border border-border bg-surface-2 px-3 py-1.5 text-sm font-mono text-text"
          />

          <button
            type="button"
            onClick={() =>
              void savePatch(
                { reminderEnabled, reminderTime },
                `Reminder ${reminderEnabled ? `enabled for ${reminderTime}` : "disabled"}.`
              )
            }
            className="rounded-[6px] bg-accent text-white dark:text-[#141413] px-3.5 py-1.5 text-xs font-medium"
          >
            Save Reminder
          </button>

          {notifPerm !== "granted" && notifPerm !== "unsupported" && notifPerm !== "checking" && (
            <button
              type="button"
              onClick={requestNotificationPermission}
              className="rounded-[6px] border border-border bg-surface-2 hover:bg-border px-3 py-1.5 text-xs font-medium text-text"
            >
              Allow Browser Notifications
            </button>
          )}

          <button
            type="button"
            onClick={testNotification}
            className="rounded-[6px] border border-border bg-surface-2 hover:bg-border px-3 py-1.5 text-xs font-medium text-text-2"
          >
            Test Reminder
          </button>
        </div>
        <p className="text-xs text-text-3">
          Browser permission: <span className="font-mono">{notifPerm}</span>. Even if browser notifications are blocked on mobile HTTP, an in-app reminder banner will appear at your chosen time.
        </p>
      </section>

      {/* 4. Optional Gemini API Key */}
      <section className="rounded-[8px] border border-border bg-surface p-5 space-y-3">
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-accent" strokeWidth={1.75} />
          <h2 className="text-base font-semibold text-text">
            Optional Gemini API Key (Phase 5 AI Features)
          </h2>
        </div>
        <p className="text-xs text-text-2">
          Stored locally in your SQLite database. The app works completely offline without it.
        </p>
        <div className="flex flex-wrap gap-2">
          <input
            type="password"
            value={geminiApiKey}
            onChange={(e) => setGeminiApiKey(e.target.value)}
            placeholder="AIza... (optional)"
            className="flex-1 min-w-[220px] rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm font-mono text-text"
          />
          <button
            type="button"
            onClick={() =>
              void savePatch(
                { geminiApiKey: geminiApiKey.trim() || null },
                geminiApiKey.trim() ? "Gemini API key saved." : "Gemini API key cleared."
              )
            }
            className="rounded-[6px] bg-accent text-white dark:text-[#141413] px-4 py-2 text-xs font-medium"
          >
            Save Key
          </button>
        </div>
      </section>

      {/* 5. JSON Export / Import Backup */}
      <section className="rounded-[8px] border border-border bg-surface p-5 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-text">Export / Import JSON Backup</h2>
          <p className="text-xs text-text-2 mt-0.5">
            Download all your progress, problems, projects, notes, and reviews as a single JSON file, or restore from a previous backup.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href="/api/backup"
            className="inline-flex items-center gap-2 rounded-[6px] bg-accent text-white dark:text-[#141413] px-4 py-2 text-sm font-medium hover:opacity-90"
          >
            <Download className="h-4 w-4" />
            Export Data as JSON
          </a>

          <label className="inline-flex items-center gap-2 rounded-[6px] border border-border bg-surface-2 hover:bg-border px-4 py-2 text-sm font-medium text-text cursor-pointer">
            <Upload className="h-4 w-4" />
            {importing ? "Restoring..." : "Import Backup JSON"}
            <input
              type="file"
              accept="application/json,.json"
              onChange={handleImportBackup}
              disabled={importing}
              className="hidden"
            />
          </label>
        </div>
      </section>

      {/* 6. Built-in Platform Handbook & 6-Month Playbook */}
      <SettingsGuideSection />
    </div>
  );
}
