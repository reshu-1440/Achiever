"use client";

import React, { useState } from "react";
import { Check, Copy, Eye, EyeOff } from "lucide-react";
import { buildStudyPrompt } from "@/lib/studyPrompt";

interface CopyStudyPromptButtonProps {
  title: string;
  description?: string | null;
  area?: string;
}

export function CopyStudyPromptButton({
  title,
  description,
  area,
}: CopyStudyPromptButtonProps) {
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const promptText = buildStudyPrompt({ title, description, area });

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for non-HTTPS LAN access where navigator.clipboard may be unavailable
      setShowPreview(true);
    }
  }

  return (
    <div className="mt-2.5 space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className={`inline-flex items-center gap-1.5 rounded-[6px] border px-2.5 py-1 text-[12px] font-medium transition-colors duration-120 ease-out ${
            copied
              ? "border-accent bg-accent-soft text-accent"
              : "border-border bg-surface-2 text-text-2 hover:text-text hover:border-border-strong"
          }`}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" strokeWidth={2} />
              Prompt copied — paste into any LLM
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
              Copy study prompt
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => setShowPreview((p) => !p)}
          className="inline-flex items-center gap-1 text-[12px] text-text-3 hover:text-text-2 transition-colors"
        >
          {showPreview ? (
            <>
              <EyeOff className="h-3 w-3" /> Hide prompt
            </>
          ) : (
            <>
              <Eye className="h-3 w-3" /> Preview
            </>
          )}
        </button>
      </div>

      {showPreview && (
        <pre className="rounded-[6px] border border-border bg-surface-2 p-3 text-[12px] leading-relaxed text-text-2 whitespace-pre-wrap font-sans select-all">
          {promptText}
        </pre>
      )}
    </div>
  );
}
