export interface PlanTaskSummary {
  block: string;
  timeBudgetMin: number;
  isCompleted: boolean;
  date: string;
}

export interface AreaHoursItem {
  block: string;
  label: string;
  hours: number;
  minutes: number;
}

const AREA_LABELS: Record<string, string> = {
  DSA: "DSA (C++)",
  AI_ML: "AI / ML",
  PROJECTS_CAREER: "Projects & Career",
  ENGLISH: "English",
  REVISION: "Revision",
};

const BLOCK_KEYS = ["DSA", "AI_ML", "PROJECTS_CAREER", "ENGLISH", "REVISION"] as const;

export function computeWeeklyCompletionPct(
  tasks: PlanTaskSummary[],
  weekStartDate: string,
  weekEndDate: string
): { completed: number; total: number; pct: number } {
  const inWeek = tasks.filter(
    (t) => t.date >= weekStartDate && t.date <= weekEndDate
  );
  const completed = inWeek.filter((t) => t.isCompleted).length;
  const total = inWeek.length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { completed, total, pct };
}

export function computeHoursByArea(tasks: PlanTaskSummary[]): AreaHoursItem[] {
  const minsByBlock = new Map<string, number>();
  for (const key of BLOCK_KEYS) minsByBlock.set(key, 0);

  for (const t of tasks) {
    if (!t.isCompleted) continue;
    minsByBlock.set(t.block, (minsByBlock.get(t.block) ?? 0) + t.timeBudgetMin);
  }

  return BLOCK_KEYS.map((block) => {
    const minutes = minsByBlock.get(block) ?? 0;
    return {
      block,
      label: AREA_LABELS[block] ?? block,
      minutes,
      hours: Number((minutes / 60).toFixed(1)),
    };
  });
}

export const SIX_MONTH_MILESTONES = [
  {
    month: 1,
    period: "Dec – Jan",
    focus: "Arrays, Strings, Hashing, Two Pointers, Sliding Window · Python, NumPy, Pandas, Linear/Logistic Regression · GitHub & Resume Draft",
  },
  {
    month: 2,
    period: "Jan – Feb",
    focus: "Linked List, Stack/Queue, Binary Search, Recursion · scikit-learn, Trees, CV, Kaggle Project 1, SQL",
  },
  {
    month: 3,
    period: "Feb – Mar",
    focus: "Trees, Heaps, BFS/DFS · PyTorch, Neural Nets, CNN · Full-Stack Project 2 · START APPLYING",
  },
  {
    month: 4,
    period: "Mar – Apr",
    focus: "Graphs, Greedy, Intro DP · NLP, Hugging Face, Transformers · Mock Interviews & Resume Polish",
  },
  {
    month: 5,
    period: "Apr – May",
    focus: "DP & Mixed Mediums · LLM/RAG Project 3, FastAPI, Docker · OS/DBMS/OOP/CN · Heavy Applications",
  },
  {
    month: 6,
    period: "May – Jun",
    focus: "Company-wise DSA · ML Interview Theory Revision · Interviews, Follow-ups & Offers",
  },
] as const;
