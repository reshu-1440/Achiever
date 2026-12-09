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
 * Separates roadmap scheduling logic from database I/O so it is easy to test.
 */
export function buildPlanBlueprint(params: {
  date: string;
  startDate: string;
  lightMode: boolean;
  examRanges: ExamRange[];
  loadAdjustment: -1 | 0 | 1;
  roadmapDay: RoadmapDayData | null;
  weekTemplate: RoadmapWeekTemplateData | null;
  revisitProblems: RevisitProblemInput[];
  carryOverTasks?: CarryOverTaskInput[];
  bonusProblem?: DsaSeedItem | null;
}): GeneratedPlanBlueprint {
  const {
    date,
    startDate,
    lightMode,
    examRanges,
    loadAdjustment,
    roadmapDay,
    weekTemplate,
    revisitProblems,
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

  // Resolve source tasks from either Day 1-28 explicit seed or Weeks 5-26 template
  const sourceDsa = resolveDsaTasks(dayNumber, dayOfWeek, roadmapDay, weekTemplate);
  const sourceAiml = resolveAimlTasks(dayType, roadmapDay, weekTemplate);
  const sourceCareer = resolveCareerTask(dayType, roadmapDay, weekTemplate);
  const englishTopic =
    roadmapDay?.englishTopic ??
    weekTemplate?.englishFocus ??
    "Speak for 2 minutes about one concept you studied today and why it matters.";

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
    tasks.push({
      block: "DSA",
      title: "Light DSA Review (No heavy new problems)",
      description: "Re-read your C++ solutions and pattern notes from this week.",
      link: null,
      timeBudgetMin: 30,
      sortOrder: sortOrder++,
      isMandatory: false,
      isCarriedOver: false,
      carriedFromDate: null,
      metadataJson: JSON.stringify({ isNonProblem: true }),
    });
  } else {
    // WEEKDAY or SATURDAY
    let dsaList = [...sourceDsa];

    if (dayType === "SATURDAY") {
      tasks.push({
        block: "DSA",
        title: "Saturday Contest / Timed Mock Session",
        description: "Join LeetCode Weekly/Biweekly Contest or do a 45-min timed 2-problem mock in C++.",
        link: "https://leetcode.com/contest/",
        timeBudgetMin: 45,
        sortOrder: sortOrder++,
        isMandatory: true,
        isCarriedOver: false,
        carriedFromDate: null,
        metadataJson: JSON.stringify({ isContest: true }),
      });
    }

    // Apply adaptive load adjustment from recent difficulty ratings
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

    const perProblemMin = dsaList.length > 0 ? Math.round((dayType === "SATURDAY" ? 45 : 90) / dsaList.length) : 45;
    for (const prob of dsaList) {
      tasks.push(makeDsaTask(prob, perProblemMin, sortOrder++, false, null));
    }
  }

  // 2. AI/ML Block
  if (dayType === "LIGHT") {
    const firstAiml = sourceAiml[0];
    tasks.push({
      block: "AI_ML",
      title: firstAiml ? firstAiml.title : "30-min AI/ML concept review",
      description: firstAiml ? firstAiml.description : "Short focused study session to keep your streak alive.",
      link: firstAiml?.link ?? null,
      timeBudgetMin: 30,
      sortOrder: sortOrder++,
      isMandatory: true,
      isCarriedOver: false,
      carriedFromDate: null,
      metadataJson: JSON.stringify({ kind: "LEARN" }),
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
    tasks.push({
      block: "PROJECTS_CAREER",
      title: sourceCareer.title,
      description: sourceCareer.description,
      link: sourceCareer.link ?? null,
      timeBudgetMin: dayType === "SATURDAY" ? 60 : dayType === "SUNDAY" ? 20 : 45,
      sortOrder: sortOrder++,
      isMandatory: dayType !== "SUNDAY",
      isCarriedOver: false,
      carriedFromDate: null,
      metadataJson: JSON.stringify({ dayType }),
    });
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
      metadataJson: JSON.stringify({ englishType: "RECORDING", durationSec: 120, topic: englishTopic }),
    });
    tasks.push({
      block: "ENGLISH",
      title: "Read aloud (10 min) + note 2 new words",
      description: "Read a tech article or documentation paragraph aloud clearly.",
      link: null,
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
      description: "Read a technical blog, README, or documentation aloud focusing on pronunciation & pace.",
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
      title: "Mandatory 2-minute speaking countdown",
      description: englishTopic,
      link: null,
      timeBudgetMin: 5,
      sortOrder: sortOrder++,
      isMandatory: true,
      isCarriedOver: false,
      carriedFromDate: null,
      metadataJson: JSON.stringify({ englishType: "RECORDING", durationSec: 120, topic: englishTopic }),
    });
    tasks.push({
      block: "ENGLISH",
      title: "Learn 5 new words & write your own sentences",
      description: "Pick 5 practical words from your reading and write 1 natural sentence for each.",
      link: null,
      timeBudgetMin: 10,
      sortOrder: sortOrder++,
      isMandatory: true,
      isCarriedOver: false,
      carriedFromDate: null,
      metadataJson: JSON.stringify({ englishType: "VOCAB" }),
    });
    tasks.push({
      block: "ENGLISH",
      title: "Note 3 grammar or speaking mistakes",
      description: "Spot 3 mistakes from today's 2-min speech and write the corrected phrasing.",
      link: null,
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
    const revMin = Math.max(10, Math.round(15 / dueRevisits.length));
    for (const prob of dueRevisits) {
      tasks.push({
        block: "REVISION",
        title: prob.leetcodeNum ? `Revisit #${prob.leetcodeNum}: ${prob.title}` : `Revisit: ${prob.title}`,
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
      title: "Quick Pattern Recap (No overdue revisits)",
      description: "Skim 1 solved problem's 2-line pattern note to keep recall sharp.",
      link: null,
      timeBudgetMin: 15,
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
    activeExamLabel: activeExam ? activeExam.label : lightMode ? "Manual Exam / Light Mode" : null,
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
  weekTemplate: RoadmapWeekTemplateData | null
): DsaSeedItem[] {
  if (roadmapDay && roadmapDay.dsaTasks.length > 0) {
    return roadmapDay.dsaTasks;
  }
  if (!weekTemplate || weekTemplate.dsaProblems.length === 0) {
    return [];
  }
  if (dayOfWeek === 0) return [];
  const pool = weekTemplate.dsaProblems;
  // Deterministic rotation through the week's problem pool
  const offset = ((dayNumber - 1) * 2) % pool.length;
  const first = pool[offset];
  const second = pool[(offset + 1) % pool.length];
  return first === second ? [first] : [first, second];
}

function resolveAimlTasks(
  dayType: DayType,
  roadmapDay: RoadmapDayData | null,
  weekTemplate: RoadmapWeekTemplateData | null
): Array<{ kind: "LEARN" | "CODE"; title: string; description: string; link?: string }> {
  if (roadmapDay && roadmapDay.aimlTasks.length > 0) {
    return dayType === "SUNDAY" ? [roadmapDay.aimlTasks[0]] : roadmapDay.aimlTasks;
  }
  const focus = weekTemplate?.aimlFocus ?? "Python & ML Core Practice";
  if (dayType === "SUNDAY") {
    return [{ kind: "LEARN", title: `Weekly Recap: ${focus}`, description: "Light review of this week's ML concepts and notes." }];
  }
  return [
    { kind: "LEARN", title: focus, description: `Study theory and intuition around: ${focus}.` },
    { kind: "CODE", title: `Hands-on Lab: ${focus}`, description: `Write and run Python code applying: ${focus}.` },
  ];
}

function resolveCareerTask(
  dayType: DayType,
  roadmapDay: RoadmapDayData | null,
  weekTemplate: RoadmapWeekTemplateData | null
): { title: string; description: string; link?: string } {
  if (roadmapDay) {
    return roadmapDay.careerTask;
  }
  const focus = weekTemplate?.careerFocus ?? "Build projects & track internship applications";
  if (dayType === "SATURDAY") {
    return { title: `Project Sprint: ${focus}`, description: "60-minute focused build session; push a clean commit to GitHub." };
  }
  if (dayType === "SUNDAY") {
    return { title: "Sunday Weekly Review", description: "Reflect on what went well, what was hard, and what to change next week." };
  }
  return { title: focus, description: `Spend 45 focused minutes advancing: ${focus}.` };
}
