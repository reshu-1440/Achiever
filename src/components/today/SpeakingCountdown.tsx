"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Mic, Pause, Play, RotateCcw } from "lucide-react";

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
    <div className="mt-3 rounded-[6px] border border-border border-l-2 border-l-accent bg-surface-2 p-3.5 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.06em] font-medium text-accent">
          <Mic className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Mandatory 2-Min Speaking Prompt</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[15px] font-medium tabular-nums text-text">
            {mins}:{secs}
          </span>
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 rounded-[6px] bg-accent text-white dark:text-[#141413] px-2.5 py-1 text-[12px] font-medium hover:opacity-90 transition-colors duration-120 ease-out"
          >
            {running ? (
              <>
                <Pause className="h-3 w-3" strokeWidth={1.5} /> Pause
              </>
            ) : (
              <>
                <Play className="h-3 w-3" strokeWidth={1.5} /> {secondsLeft === DURATION ? "Start 2:00" : "Resume"}
              </>
            )}
          </button>
          <button
            type="button"
            onClick={reset}
            aria-label="Reset 2-minute timer"
            className="h-7 w-7 inline-flex items-center justify-center rounded-[6px] border border-border text-text-2 hover:bg-surface hover:text-text transition-colors duration-120 ease-out"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <p className="text-[14px] text-text leading-relaxed">
        “{topic}”
      </p>

      <div className="h-1 w-full rounded-[1px] bg-border overflow-hidden">
        <div
          className="h-full bg-accent transition-all duration-120 ease-out"
          style={{ width: `${isCompleted ? 100 : progressPct}%` }}
        />
      </div>

      {secondsLeft === 0 && (
        <div className="flex items-center gap-1.5 text-[13px] font-medium text-accent">
          <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.5} />
          2-minute session finished! Note 3 mistakes below.
        </div>
      )}
    </div>
  );
}
