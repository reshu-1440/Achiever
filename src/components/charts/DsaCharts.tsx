"use client";

import React from "react";
import { DifficultyCount, TopicCount, WeeklyCount } from "@/lib/stats/dsaStats";

interface DsaChartsProps {
  byTopic: TopicCount[];
  byDifficulty: DifficultyCount[];
  perWeek: WeeklyCount[];
}

export function DsaCharts({ byTopic, byDifficulty, perWeek }: DsaChartsProps) {
  const maxTopic = Math.max(1, ...byTopic.map((t) => t.total));
  const totalSolvedDiff = Math.max(
    1,
    byDifficulty.reduce((sum, d) => sum + d.count, 0)
  );
  const maxWeek = Math.max(1, ...perWeek.map((w) => w.count));

  const diffColors: Record<string, string> = {
    Easy: "bg-easy",
    Medium: "bg-medium",
    Hard: "bg-hard",
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Problems by Topic */}
      <div className="rounded-[8px] border border-border bg-surface p-4 space-y-3">
        <h3 className="text-sm font-semibold text-text">Problems by Topic</h3>
        <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
          {byTopic.map((item) => (
            <div key={item.topic} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-text truncate">{item.topic}</span>
                <span className="font-mono text-text-3">
                  {item.solved}/{item.total}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-surface-2 overflow-hidden">
                <div
                  className="h-full rounded-full bg-accent"
                  style={{ width: `${Math.round((item.total / maxTopic) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Problems by Difficulty */}
      <div className="rounded-[8px] border border-border bg-surface p-4 space-y-4">
        <h3 className="text-sm font-semibold text-text">Solved by Difficulty</h3>
        <div className="h-3 w-full rounded-full bg-surface-2 overflow-hidden flex">
          {byDifficulty.map((d) => {
            const pct = (d.count / totalSolvedDiff) * 100;
            if (pct <= 0) return null;
            return (
              <div
                key={d.difficulty}
                className={diffColors[d.difficulty]}
                style={{ width: `${pct}%` }}
                title={`${d.difficulty}: ${d.count}`}
              />
            );
          })}
        </div>
        <div className="space-y-2.5">
          {byDifficulty.map((d) => (
            <div key={d.difficulty} className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 font-medium text-text">
                <span className={`h-2.5 w-2.5 rounded-full ${diffColors[d.difficulty]}`} />
                {d.difficulty}
              </span>
              <span className="font-mono font-semibold text-text-2">
                {d.count} ({Math.round((d.count / totalSolvedDiff) * 100)}%)
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Problems per Week */}
      <div className="rounded-[8px] border border-border bg-surface p-4 space-y-3">
        <h3 className="text-sm font-semibold text-text">Problems per Week</h3>
        {perWeek.length === 0 ? (
          <p className="text-xs text-text-3 py-8 text-center">No solved problems logged yet.</p>
        ) : (
          <div className="flex items-end gap-2 h-40 pt-4">
            {perWeek.slice(-8).map((w) => {
              const heightPct = Math.max(8, Math.round((w.count / maxWeek) * 100));
              return (
                <div key={w.weekLabel} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="font-mono text-[11px] font-semibold text-text-2">
                    {w.count}
                  </span>
                  <div
                    className="w-full max-w-[32px] rounded-t-[4px] bg-accent transition-all"
                    style={{ height: `${heightPct}%` }}
                    title={`${w.weekLabel}: ${w.count} problems`}
                  />
                  <span className="font-mono text-[10px] text-text-3 truncate max-w-full">
                    {w.weekLabel}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
