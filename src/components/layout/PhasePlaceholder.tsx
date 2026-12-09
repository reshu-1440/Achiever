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
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0e1526] p-8 text-center space-y-4">
      <div className="mx-auto h-12 w-12 rounded-2xl bg-indigo-500/15 text-indigo-500 flex items-center justify-center">
        <Layers className="h-6 w-6" />
      </div>
      <div className="space-y-1">
        <span className="inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-300">
          Scheduled for Phase {phase}
        </span>
        <h1 className="text-xl font-bold pt-1">{title}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          {description}
        </p>
      </div>
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Today
        </Link>
      </div>
    </div>
  );
}
