import { describe, expect, it } from "vitest";
import {
  buildPlanBlueprint,
  RoadmapDayData,
  RoadmapWeekTemplateData,
} from "@/lib/planner/generator";

const sampleRoadmapDay: RoadmapDayData = {
  dayNumber: 1,
  weekNumber: 1,
  monthNumber: 1,
  dsaTasks: [
    { leetcodeNum: 1, title: "Two Sum", link: "https://leetcode.com/problems/two-sum/", topic: "Hashing", difficulty: "Easy" },
    { leetcodeNum: 217, title: "Contains Duplicate", link: "https://leetcode.com/problems/contains-duplicate/", topic: "Hashing", difficulty: "Easy" },
    { leetcodeNum: 242, title: "Valid Anagram", link: "https://leetcode.com/problems/valid-anagram/", topic: "Strings", difficulty: "Easy" },
  ],
  aimlTasks: [
    { kind: "LEARN", title: "Python & NumPy", description: "Array basics" },
    { kind: "CODE", title: "NumPy Drills", description: "Vectorized ops" },
  ],
  careerTask: { title: "Audit GitHub Profile", description: "Update README" },
  englishTopic: "Introduce yourself in 2 minutes.",
};

const sampleWeekTemplate: RoadmapWeekTemplateData = {
  weekNumber: 5,
  monthNumber: 2,
  dsaTopic: "Linked List",
  dsaProblems: [
    { leetcodeNum: 20, title: "Valid Parentheses", link: null, topic: "Stack", difficulty: "Easy" },
    { leetcodeNum: 206, title: "Reverse Linked List", link: null, topic: "Linked List", difficulty: "Easy" },
    { leetcodeNum: 21, title: "Merge Two Sorted Lists", link: null, topic: "Linked List", difficulty: "Easy" },
  ],
  aimlFocus: "scikit-learn & Decision Trees",
  careerFocus: "Build Project 1",
  englishFocus: "Explain ML metrics in 2 minutes.",
};

describe("buildPlanBlueprint", () => {
  it("generates all 5 blocks on a standard weekday with mandatory 2-min speaking countdown", () => {
    const plan = buildPlanBlueprint({
      date: "2026-12-09", // Wednesday -> Day 1
      startDate: "2026-12-09",
      lightMode: false,
      examRanges: [],
      loadAdjustment: 0,
      roadmapDay: sampleRoadmapDay,
      weekTemplate: null,
      revisitProblems: [],
    });

    expect(plan.dayNumber).toBe(1);
    expect(plan.dayType).toBe("WEEKDAY");
    expect(plan.isExamMode).toBe(false);

    const blocks = new Set(plan.tasks.map((t) => t.block));
    expect(blocks.has("DSA")).toBe(true);
    expect(blocks.has("AI_ML")).toBe(true);
    expect(blocks.has("PROJECTS_CAREER")).toBe(true);
    expect(blocks.has("ENGLISH")).toBe(true);
    expect(blocks.has("REVISION")).toBe(true);

    const speakingTask = plan.tasks.find(
      (t) => t.block === "ENGLISH" && t.metadataJson?.includes("RECORDING")
    );
    expect(speakingTask).toBeDefined();
    expect(speakingTask?.isMandatory).toBe(true);
  });

  it("switches to LIGHT/Exam mode when date is inside an exam range, overriding fullWeekendMode", () => {
    const plan = buildPlanBlueprint({
      date: "2026-12-12", // Saturday inside exam range
      startDate: "2026-12-09",
      lightMode: false,
      fullWeekendMode: true,
      examRanges: [{ id: "e1", label: "Mid-Sem Exams", startDate: "2026-12-08", endDate: "2026-12-14" }],
      loadAdjustment: 0,
      roadmapDay: sampleRoadmapDay,
      weekTemplate: null,
      revisitProblems: [],
    });

    expect(plan.dayType).toBe("LIGHT");
    expect(plan.isExamMode).toBe(true);
    expect(plan.activeExamLabel).toBe("Mid-Sem Exams");
    expect(plan.tasks.filter((t) => t.block === "DSA")).toHaveLength(1);
    expect(plan.tasks.filter((t) => t.block === "PROJECTS_CAREER")).toHaveLength(0);

    const speakingTask = plan.tasks.find(
      (t) => t.block === "ENGLISH" && t.metadataJson?.includes("RECORDING")
    );
    expect(speakingTask?.isMandatory).toBe(true);
  });

  it("caps carried-over tasks at 2 and trims DSA load when loadAdjustment is -1", () => {
    const plan = buildPlanBlueprint({
      date: "2026-12-09",
      startDate: "2026-12-09",
      lightMode: false,
      examRanges: [],
      loadAdjustment: -1,
      roadmapDay: sampleRoadmapDay,
      weekTemplate: null,
      revisitProblems: [],
      carryOverTasks: [
        { block: "DSA", title: "Old 1", description: null, link: null, timeBudgetMin: 30, carriedFromDate: "2026-12-08", metadataJson: null },
        { block: "AI_ML", title: "Old 2", description: null, link: null, timeBudgetMin: 30, carriedFromDate: "2026-12-08", metadataJson: null },
        { block: "PROJECTS_CAREER", title: "Old 3", description: null, link: null, timeBudgetMin: 30, carriedFromDate: "2026-12-08", metadataJson: null },
      ],
    });

    expect(plan.tasks.filter((t) => t.block === "DSA" && !t.isCarriedOver)).toHaveLength(2);
    expect(plan.tasks.filter((t) => t.isCarriedOver)).toHaveLength(2);
  });

  it("builds full-day Saturday (contest + upsolve + deep lab + weekend project Part 1) and Sunday (consolidation + CS core + weekend project Part 2 + weekly review)", () => {
    const saturday = buildPlanBlueprint({
      date: "2026-12-12",
      startDate: "2026-12-09",
      lightMode: false,
      fullWeekendMode: true,
      examRanges: [],
      loadAdjustment: 0,
      roadmapDay: sampleRoadmapDay,
      weekTemplate: null,
      revisitProblems: [],
    });
    expect(saturday.dayType).toBe("SATURDAY");
    expect(saturday.tasks.some((t) => t.title.includes("Upsolve"))).toBe(true);
    expect(saturday.tasks.some((t) => t.title.includes("Weekend Project (Part 1)"))).toBe(true);

    const sunday = buildPlanBlueprint({
      date: "2026-12-13",
      startDate: "2026-12-09",
      lightMode: false,
      fullWeekendMode: true,
      examRanges: [],
      loadAdjustment: 0,
      roadmapDay: sampleRoadmapDay,
      weekTemplate: null,
      revisitProblems: [],
      weakTopics: ["Hashing"],
    });
    expect(sunday.dayType).toBe("SUNDAY");
    expect(sunday.tasks.some((t) => t.title.includes("Mistake Consolidation"))).toBe(true);
    expect(sunday.tasks.some((t) => t.title.includes("CS Core"))).toBe(true);
    expect(sunday.tasks.some((t) => t.title.includes("Weekend Project (Part 2)"))).toBe(true);
    expect(sunday.tasks.some((t) => t.link === "/dashboard#weekly-review")).toBe(true);
  });

  it("prioritizes weakTopics when resolving Week 5-26 DSA tasks", () => {
    const plan = buildPlanBlueprint({
      date: "2027-01-06", // Day 29 -> Week 5
      startDate: "2026-12-09",
      lightMode: false,
      examRanges: [],
      loadAdjustment: 0,
      roadmapDay: null,
      weekTemplate: sampleWeekTemplate,
      revisitProblems: [],
      weakTopics: ["Linked List"],
    });

    const dsaTasks = plan.tasks.filter((t) => t.block === "DSA");
    expect(dsaTasks.some((t) => t.title.includes("Reverse Linked List"))).toBe(true);
  });

  it("generates distinct Mon-Fri AI/ML and Career steps for Weeks 5-26 instead of identical text", () => {
    const mon = buildPlanBlueprint({
      date: "2027-01-11", // Monday
      startDate: "2026-12-09",
      lightMode: false,
      examRanges: [],
      loadAdjustment: 0,
      roadmapDay: null,
      weekTemplate: sampleWeekTemplate,
      revisitProblems: [],
    });
    const tue = buildPlanBlueprint({
      date: "2027-01-12", // Tuesday
      startDate: "2026-12-09",
      lightMode: false,
      examRanges: [],
      loadAdjustment: 0,
      roadmapDay: null,
      weekTemplate: sampleWeekTemplate,
      revisitProblems: [],
    });

    const monAiml = mon.tasks.find((t) => t.block === "AI_ML")?.title;
    const tueAiml = tue.tasks.find((t) => t.block === "AI_ML")?.title;
    const monCareer = mon.tasks.find((t) => t.block === "PROJECTS_CAREER")?.title;
    const tueCareer = tue.tasks.find((t) => t.block === "PROJECTS_CAREER")?.title;

    expect(monAiml).not.toBe(tueAiml);
    expect(monCareer).not.toBe(tueCareer);
  });
});
