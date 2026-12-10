"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, X } from "lucide-react";

interface ReminderWatcherProps {
  initialEnabled: boolean;
  initialTime: string;
}

function getLocalHHMM(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function getLocalTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `achiever_reminded_${y}-${m}-${d}`;
}

export function ReminderWatcher({
  initialEnabled,
  initialTime,
}: ReminderWatcherProps) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [reminderTime, setReminderTime] = useState(initialTime);
  const [bannerOpen, setBannerOpen] = useState(false);

  // Sync when user updates settings on /settings
  useEffect(() => {
    const onSettingsChanged = (e: Event) => {
      const detail = (e as CustomEvent<{ reminderEnabled?: boolean; reminderTime?: string }>).detail;
      if (detail?.reminderEnabled !== undefined) setEnabled(detail.reminderEnabled);
      if (detail?.reminderTime !== undefined) setReminderTime(detail.reminderTime);
    };
    window.addEventListener("achiever:settings-updated", onSettingsChanged);
    return () => window.removeEventListener("achiever:settings-updated", onSettingsChanged);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const checkReminder = () => {
      const key = getLocalTodayKey();
      if (window.localStorage.getItem(key)) return;

      const currentHHMM = getLocalHHMM();
      if (currentHHMM >= reminderTime) {
        window.localStorage.setItem(key, "1");
        setBannerOpen(true);

        if (
          typeof window !== "undefined" &&
          "Notification" in window &&
          Notification.permission === "granted"
        ) {
          try {
            new Notification("Achiever — Start your session", {
              body: `It's ${reminderTime}. Ready for today's DSA, AI/ML & English blocks!`,
            });
          } catch {
            // Ignore notification errors on restricted environments
          }
        }
      }
    };

    checkReminder();
    const id = window.setInterval(checkReminder, 30000);
    return () => window.clearInterval(id);
  }, [enabled, reminderTime]);

  if (!bannerOpen) return null;

  return (
    <div className="mb-5 rounded-[8px] border border-accent bg-accent-soft px-4 py-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 text-sm text-text">
        <Bell className="h-4 w-4 text-accent shrink-0" strokeWidth={1.75} />
        <span>
          <strong>Daily reminder ({reminderTime}):</strong> Start your study session!{" "}
          <Link href="/" className="underline text-accent font-medium ml-1">
            Go to Today
          </Link>
        </span>
      </div>
      <button
        type="button"
        onClick={() => setBannerOpen(false)}
        aria-label="Dismiss reminder"
        className="p-1 rounded-[4px] text-text-2 hover:text-text"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
