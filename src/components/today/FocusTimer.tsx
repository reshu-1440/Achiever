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
    <div className="inline-flex items-center gap-1.5">
      <Timer className="h-4 w-4 text-text-3 shrink-0" strokeWidth={1.5} />
      <span className="font-mono text-[15px] font-medium tabular-nums min-w-[48px] text-center text-text">
        {mins}:{secs}
      </span>

      <button
        type="button"
        onClick={() => setRunning((r) => !r)}
        aria-label={running ? "Pause focus timer" : "Start focus timer"}
        className="h-7 w-7 inline-flex items-center justify-center rounded-[6px] text-text-2 hover:bg-surface-2 hover:text-text transition-colors duration-120 ease-out"
      >
        {running ? (
          <Pause className="h-3.5 w-3.5" strokeWidth={1.5} />
        ) : (
          <Play className="h-3.5 w-3.5" strokeWidth={1.5} />
        )}
      </button>

      <button
        type="button"
        onClick={reset}
        aria-label="Reset focus timer"
        className="h-7 w-7 inline-flex items-center justify-center rounded-[6px] text-text-3 hover:bg-surface-2 hover:text-text transition-colors duration-120 ease-out"
      >
        <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
      </button>

      <button
        type="button"
        onClick={() => switchMode(mode === "pomodoro" ? "block" : "pomodoro")}
        className="ml-0.5 font-mono text-[11px] leading-none px-1.5 py-1 rounded-[4px] border border-border text-text-3 hover:border-border-strong hover:text-text-2 transition-colors duration-120 ease-out"
        title="Switch between 25m Pomodoro and full block timer"
      >
        {mode === "pomodoro" ? "25m" : `${blockMinutes}m`}
      </button>
    </div>
  );
}
