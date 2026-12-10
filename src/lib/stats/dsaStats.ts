import { diffDays } from "@/lib/date";

export interface DsaProblemLike {
  topic: string;
  difficulty: string;
  status: string;
  solvedDate: string | null;
  revisitOn: string | null;
}

export interface TopicCount {
  topic: string;
  total: number;
  solved: number;
}

export interface DifficultyCount {
  difficulty: "Easy" | "Medium" | "Hard";
  count: number;
}

export interface WeeklyCount {
  weekLabel: string;
  count: number;
}

/**
 * Pure aggregation helpers for the DSA Tracker charts (Section 3.5).
 */
export function computeDsaChartsData(
  problems: DsaProblemLike[],
  planStartDate: string
): {
  byTopic: TopicCount[];
  byDifficulty: DifficultyCount[];
  perWeek: WeeklyCount[];
} {
  const topicMap = new Map<string, { total: number; solved: number }>();
  const diffCounts: Record<"Easy" | "Medium" | "Hard", number> = {
    Easy: 0,
    Medium: 0,
    Hard: 0,
  };
  const weekMap = new Map<number, number>();

  for (const p of problems) {
    const t = topicMap.get(p.topic) ?? { total: 0, solved: 0 };
    t.total += 1;
    if (p.status !== "TODO") {
      t.solved += 1;
    }
    topicMap.set(p.topic, t);

    if (p.status !== "TODO") {
      if (p.difficulty === "Easy" || p.difficulty === "Medium" || p.difficulty === "Hard") {
        diffCounts[p.difficulty] += 1;
      }

      if (p.solvedDate) {
        const delta = diffDays(planStartDate, p.solvedDate);
        const weekNum = delta < 0 ? 0 : Math.floor(delta / 7) + 1;
        weekMap.set(weekNum, (weekMap.get(weekNum) ?? 0) + 1);
      }
    }
  }

  const byTopic: TopicCount[] = Array.from(topicMap.entries())
    .map(([topic, val]) => ({ topic, total: val.total, solved: val.solved }))
    .sort((a, b) => b.total - a.total);

  const byDifficulty: DifficultyCount[] = [
    { difficulty: "Easy", count: diffCounts.Easy },
    { difficulty: "Medium", count: diffCounts.Medium },
    { difficulty: "Hard", count: diffCounts.Hard },
  ];

  const perWeek: WeeklyCount[] = Array.from(weekMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([weekNum, count]) => ({
      weekLabel: weekNum === 0 ? "Preloaded" : `W${weekNum}`,
      count,
    }));

  return { byTopic, byDifficulty, perWeek };
}
