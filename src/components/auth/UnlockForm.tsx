"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";

export function UnlockForm() {
  const router = useRouter();
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error ?? "Incorrect passcode");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-sm rounded-[8px] border border-border bg-surface p-6 space-y-5 shadow-sm">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-accent">
          <Lock className="h-3.5 w-3.5" />
          Achiever · Personal Workspace
        </div>
        <h1 className="font-serif text-2xl font-medium text-text">Enter Passcode</h1>
        <p className="text-xs text-text-2">
          Protected by your <code className="font-mono">APP_PASSCODE</code> environment variable.
        </p>
      </div>

      {error && (
        <div className="rounded-[6px] border border-hard/40 bg-hard/10 px-3 py-2 text-xs text-hard">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="password"
          required
          autoFocus
          value={passcode}
          onChange={(e) => setPasscode(e.target.value)}
          placeholder="Enter your passcode..."
          className="w-full rounded-[6px] border border-border bg-surface-2 px-3 py-2.5 text-sm font-mono text-text"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-[6px] bg-accent text-white dark:text-[#141413] py-2.5 text-sm font-medium hover:opacity-90 disabled:opacity-60"
        >
          {loading ? "Unlocking..." : "Unlock Workspace"}
        </button>
      </form>
    </div>
  );
}
