"use client";

import React, { useEffect, useRef, useState } from "react";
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

  // Optional in-memory microphone self-playback (not saved to SQLite)
  const [recordMic, setRecordMic] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const endAtMsRef = useRef<number | null>(null);

  function stopMicStream() {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }

  useEffect(() => {
    return () => {
      stopMicStream();
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!running) return;

    const syncRemaining = () => {
      if (endAtMsRef.current === null) return;
      const rem = Math.max(0, Math.ceil((endAtMsRef.current - Date.now()) / 1000));
      setSecondsLeft(rem);
      if (rem <= 0) {
        endAtMsRef.current = null;
        setRunning(false);
        stopMicStream();
        if (!isCompleted) {
          onComplete();
        }
      }
    };

    const id = window.setInterval(syncRemaining, 250);
    document.addEventListener("visibilitychange", syncRemaining);
    window.addEventListener("focus", syncRemaining);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", syncRemaining);
      window.removeEventListener("focus", syncRemaining);
    };
  }, [running, isCompleted, onComplete]);

  async function toggleRun() {
    if (running) {
      if (endAtMsRef.current !== null) {
        const rem = Math.max(0, Math.ceil((endAtMsRef.current - Date.now()) / 1000));
        setSecondsLeft(rem);
      }
      endAtMsRef.current = null;
      setRunning(false);
      if (recorderRef.current?.state === "recording") {
        recorderRef.current.pause();
      }
      return;
    }

    setMicError(null);
    if (recordMic && (!recorderRef.current || recorderRef.current.state === "inactive")) {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          setMicError("Mic recording requires HTTPS or localhost.");
        } else {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          streamRef.current = stream;
          const recorder = new MediaRecorder(stream);
          chunksRef.current = [];
          recorder.ondataavailable = (ev) => {
            if (ev.data.size > 0) chunksRef.current.push(ev.data);
          };
          recorder.onstop = () => {
            const blob = new Blob(chunksRef.current, { type: "audio/webm" });
            if (blob.size > 0) {
              setAudioUrl((prev) => {
                if (prev) URL.revokeObjectURL(prev);
                return URL.createObjectURL(blob);
              });
            }
          };
          recorder.start();
          recorderRef.current = recorder;
        }
      } catch {
        setMicError("Mic permission denied — running timer without audio.");
      }
    } else if (recorderRef.current?.state === "paused") {
      recorderRef.current.resume();
    }

    const baseSec = secondsLeft > 0 ? secondsLeft : DURATION;
    if (secondsLeft <= 0) setSecondsLeft(DURATION);
    endAtMsRef.current = Date.now() + baseSec * 1000;
    setRunning(true);
  }

  function reset() {
    endAtMsRef.current = null;
    setRunning(false);
    stopMicStream();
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

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 text-[11px] text-text-2 cursor-pointer mr-1">
            <input
              type="checkbox"
              checked={recordMic}
              disabled={running}
              onChange={(e) => setRecordMic(e.target.checked)}
              className="h-3.5 w-3.5 accent-[var(--accent)]"
            />
            Self-playback
          </label>
          <span className="font-mono text-[15px] font-medium tabular-nums text-text">
            {mins}:{secs}
          </span>
          <button
            type="button"
            onClick={() => void toggleRun()}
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

      {micError && <div className="text-[11px] text-medium">{micError}</div>}

      {audioUrl && (
        <div className="pt-1 space-y-1">
          <div className="text-[11px] font-mono text-text-3">
            In-memory playback (spot filler words &amp; pace; cleared on reload):
          </div>
          <audio controls src={audioUrl} className="w-full h-8" />
        </div>
      )}

      {secondsLeft === 0 && (
        <div className="flex items-center gap-1.5 text-[13px] font-medium text-accent">
          <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.5} />
          2-minute session finished! Note 3 mistakes below.
        </div>
      )}
    </div>
  );
}
