import { computePlanDayNumber, getDayOfWeek } from "@/lib/date";

export type TaskBlock = "DSA" | "AI_ML" | "PROJECTS_CAREER" | "ENGLISH" | "REVISION";
export type DayType = "WEEKDAY" | "SATURDAY" | "SUNDAY" | "LIGHT";

export interface ExamRange {
  id: string;
  label: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
}

export interface DsaSeedItem {
  leetcodeNum: number | null;
  title: string;
  link: string | null;
  topic: string;
  difficulty: string;
}

export interface RevisitProblemInput {
  id: number;
  leetcodeNum: number | null;
  title: string;
  link: string | null;
  topic: string;
  difficulty: string;
  status: string;
  patternNote: string | null;
  revisitStage: number;
}

export interface CarryOverTaskInput {
  block: TaskBlock;
  title: string;
  description: string | null;
  link: string | null;
  timeBudgetMin: number;
  carriedFromDate: string;
  metadataJson: string | null;
}

export interface RoadmapDayData {
  dayNumber: number;
  weekNumber: number;
  monthNumber: number;
  dsaTasks: DsaSeedItem[];
  aimlTasks: Array<{ kind: "LEARN" | "CODE"; title: string; description: string; link?: string }>;
  careerTask: { title: string; description: string; link?: string };
  englishTopic: string;
}

export interface RoadmapWeekTemplateData {
  weekNumber: number;
  monthNumber: number;
  dsaTopic: string;
  dsaProblems: DsaSeedItem[];
  aimlFocus: string;
  careerFocus: string;
  englishFocus: string;
}

export interface GeneratedTaskDraft {
  block: TaskBlock;
  title: string;
  description: string | null;
  link: string | null;
  timeBudgetMin: number;
  sortOrder: number;
  isMandatory: boolean;
  isCarriedOver: boolean;
  carriedFromDate: string | null;
  metadataJson: string | null;
}

export interface GeneratedPlanBlueprint {
  date: string;
  dayNumber: number;
  weekNumber: number;
  monthNumber: number;
  dayType: DayType;
  isExamMode: boolean;
  activeExamLabel: string | null;
  loadAdjustment: -1 | 0 | 1;
  tasks: GeneratedTaskDraft[];
}

export const SUNDAY_CS_FUNDAMENTALS = [
  {
    title: "SQL Core: SELECT, JOINs, GROUP BY & Window Functions",
    description: "Master INNER/LEFT JOINs, aggregations, HAVING vs WHERE, and ROW_NUMBER/RANK.",
  },
  {
    title: "OOP in C++: Classes, Polymorphism, Virtuals & Memory",
    description: "Understand encapsulation, inheritance, runtime polymorphism (vtable), and RAII.",
  },
  {
    title: "DBMS: Normalization, Indexing (B+ Trees) & ACID Transactions",
    description: "Learn 1NF–3NF, primary/composite indexes, isolation levels, and deadlocks.",
  },
  {
    title: "Operating Systems: Processes, Threads, Scheduling & Deadlocks",
    description: "Compare process vs thread, mutex vs semaphore, paging, and deadlock conditions.",
  },
  {
    title: "Computer Networks: HTTP/HTTPS, TCP vs UDP, DNS & REST",
    description: "Trace what happens when you open a URL, TLS handshake, status codes, and caching.",
  },
] as const;

export const WEEKEND_PROJECT_SPRINTS = [
  {
    title: "CSV Data Explorer & Auto-EDA Mini App",
    satDesc: "Weekend Project (Part 1): Build a Python script/Streamlit app that ingests any CSV, cleans missing values, and generates summary stats + plots.",
    sunDesc: "Weekend Project (Part 2): Polish UI, add sample dataset, push clean GitHub README with screenshots, and draft 2 resume bullets.",
  },
  {
    title: "Kaggle Tabular ML Classifier + API",
    satDesc: "Weekend Project (Part 1): Train a scikit-learn Pipeline (RandomForest + CV) on a Kaggle dataset and save the model with joblib.",
    sunDesc: "Weekend Project (Part 2): Wrap predictions in a clean CLI/FastAPI endpoint, document metrics in README, and add resume bullets.",
  },
  {
    title: "Full-Stack Task / Notes Tracker (React + Node)",
    satDesc: "Weekend Project (Part 1): Build Express REST endpoints + SQLite/JSON persistence and wire a clean React list/filter UI.",
    sunDesc: "Weekend Project (Part 2): Add validation, empty states, deploy or record a 60s demo GIF, and update your GitHub/Projects page.",
  },
  {
    title: "Mini RAG Q&A Assistant over Study Notes",
    satDesc: "Weekend Project (Part 1): Chunk markdown/PDF notes, compute embeddings, and retrieve top-k relevant passages for a user query.",
    sunDesc: "Weekend Project (Part 2): Connect retrieval to an LLM prompt with citations, write setup docs, and log project bullets.",
  },
] as const;

export function findActiveExamRange(date: string, examRanges: ExamRange[]): ExamRange | null {
  for (const range of examRanges) {
    if (range.startDate && range.endDate && date >= range.startDate && date <= range.endDate) {
      return range;
    }
  }
  return null;
}

/**
 * Pure, deterministic daily plan generator.
 * Supports weekdays, full-day free weekends, compact weekends, exam/light mode,
 * weak-topic prioritization, and gentle missed-day carry-over.
 */
export function buildPlanBlueprint(params: {
  date: string;
  startDate: string;
  lightMode: boolean;
  fullWeekendMode?: boolean;
  examRanges: ExamRange[];
  loadAdjustment: -1 | 0 | 1;
  roadmapDay: RoadmapDayData | null;
  weekTemplate: RoadmapWeekTemplateData | null;
  revisitProblems: RevisitProblemInput[];
  weakTopics?: string[];
  carryOverTasks?: CarryOverTaskInput[];
  bonusProblem?: DsaSeedItem | null;
}): GeneratedPlanBlueprint {
  const {
    date,
    startDate,
    lightMode,
    fullWeekendMode = true,
    examRanges,
    loadAdjustment,
    roadmapDay,
    weekTemplate,
    revisitProblems,
    weakTopics = [],
    carryOverTasks = [],
    bonusProblem = null,
  } = params;

  const dayNumber = computePlanDayNumber(startDate, date);
  const weekNumber = Math.min(26, Math.max(1, Math.ceil(dayNumber / 7)));
  const monthNumber = Math.min(6, Math.max(1, Math.ceil(weekNumber / 4.33)));

  const activeExam = findActiveExamRange(date, examRanges);
  const isExamMode = lightMode || activeExam !== null;
  const dayOfWeek = getDayOfWeek(date); // 0=Sun, 6=Sat

  let dayType: DayType = "WEEKDAY";
  if (isExamMode) {
    dayType = "LIGHT";
  } else if (dayOfWeek === 6) {
    dayType = "SATURDAY";
  } else if (dayOfWeek === 0) {
    dayType = "SUNDAY";
  }

  const tasks: GeneratedTaskDraft[] = [];
  let sortOrder = 1;

  const sourceDsa = resolveDsaTasks(dayNumber, dayOfWeek, roadmapDay, weekTemplate, weakTopics);
  const sourceAiml = resolveAimlTasks(dayType, dayOfWeek, roadmapDay, weekTemplate);
  const sourceCareer = resolveCareerTask(dayType, dayOfWeek, roadmapDay, weekTemplate);
  const englishTopic =
    roadmapDay?.englishTopic ??
    weekTemplate?.englishFocus ??
    "Speak for 2 minutes about one concept you studied today and why it matters.";

  const weekendProj = WEEKEND_PROJECT_SPRINTS[(weekNumber - 1) % WEEKEND_PROJECT_SPRINTS.length];
  const sundayCs = SUNDAY_CS_FUNDAMENTALS[(weekNumber - 1) % SUNDAY_CS_FUNDAMENTALS.length];

  // 1. DSA Block
  if (dayType === "LIGHT") {
    const firstProb = sourceDsa[0];
    if (firstProb) {
      tasks.push(makeDsaTask(firstProb, 45, sortOrder++, false, null));
    } else {
      tasks.push({
        block: "DSA",
        title: "Solve 1 quick array/string warm-up problem",
        description: "Keep momentum light during exam/college-heavy day.",
        link: "https://leetcode.com/problemset/",
        timeBudgetMin: 45,
        sortOrder: sortOrder++,
        isMandatory: true,
        isCarriedOver: false,
        carriedFromDate: null,
        metadataJson: JSON.stringify({ topic: "Warm-up", difficulty: "Easy" }),
      });
    }
  } else if (dayType === "SUNDAY") {
    if (fullWeekendMode) {
      const weakHint =
        weakTopics.length > 0
          ? `Focus on your weak areas (${weakTopics.slice(0, 3).join(", ")}).`
          : "Re-solve 2–3 problems from this week where you needed hints.";
      tasks.push({
        block: "DSA",
        title: "Weekly DSA Mistake Consolidation",
        description: `${weakHint} Tighten your 2-line C++ pattern notes without heavy new topic cramming.`,
        link: "/dsa",
        timeBudgetMin: 60,
        sortOrder: sortOrder++,
        isMandatory: true,
        isCarriedOver: false,
        carriedFromDate: null,
        metadataJson: JSON.stringify({ isNonProblem: true }),
      });
    } else {
      tasks.push({
        block: "DSA",
        title: "Light DSA Review (No heavy new problems)",
        description: "Re-read your C++ solutions and pattern notes from this week.",
        link: "/dsa",
        timeBudgetMin: 30,
        sortOrder: sortOrder++,
        isMandatory: false,
        isCarriedOver: false,
        carriedFromDate: null,
        metadataJson: JSON.stringify({ isNonProblem: true }),
      });
    }
  } else {
    // WEEKDAY or SATURDAY
    let dsaList = [...sourceDsa];

    if (dayType === "SATURDAY") {
      tasks.push({
        block: "DSA",
        title: fullWeekendMode
          ? "Saturday Contest (90m) + Mandatory 1-Problem Upsolve (30m)"
          : "Saturday Contest / Timed Mock Session",
        description: fullWeekendMode
          ? "Attempt LeetCode Weekly/Biweekly Contest (or 2-problem timed mock in C++), then upsolve 1 missed problem and note its pattern."
          : "Join LeetCode Weekly/Biweekly Contest or do a 45-min timed 2-problem mock in C++.",
        link: "https://leetcode.com/contest/",
        timeBudgetMin: fullWeekendMode ? 90 : 45,
        sortOrder: sortOrder++,
        isMandatory: true,
        isCarriedOver: false,
        carriedFromDate: null,
        metadataJson: JSON.stringify({ isContest: true }),
      });
    }

    if (loadAdjustment === -1 && dsaList.length > 1) {
      dsaList = dsaList.slice(0, Math.max(1, dsaList.length - 1));
    } else if (loadAdjustment === 1 && bonusProblem) {
      const alreadyIncluded = dsaList.some(
        (p) => p.leetcodeNum && p.leetcodeNum === bonusProblem.leetcodeNum
      );
      if (!alreadyIncluded) {
        dsaList.push(bonusProblem);
      }
    }

    const dsaPoolBudget =
      dayType === "SATURDAY" ? (fullWeekendMode ? 45 : 45) : 90;
    const perProblemMin =
      dsaList.length > 0 ? Math.max(20, Math.round(dsaPoolBudget / dsaList.length)) : 45;
    for (const prob of dsaList) {
      tasks.push(makeDsaTask(prob, perProblemMin, sortOrder++, false, null));
    }
  }

  // 2. AI/ML (or Sunday CS Core) Block
  if (dayType === "LIGHT") {
    const firstAiml = sourceAiml[0];
    tasks.push({
      block: "AI_ML",
      title: firstAiml ? firstAiml.title : "30-min AI/ML concept review",
      description: firstAiml
        ? firstAiml.description
        : "Short focused study session to keep your streak alive.",
      link: firstAiml?.link ?? null,
      timeBudgetMin: 30,
      sortOrder: sortOrder++,
      isMandatory: true,
      isCarriedOver: false,
      carriedFromDate: null,
      metadataJson: JSON.stringify({ kind: "LEARN" }),
    });
  } else if (dayType === "SUNDAY" && fullWeekendMode) {
    tasks.push({
      block: "AI_ML",
      title: `Learn: CS Core — ${sundayCs.title}`,
      description: sundayCs.description,
      link: null,
      timeBudgetMin: 60,
      sortOrder: sortOrder++,
      isMandatory: true,
      isCarriedOver: false,
      carriedFromDate: null,
      metadataJson: JSON.stringify({ kind: "LEARN" }),
    });
  } else if (dayType === "SATURDAY" && fullWeekendMode) {
    const learnItem = sourceAiml.find((i) => i.kind === "LEARN") ?? sourceAiml[0];
    const codeItem = sourceAiml.find((i) => i.kind === "CODE") ?? sourceAiml[1];
    if (learnItem) {
      tasks.push({
        block: "AI_ML",
        title: `Learn: ${learnItem.title}`,
        description: learnItem.description,
        link: learnItem.link ?? null,
        timeBudgetMin: 45,
        sortOrder: sortOrder++,
        isMandatory: true,
        isCarriedOver: false,
        carriedFromDate: null,
        metadataJson: JSON.stringify({ kind: "LEARN" }),
      });
    }
    tasks.push({
      block: "AI_ML",
      title: codeItem
        ? `Deep Lab: ${codeItem.title}`
        : `Deep Lab: ${weekTemplate?.aimlFocus ?? "Python & ML Practice"}`,
      description: codeItem
        ? `${codeItem.description} (Weekend deep-dive: test edge cases & document insights.)`
        : "90-minute hands-on Python/ML implementation & experiment.",
      link: codeItem?.link ?? null,
      timeBudgetMin: 75,
      sortOrder: sortOrder++,
      isMandatory: true,
      isCarriedOver: false,
      carriedFromDate: null,
      metadataJson: JSON.stringify({ kind: "CODE" }),
    });
  } else {
    const perTaskMin = sourceAiml.length > 1 ? 45 : dayType === "SUNDAY" ? 20 : 60;
    for (const item of sourceAiml) {
      tasks.push({
        block: "AI_ML",
        title: `${item.kind === "LEARN" ? "Learn" : "Code"}: ${item.title}`,
        description: item.description,
        link: item.link ?? null,
        timeBudgetMin: perTaskMin,
        sortOrder: sortOrder++,
        isMandatory: true,
        isCarriedOver: false,
        carriedFromDate: null,
        metadataJson: JSON.stringify({ kind: item.kind }),
      });
    }
  }

  // 3. Projects & Career Block (omitted in LIGHT/Exam mode per user preference)
  if (dayType !== "LIGHT") {
    if (dayType === "SATURDAY" && fullWeekendMode) {
      tasks.push({
        block: "PROJECTS_CAREER",
        title: `Weekend Project (Part 1): ${weekendProj.title}`,
        description: weekendProj.satDesc,
        link: "/projects",
        timeBudgetMin: 120,
        sortOrder: sortOrder++,
        isMandatory: true,
        isCarriedOver: false,
        carriedFromDate: null,
        metadataJson: JSON.stringify({ dayType, weekendPart: 1 }),
      });
    } else if (dayType === "SUNDAY" && fullWeekendMode) {
      tasks.push({
        block: "PROJECTS_CAREER",
        title: `Weekend Project (Part 2): ${weekendProj.title}`,
        description: weekendProj.sunDesc,
        link: "/projects",
        timeBudgetMin: 45,
        sortOrder: sortOrder++,
        isMandatory: true,
        isCarriedOver: false,
        carriedFromDate: null,
        metadataJson: JSON.stringify({ dayType, weekendPart: 2 }),
      });
      tasks.push({
        block: "PROJECTS_CAREER",
        title: "Internship Pipeline Sweep & Sunday Weekly Review",
        description:
          "Add 5 wishlist roles, check due follow-ups, and complete your Sunday Weekly Review.",
        link: "/dashboard#weekly-review",
        timeBudgetMin: 30,
        sortOrder: sortOrder++,
        isMandatory: true,
        isCarriedOver: false,
        carriedFromDate: null,
        metadataJson: JSON.stringify({ dayType, isWeeklyReview: true }),
      });
    } else {
      tasks.push({
        block: "PROJECTS_CAREER",
        title: sourceCareer.title,
        description: sourceCareer.description,
        link: sourceCareer.link ?? (dayType === "SUNDAY" ? "/dashboard#weekly-review" : null),
        timeBudgetMin: dayType === "SATURDAY" ? 60 : dayType === "SUNDAY" ? 20 : 45,
        sortOrder: sortOrder++,
        isMandatory: dayType !== "SUNDAY",
        isCarriedOver: false,
        carriedFromDate: null,
        metadataJson: JSON.stringify({ dayType }),
      });
    }
  }

  // 4. English & Communication Block (2-min countdown is ALWAYS mandatory daily)
  if (dayType === "LIGHT") {
    tasks.push({
      block: "ENGLISH",
      title: "2-min speaking countdown on today's topic",
      description: englishTopic,
      link: null,
      timeBudgetMin: 5,
      sortOrder: sortOrder++,
      isMandatory: true,
      isCarriedOver: false,
      carriedFromDate: null,
      metadataJson: JSON.stringify({
        englishType: "RECORDING",
        durationSec: 120,
        topic: englishTopic,
      }),
    });
    tasks.push({
      block: "ENGLISH",
      title: "Read aloud (10 min) + note 2 new words",
      description: "Read a tech article or documentation paragraph aloud clearly.",
      link: "/english#vocab",
      timeBudgetMin: 10,
      sortOrder: sortOrder++,
      isMandatory: true,
      isCarriedOver: false,
      carriedFromDate: null,
      metadataJson: JSON.stringify({ englishType: "READ_ALOUD" }),
    });
  } else {
    tasks.push({
      block: "ENGLISH",
      title: "Read aloud clearly for 10 minutes",
      description:
        "Read a technical blog, README, or documentation aloud focusing on pronunciation & pace.",
      link: null,
      timeBudgetMin: 10,
      sortOrder: sortOrder++,
      isMandatory: true,
      isCarriedOver: false,
      carriedFromDate: null,
      metadataJson: JSON.stringify({ englishType: "READ_ALOUD" }),
    });
    tasks.push({
      block: "ENGLISH",
      title:
        dayType === "SUNDAY" && fullWeekendMode
          ? "Mock Interview 2-minute speaking countdown"
          : "Mandatory 2-minute speaking countdown",
      description:
        dayType === "SUNDAY" && fullWeekendMode
          ? `Mock interview pitch: ${englishTopic}`
          : englishTopic,
      link: null,
      timeBudgetMin: 5,
      sortOrder: sortOrder++,
      isMandatory: true,
      isCarriedOver: false,
      carriedFromDate: null,
      metadataJson: JSON.stringify({
        englishType: "RECORDING",
        durationSec: 120,
        topic: englishTopic,
      }),
    });
    tasks.push({
      block: "ENGLISH",
      title: "Learn 5 new words & write your own sentences",
      description:
        "Pick 5 practical words from your reading and write 1 natural sentence for each.",
      link: "/english#vocab",
      timeBudgetMin: 10,
      sortOrder: sortOrder++,
      isMandatory: true,
      isCarriedOver: false,
      carriedFromDate: null,
      metadataJson: JSON.stringify({ englishType: "VOCAB" }),
    });
    tasks.push({
      block: "ENGLISH",
      title:
        dayType === "SUNDAY"
          ? "Note 3 mistakes & rate weekly speaking confidence (1–5)"
          : "Note 3 grammar or speaking mistakes",
      description: "Spot 3 mistakes from today's 2-min speech and write the corrected phrasing.",
      link: "/english#mistakes",
      timeBudgetMin: 5,
      sortOrder: sortOrder++,
      isMandatory: true,
      isCarriedOver: false,
      carriedFromDate: null,
      metadataJson: JSON.stringify({ englishType: "MISTAKES" }),
    });
  }

  // 5. Revision Block (Spaced-repetition due problems)
  const revisitLimit = dayType === "LIGHT" ? 1 : 3;
  const dueRevisits = revisitProblems.slice(0, revisitLimit);
  if (dueRevisits.length > 0) {
    const revTotal = dayType === "SUNDAY" && fullWeekendMode ? 30 : dayType === "SATURDAY" && fullWeekendMode ? 20 : 15;
    const revMin = Math.max(10, Math.round(revTotal / dueRevisits.length));
    for (const prob of dueRevisits) {
      tasks.push({
        block: "REVISION",
        title: prob.leetcodeNum
          ? `Revisit #${prob.leetcodeNum}: ${prob.title}`
          : `Revisit: ${prob.title}`,
        description: prob.patternNote
          ? `Previous note: ${prob.patternNote}`
          : "Re-solve without hints and update your 2-line pattern note.",
        link: prob.link,
        timeBudgetMin: revMin,
        sortOrder: sortOrder++,
        isMandatory: true,
        isCarriedOver: false,
        carriedFromDate: null,
        metadataJson: JSON.stringify({
          leetcodeNum: prob.leetcodeNum,
          topic: prob.topic,
          difficulty: prob.difficulty,
          dsaProblemId: prob.id,
          isRevision: true,
          revisitStage: prob.revisitStage,
        }),
      });
    }
  } else {
    tasks.push({
      block: "REVISION",
      title:
        dayType === "SUNDAY" && fullWeekendMode
          ? "Quick Pattern Recap & Rest Your Evening"
          : "Quick Pattern Recap (No overdue revisits)",
      description:
        dayType === "SUNDAY" && fullWeekendMode
          ? "Skim 1 solved problem's 2-line pattern note, then take Sunday evening off to recharge."
          : "Skim 1 solved problem's 2-line pattern note to keep recall sharp.",
      link: "/dsa",
      timeBudgetMin: dayType === "SUNDAY" && fullWeekendMode ? 30 : 15,
      sortOrder: sortOrder++,
      isMandatory: false,
      isCarriedOver: false,
      carriedFromDate: null,
      metadataJson: JSON.stringify({ isNonProblem: true }),
    });
  }

  // 6. Gentle Catch-Up Carry-over (capped at max 2 items so missed days never pile up)
  for (const carried of carryOverTasks.slice(0, 2)) {
    tasks.push({
      block: carried.block,
      title: `Catch-up: ${carried.title}`,
      description: carried.description,
      link: carried.link,
      timeBudgetMin: carried.timeBudgetMin,
      sortOrder: sortOrder++,
      isMandatory: false,
      isCarriedOver: true,
      carriedFromDate: carried.carriedFromDate,
      metadataJson: carried.metadataJson,
    });
  }

  return {
    date,
    dayNumber,
    weekNumber,
    monthNumber,
    dayType,
    isExamMode,
    activeExamLabel: activeExam
      ? activeExam.label
      : lightMode
        ? "Manual Exam / Light Mode"
        : null,
    loadAdjustment,
    tasks,
  };
}

function makeDsaTask(
  prob: DsaSeedItem,
  timeBudgetMin: number,
  sortOrder: number,
  isCarriedOver: boolean,
  carriedFromDate: string | null
): GeneratedTaskDraft {
  const title = prob.leetcodeNum ? `#${prob.leetcodeNum} ${prob.title}` : prob.title;
  return {
    block: "DSA",
    title,
    description: `${prob.topic} · ${prob.difficulty} · Solve in C++, then write a 2-line pattern note.`,
    link: prob.link,
    timeBudgetMin,
    sortOrder,
    isMandatory: true,
    isCarriedOver,
    carriedFromDate,
    metadataJson: JSON.stringify({
      leetcodeNum: prob.leetcodeNum,
      rawTitle: prob.title,
      topic: prob.topic,
      difficulty: prob.difficulty,
    }),
  };
}

function resolveDsaTasks(
  dayNumber: number,
  dayOfWeek: number,
  roadmapDay: RoadmapDayData | null,
  weekTemplate: RoadmapWeekTemplateData | null,
  weakTopics: string[]
): DsaSeedItem[] {
  if (roadmapDay && roadmapDay.dsaTasks.length > 0) {
    return roadmapDay.dsaTasks;
  }
  if (!weekTemplate || weekTemplate.dsaProblems.length === 0) {
    return [];
  }
  if (dayOfWeek === 0) return [];
  const pool = [...weekTemplate.dsaProblems];
  // Prioritize problems matching the user's weak topics first
  if (weakTopics.length > 0) {
    const weakSet = new Set(weakTopics);
    pool.sort((a, b) => Number(weakSet.has(b.topic)) - Number(weakSet.has(a.topic)));
  }
  const offset = ((dayNumber - 1) * 2) % pool.length;
  const first = pool[offset];
  const second = pool[(offset + 1) % pool.length];
  return first === second ? [first] : [first, second];
}

const WEEKDAY_AIML_PROGRESSION = [
  {
    learnPrefix: "Core Theory & Intuition",
    learnDesc: "Understand the core concept, why it works, and key assumptions",
    codePrefix: "Minimal Starter Implementation",
    codeDesc: "Write a clean baseline script from scratch to verify shapes and outputs",
  },
  {
    learnPrefix: "Parameters, Tuning & Math",
    learnDesc: "Explore hyperparameters, loss behavior, and practical tradeoffs",
    codePrefix: "Train & Evaluate on Sample Data",
    codeDesc: "Run experiments on real/sample data and log key evaluation metrics",
  },
  {
    learnPrefix: "Failure Modes & Edge Cases",
    learnDesc: "Spot overfitting, data leakage, scaling pitfalls, or runtime bottlenecks",
    codePrefix: "Refactor & Error Analysis",
    codeDesc: "Inspect worst predictions/errors and modularize helper functions",
  },
  {
    learnPrefix: "Interview Questions & Tradeoffs",
    learnDesc: "Prepare crisp answers comparing alternatives and complexity tradeoffs",
    codePrefix: "Compare Baselines & Ablations",
    codeDesc: "Benchmark 2 approaches side-by-side and record results",
  },
  {
    learnPrefix: "Weekly Synthesis & Takeaways",
    learnDesc: "Consolidate formulas, takeaways, and connections to your projects",
    codePrefix: "Clean Notebook & Push to GitHub",
    codeDesc: "Add markdown commentary, clean requirements, and commit to GitHub",
  },
] as const;

const WEEKDAY_CAREER_PROGRESSION = [
  {
    titlePrefix: "Plan Milestone & Scope",
    descPrefix: "Break this week's target into concrete deliverables and check",
  },
  {
    titlePrefix: "Build Core Feature / API",
    descPrefix: "Implement the core backend/model logic for",
  },
  {
    titlePrefix: "Integrate UI & Validation",
    descPrefix: "Connect frontend/user flow and handle edge cases for",
  },
  {
    titlePrefix: "Polish, Test & Outreach",
    descPrefix: "Test end-to-end, refine resume bullets, or send outreach for",
  },
  {
    titlePrefix: "Document README & Weekly Push",
    descPrefix: "Commit clean progress, update checklist/applications, and wrap up",
  },
] as const;

function resolveAimlTasks(
  dayType: DayType,
  dayOfWeek: number,
  roadmapDay: RoadmapDayData | null,
  weekTemplate: RoadmapWeekTemplateData | null
): Array<{ kind: "LEARN" | "CODE"; title: string; description: string; link?: string }> {
  if (roadmapDay && roadmapDay.aimlTasks.length > 0) {
    return dayType === "SUNDAY" ? [roadmapDay.aimlTasks[0]] : roadmapDay.aimlTasks;
  }
  const focus = weekTemplate?.aimlFocus ?? "Python & ML Core Practice";
  if (dayType === "SUNDAY") {
    return [
      {
        kind: "LEARN",
        title: `Weekly Recap: ${focus}`,
        description: "Light review of this week's ML concepts and notes.",
      },
    ];
  }
  const idx = dayOfWeek >= 1 && dayOfWeek <= 5 ? dayOfWeek - 1 : 0;
  const step = WEEKDAY_AIML_PROGRESSION[idx];
  return [
    {
      kind: "LEARN",
      title: `${step.learnPrefix} — ${focus}`,
      description: `${step.learnDesc} (${focus}).`,
    },
    {
      kind: "CODE",
      title: `${step.codePrefix} — ${focus}`,
      description: `${step.codeDesc} (${focus}).`,
    },
  ];
}

function resolveCareerTask(
  dayType: DayType,
  dayOfWeek: number,
  roadmapDay: RoadmapDayData | null,
  weekTemplate: RoadmapWeekTemplateData | null
): { title: string; description: string; link?: string } {
  if (roadmapDay) {
    return roadmapDay.careerTask;
  }
  const focus = weekTemplate?.careerFocus ?? "Build projects & track internship applications";
  if (dayType === "SATURDAY") {
    return {
      title: `Project Sprint: ${focus}`,
      description: "Focused build session; push a clean commit to GitHub.",
      link: "/projects",
    };
  }
  if (dayType === "SUNDAY") {
    return {
      title: "Sunday Weekly Review",
      description: "Reflect on what went well, what was hard, and what to change next week.",
      link: "/dashboard#weekly-review",
    };
  }
  const idx = dayOfWeek >= 1 && dayOfWeek <= 5 ? dayOfWeek - 1 : 0;
  const step = WEEKDAY_CAREER_PROGRESSION[idx];
  return {
    title: `${step.titlePrefix}: ${focus}`,
    description: `${step.descPrefix}: ${focus}.`,
  };
}
