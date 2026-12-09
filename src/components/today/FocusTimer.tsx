"use client";

import React, { useEffect, useState } from "react";
import { Pause, Play, RotateCcw, Timer } from "lucide-react";

interface FocusTimerProps {
  blockMinutes: number;
}

function playSoftBeep() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = 660;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  } catch {
    // Ignore audio context restriction errors
  }
}

export function FocusTimer({ blockMinutes }: FocusTimerProps) {
  const [mode, setMode] = useState<"pomodoro" | "block">("pomodoro");
  const initialSeconds = (mode === "pomodoro" ? 25 : Math.max(5, blockMinutes)) * 60;
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          playSoftBeep();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  function switchMode(nextMode: "pomodoro" | "block") {
    setRunning(false);
    setMode(nextMode);
    setSecondsLeft((nextMode === "pomodoro" ? 25 : Math.max(5, blockMinutes)) * 60);
  }

  function reset() {
    setRunning(false);
    setSecondsLeft(initialSeconds);
  }

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1 text-xs">
      <Timer className="h-3.5 w-3.5 text-indigo-500" />
      <span className="font-mono font-semibold tabular-nums min-w-[44px] text-center">
        {mins}:{secs}
      </span>

      <button
        type="button"
        onClick={() => setRunning((r) => !r)}
        aria-label={running ? "Pause focus timer" : "Start focus timer"}
        className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
      >
        {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
      </button>

      <button
        type="button"
        onClick={reset}
        aria-label="Reset focus timer"
        className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors"
      >
        <RotateCcw className="h-3 w-3" />
      </button>

      <button
        type="button"
        onClick={() => switchMode(mode === "pomodoro" ? "block" : "pomodoro")}
        className="hidden sm:inline-block ml-0.5 text-[10px] px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:opacity-90"
        title="Switch between 25m Pomodoro and full block timer"
      >
        {mode === "pomodoro" ? "25m" : `${blockMinutes}m`}
      </button>
    </div>
  );
}
