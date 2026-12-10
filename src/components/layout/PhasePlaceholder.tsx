import Link from "next/link";
import { ArrowLeft, Layers } from "lucide-react";

export function PhasePlaceholder({
  title,
  phase,
  description,
}: {
  title: string;
  phase: number;
  description: string;
}) {
  return (
    <div className="rounded-[8px] border border-border bg-surface p-6 sm:p-8 space-y-5">
      <div className="flex items-center gap-2.5">
        <Layers className="h-4 w-4 text-text-3" strokeWidth={1.5} />
        <span className="font-mono text-[12px] uppercase tracking-[0.06em] text-accent font-medium">
          Scheduled for Phase {phase}
        </span>
      </div>

      <div className="space-y-2">
        <h1 className="font-serif text-[28px] sm:text-[32px] leading-[1.15] tracking-[-0.01em] font-medium text-text">
          {title}
        </h1>
        <p className="text-[15px] leading-relaxed text-text-2 max-w-xl">
          {description}
        </p>
      </div>

      <div className="pt-1">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-[6px] bg-accent text-white dark:text-[#141413] text-[14px] font-medium hover:opacity-90 transition-colors duration-120 ease-out"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          Back to Today
        </Link>
      </div>
    </div>
  );
}
