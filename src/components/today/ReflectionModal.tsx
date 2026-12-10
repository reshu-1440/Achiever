"use client";

import React, { useState } from "react";
import { Sparkles, X } from "lucide-react";

interface ReflectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (rating: number, note: string) => Promise<void>;
}

const RATING_LABELS: Record<number, string> = {
  1: "Very Easy",
  2: "Easy",
  3: "Balanced",
  4: "Challenging",
  5: "Exhausting",
};

export function ReflectionModal({
  isOpen,
  onClose,
  onSubmit,
}: ReflectionModalProps) {
  const [rating, setRating] = useState<number>(3);
  const [note, setNote] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      await onSubmit(rating, note);
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reflection-title"
    >
      <div className="w-full max-w-md rounded-[8px] border border-border bg-surface p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-4 w-4 text-accent" strokeWidth={1.5} />
            <h2 id="reflection-title" className="font-serif text-[22px] font-medium text-text leading-snug">
              Daily Reflection & Streak Check-In
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reflection modal"
            className="h-7 w-7 inline-flex items-center justify-center rounded-[6px] text-text-3 hover:bg-surface-2 hover:text-text transition-colors duration-120 ease-out"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-[13px] font-medium text-text-2 mb-2.5">
              How demanding was today? (1 = very easy, 5 = exhausting)
            </label>
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setRating(num)}
                  className={`py-2.5 rounded-[6px] border font-mono text-[14px] font-medium transition-colors duration-120 ease-out ${
                    rating === num
                      ? "bg-accent border-accent text-white dark:text-[#141413]"
                      : "border-border text-text-2 hover:bg-surface-2 hover:text-text"
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[13px] text-text-2">
              Selected: <span className="font-medium text-accent">{RATING_LABELS[rating]}</span>
              {rating <= 2 && " — Tomorrow will include +1 bonus DSA problem."}
              {rating === 5 && " — Two 5/5 days in a row will automatically lighten tomorrow."}
            </p>
          </div>

          <div>
            <label
              htmlFor="reflection-note"
              className="block text-[13px] font-medium text-text-2 mb-1.5"
            >
              One-line note (what clicked or what slowed you down?)
            </label>
            <input
              id="reflection-note"
              type="text"
              maxLength={280}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Hashing patterns felt clear; need faster C++ STL syntax."
              className="w-full rounded-[6px] border border-border focus:border-border-strong bg-surface-2 px-3.5 py-2.5 text-[14px] text-text placeholder:text-text-3 transition-colors duration-120 ease-out"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-[6px] border border-border text-[13px] font-medium text-text-2 hover:bg-surface-2 hover:text-text transition-colors duration-120 ease-out"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-[6px] bg-accent text-white dark:text-[#141413] text-[13px] font-medium hover:opacity-90 disabled:opacity-60 transition-colors duration-120 ease-out"
            >
              {submitting ? "Saving..." : "Complete Day & Update Streak"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
