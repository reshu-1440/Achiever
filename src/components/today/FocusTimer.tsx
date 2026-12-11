"use client";

import React, { useEffect, useMemo, useSyncExternalStore } from "react";
import { Pause, Play, RotateCcw, Timer } from "lucide-react";
import {
  computeInitialDurationSec,
  PersistedTimerState,
  resolveRemainingSec,
  TimerMode,
} from "@/lib/timer";

interface FocusTimerProps {
  blockMinutes: number;
  storageKey?: string;
  blockLabel?: string;
}

interface TimerSnapshot extends PersistedTimerState {
  secondsLeft: number;
}

const STORAGE_PREFIX = "achiever_focus_";
const listeners = new Set<() => void>();
const snapshotCache = new Map<string, TimerSnapshot>();
const serverSnapshotCache = new Map<number, TimerSnapshot>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getServerSnapshot(blockMinutes: number): TimerSnapshot {
  const cached = serverSnapshotCache.get(blockMinutes);
  if (cached) return cached;
  const initial = computeInitialDurationSec("pomodoro", blockMinutes);
  const snap: TimerSnapshot = {
    mode: "pomodoro",
    running: false,
    remainingSec: initial,
    endAtMs: null,
    secondsLeft: initial,
  };
  serverSnapshotCache.set(blockMinutes, snap);
  return snap;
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

function notifyTimerFinished(mode: TimerMode, blockLabel?: string) {
  playSoftBeep();
  if (
    typeof window !== "undefined" &&
    "Notification" in window &&
    Notification.permission === "granted"
  ) {
    try {
      const label = blockLabel ? `${blockLabel}: ` : "";
      const body =
        mode === "pomodoro"
          ? "25m focus sprint finished — review your solution or take a hint if stuck."
          : "Full block timer finished — wrap up and mark your task status.";
      new Notification(`${label}Timer Done`, { body });
    } catch {
      // Ignore notification restrictions
    }
  }
}

function readStoredState(fullKey: string, blockMinutes: number): PersistedTimerState {
  const fallbackSec = computeInitialDurationSec("pomodoro", blockMinutes);
  if (typeof window === "undefined") {
    return { mode: "pomodoro", running: false, remainingSec: fallbackSec, endAtMs: null };
  }
  try {
    const raw = window.localStorage.getItem(fullKey);
    if (!raw) {
      return { mode: "pomodoro", running: false, remainingSec: fallbackSec, endAtMs: null };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedTimerState>;
    const mode: TimerMode = parsed.mode === "block" ? "block" : "pomodoro";
    const running = Boolean(parsed.running);
    const remainingSec =
      typeof parsed.remainingSec === "number" && Number.isFinite(parsed.remainingSec)
        ? Math.max(0, Math.round(parsed.remainingSec))
        : computeInitialDurationSec(mode, blockMinutes);
    const endAtMs =
      running && typeof parsed.endAtMs === "number" && Number.isFinite(parsed.endAtMs)
        ? parsed.endAtMs
        : null;
    return {
      mode,
      running: running && endAtMs !== null,
      remainingSec,
      endAtMs,
    };
  } catch {
    return { mode: "pomodoro", running: false, remainingSec: fallbackSec, endAtMs: null };
  }
}

function writeState(fullKey: string, next: PersistedTimerState): TimerSnapshot {
  const { remainingSec } = resolveRemainingSec(next);
  const snap: TimerSnapshot = { ...next, secondsLeft: remainingSec };
  snapshotCache.set(fullKey, snap);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(fullKey, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  return snap;
}

function getClientSnapshot(fullKey: string, blockMinutes: number): TimerSnapshot {
  const cached = snapshotCache.get(fullKey);
  if (cached) return cached;

  const stored = readStoredState(fullKey, blockMinutes);
  const resolved = resolveRemainingSec(stored);
  const normalized: PersistedTimerState = resolved.completed
    ? { mode: stored.mode, running: false, remainingSec: 0, endAtMs: null }
    : stored;
  const snap: TimerSnapshot = { ...normalized, secondsLeft: resolved.remainingSec };
  snapshotCache.set(fullKey, snap);
  return snap;
}

function reconcileRunningTimer(fullKey: string, blockMinutes: number, blockLabel?: string) {
  const current = snapshotCache.get(fullKey) ?? getClientSnapshot(fullKey, blockMinutes);
  if (!current.running) return;

  const resolved = resolveRemainingSec(current);
  if (resolved.completed) {
    writeState(fullKey, {
      mode: current.mode,
      running: false,
      remainingSec: 0,
      endAtMs: null,
    });
    notifyTimerFinished(current.mode, blockLabel);
    emitChange();
    return;
  }

  if (resolved.remainingSec !== current.secondsLeft) {
    snapshotCache.set(fullKey, { ...current, secondsLeft: resolved.remainingSec });
    emitChange();
  }
}

export function FocusTimer({
  blockMinutes,
  storageKey = "default",
  blockLabel,
}: FocusTimerProps) {
  const fullKey = `${STORAGE_PREFIX}${storageKey}`;

  const getSnap = useMemo(
    () => () => getClientSnapshot(fullKey, blockMinutes),
    [fullKey, blockMinutes]
  );
  const getServer = useMemo(
    () => () => getServerSnapshot(blockMinutes),
    [blockMinutes]
  );

  const timer = useSyncExternalStore(subscribe, getSnap, getServer);

  useEffect(() => {
    const onExternalSync = (ev: StorageEvent) => {
      if (ev.key === fullKey) {
        snapshotCache.delete(fullKey);
        emitChange();
      }
    };
    window.addEventListener("storage", onExternalSync);
    return () => window.removeEventListener("storage", onExternalSync);
  }, [fullKey]);

  useEffect(() => {
    if (!timer.running) return;

    const tick = () => reconcileRunningTimer(fullKey, blockMinutes, blockLabel);
    const id = window.setInterval(tick, 250);
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("focus", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener("focus", tick);
    };
  }, [timer.running, fullKey, blockMinutes, blockLabel]);

  function toggleRun() {
    if (timer.running) {
      const resolved = resolveRemainingSec(timer);
      writeState(fullKey, {
        mode: timer.mode,
        running: false,
        remainingSec: resolved.remainingSec,
        endAtMs: null,
      });
      emitChange();
      return;
    }

    const baseSec =
      timer.secondsLeft > 0
        ? timer.secondsLeft
        : computeInitialDurationSec(timer.mode, blockMinutes);
    writeState(fullKey, {
      mode: timer.mode,
      running: true,
      remainingSec: baseSec,
      endAtMs: Date.now() + baseSec * 1000,
    });
    emitChange();
  }

  function switchMode(nextMode: TimerMode) {
    const nextSec = computeInitialDurationSec(nextMode, blockMinutes);
    writeState(fullKey, {
      mode: nextMode,
      running: false,
      remainingSec: nextSec,
      endAtMs: null,
    });
    emitChange();
  }

  function reset() {
    const nextSec = computeInitialDurationSec(timer.mode, blockMinutes);
    writeState(fullKey, {
      mode: timer.mode,
      running: false,
      remainingSec: nextSec,
      endAtMs: null,
    });
    emitChange();
  }

  const mins = String(Math.floor(timer.secondsLeft / 60)).padStart(2, "0");
  const secs = String(timer.secondsLeft % 60).padStart(2, "0");

  return (
    <div className="inline-flex items-center gap-1.5">
      <Timer className="h-4 w-4 text-text-3 shrink-0" strokeWidth={1.5} />
      <span className="font-mono text-[15px] font-medium tabular-nums min-w-[48px] text-center text-text">
        {mins}:{secs}
      </span>

      <button
        type="button"
        onClick={toggleRun}
        aria-label={timer.running ? "Pause focus timer" : "Start focus timer"}
        className="h-7 w-7 inline-flex items-center justify-center rounded-[6px] text-text-2 hover:bg-surface-2 hover:text-text transition-colors duration-120 ease-out"
      >
        {timer.running ? (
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
        onClick={() => switchMode(timer.mode === "pomodoro" ? "block" : "pomodoro")}
        className="ml-0.5 font-mono text-[11px] leading-none px-1.5 py-1 rounded-[4px] border border-border text-text-3 hover:border-border-strong hover:text-text-2 transition-colors duration-120 ease-out"
        title="Toggle 25m focus sprint (take a hint if stuck after 25m) or full block timer"
      >
        {timer.mode === "pomodoro" ? "25m" : `${blockMinutes}m`}
      </button>
    </div>
  );
}
