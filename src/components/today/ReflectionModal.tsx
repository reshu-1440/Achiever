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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reflection-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0e1526] p-5 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-indigo-500" />
            <h2 id="reflection-title" className="text-base font-semibold">
              Daily Reflection & Streak Check-In
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reflection modal"
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">
              How demanding was today? (1 = very easy, 5 = exhausting)
            </label>
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setRating(num)}
                  className={`py-2.5 rounded-xl border text-sm font-semibold transition-all ${
                    rating === num
                      ? "bg-indigo-600 border-indigo-600 text-white shadow-sm"
                      : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-indigo-400"
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              Selected: <span className="font-medium text-indigo-500">{RATING_LABELS[rating]}</span>
              {rating <= 2 && " — Tomorrow will include +1 bonus DSA problem."}
              {rating === 5 && " — Two 5/5 days in a row will automatically lighten tomorrow."}
            </p>
          </div>

          <div>
            <label
              htmlFor="reflection-note"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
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
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition-colors"
            >
              {submitting ? "Saving..." : "Complete Day & Update Streak"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
