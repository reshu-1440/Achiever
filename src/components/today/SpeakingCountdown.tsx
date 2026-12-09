"use client";

import React, { useEffect, useState } from "react";
import { Mic, Pause, Play, RotateCcw, CheckCircle2 } from "lucide-react";

interface SpeakingCountdownProps {
  topic: string;
  isCompleted: boolean;
  onComplete: () => void;
}

export function SpeakingCountdown({
  topic,
  isCompleted,
  onComplete,
}: SpeakingCountdownProps) {
  const DURATION = 120; // Mandatory 2-minute daily speaking habit
  const [secondsLeft, setSecondsLeft] = useState(DURATION);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (!isCompleted) {
            onComplete();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, isCompleted, onComplete]);

  function reset() {
    setRunning(false);
    setSecondsLeft(DURATION);
  }

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");
  const progressPct = Math.round(((DURATION - secondsLeft) / DURATION) * 100);

  return (
    <div className="mt-2 rounded-xl border border-indigo-200/80 dark:border-indigo-500/30 bg-indigo-50/70 dark:bg-indigo-500/10 p-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
          <Mic className="h-3.5 w-3.5" />
          <span>Mandatory 2-Min Speaking Prompt</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-sm font-bold tabular-nums text-indigo-900 dark:text-indigo-200">
            {mins}:{secs}
          </span>
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-2.5 py-1 text-xs font-medium transition-colors"
          >
            {running ? (
              <>
                <Pause className="h-3 w-3" /> Pause
              </>
            ) : (
              <>
                <Play className="h-3 w-3" /> {secondsLeft === DURATION ? "Start 2:00" : "Resume"}
              </>
            )}
          </button>
          <button
            type="button"
            onClick={reset}
            aria-label="Reset 2-minute timer"
            className="p-1.5 rounded-lg border border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
        “{topic}”
      </p>

      <div className="h-1.5 w-full rounded-full bg-indigo-200/60 dark:bg-indigo-950 overflow-hidden">
        <div
          className="h-full bg-indigo-600 dark:bg-indigo-400 transition-all duration-300"
          style={{ width: `${isCompleted ? 100 : progressPct}%` }}
        />
      </div>

      {secondsLeft === 0 && (
        <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-3.5 w-3.5" />
          2-minute session finished! Note 3 mistakes below.
        </div>
      )}
    </div>
  );
}
