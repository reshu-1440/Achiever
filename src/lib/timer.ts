export type TimerMode = "pomodoro" | "block";

export interface PersistedTimerState {
  mode: TimerMode;
  running: boolean;
  remainingSec: number;
  endAtMs: number | null;
}

/**
 * Computes the default duration in seconds for either a 25m focus sprint or the full block.
 */
export function computeInitialDurationSec(mode: TimerMode, blockMinutes: number): number {
  return (mode === "pomodoro" ? 25 : Math.max(5, blockMinutes)) * 60;
}

/**
 * Resolves live remaining seconds from a persisted wall-clock timer state.
 * Using `endAtMs - nowMs` prevents browser background-tab throttling from pausing the timer.
 */
export function resolveRemainingSec(
  state: PersistedTimerState,
  nowMs: number = Date.now()
): { remainingSec: number; completed: boolean } {
  if (!state.running || state.endAtMs === null) {
    return {
      remainingSec: Math.max(0, Math.round(state.remainingSec)),
      completed: false,
    };
  }
  const rem = Math.max(0, Math.ceil((state.endAtMs - nowMs) / 1000));
  return { remainingSec: rem, completed: rem <= 0 };
}
