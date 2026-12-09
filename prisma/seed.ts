import { PrismaClient } from "@prisma/client";
import {
  PRELOADED_DSA_PROBLEMS,
  ROADMAP_DAYS_SEED,
  ROADMAP_WEEK_TEMPLATES,
  SEED_AIML_TOPICS,
  SEED_PROFILE_CHECKLIST,
  SEED_PROJECTS,
  SEED_SPEAKING_PROMPTS,
} from "./seedData";

const prisma = new PrismaClient();

async function main() {
  // 1. AppSettings singleton
  await prisma.appSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      startDate: "2026-12-09",
      planDays: 180,
      theme: "dark",
      lightMode: false,
      examRangesJson: "[]",
      reminderTime: "18:00",
      reminderEnabled: false,
      weeklyAppTarget: 5,
    },
  });

  // 2. Preload 36 starting DSA problems only if none exist yet
  const existingPreloaded = await prisma.dsaProblem.count({
    where: { isPreloaded: true },
  });
  if (existingPreloaded === 0) {
    await prisma.dsaProblem.createMany({
      data: PRELOADED_DSA_PROBLEMS.map((prob) => ({
        leetcodeNum: prob.leetcodeNum,
        title: prob.title,
        link: prob.link,
        topic: prob.topic,
        difficulty: prob.difficulty,
        status: prob.status ?? "SOLVED",
        attempts: prob.status === "NEEDED_HINT" ? 2 : 1,
        patternNote: prob.patternNote ?? null,
        solvedDate: "2026-12-08",
        revisitOn: prob.revisitOn ?? null,
        revisitStage: prob.revisitStage ?? 0,
        isPreloaded: true,
      })),
    });
  }

  // 3. Upsert 28 daily roadmap entries (Days 1-28)
  for (const day of ROADMAP_DAYS_SEED) {
    await prisma.roadmapDay.upsert({
      where: { dayNumber: day.dayNumber },
      update: {
        weekNumber: day.weekNumber,
        monthNumber: day.monthNumber,
        dsaTasksJson: JSON.stringify(day.dsaTasks),
        aimlTasksJson: JSON.stringify(day.aimlTasks),
        careerTaskJson: JSON.stringify(day.careerTask),
        englishTopic: day.englishTopic,
      },
      create: {
        dayNumber: day.dayNumber,
        weekNumber: day.weekNumber,
        monthNumber: day.monthNumber,
        dsaTasksJson: JSON.stringify(day.dsaTasks),
        aimlTasksJson: JSON.stringify(day.aimlTasks),
        careerTaskJson: JSON.stringify(day.careerTask),
        englishTopic: day.englishTopic,
      },
    });
  }

  // 4. Upsert Weeks 5-26 templates
  for (const tpl of ROADMAP_WEEK_TEMPLATES) {
    await prisma.roadmapWeekTemplate.upsert({
      where: { weekNumber: tpl.weekNumber },
      update: {
        monthNumber: tpl.monthNumber,
        dsaTopic: tpl.dsaTopic,
        dsaProblemsJson: JSON.stringify(tpl.dsaProblems),
        aimlFocus: tpl.aimlFocus,
        careerFocus: tpl.careerFocus,
        englishFocus: tpl.englishFocus,
      },
      create: {
        weekNumber: tpl.weekNumber,
        monthNumber: tpl.monthNumber,
        dsaTopic: tpl.dsaTopic,
        dsaProblemsJson: JSON.stringify(tpl.dsaProblems),
        aimlFocus: tpl.aimlFocus,
        careerFocus: tpl.careerFocus,
        englishFocus: tpl.englishFocus,
      },
    });
  }

  // 5. Seed AI/ML syllabus checklist
  const existingTopics = await prisma.aiMlTopic.count();
  if (existingTopics === 0) {
    await prisma.aiMlTopic.createMany({
      data: SEED_AIML_TOPICS.map((t) => ({
        month: t.month,
        title: t.title,
        category: t.category,
        resourcesJson: JSON.stringify(t.resources),
        status: "NOT_STARTED",
        sortOrder: t.sortOrder,
      })),
    });
  }

  // 6. Seed 3 suggested projects
  const existingProjects = await prisma.project.count();
  if (existingProjects === 0) {
    await prisma.project.createMany({
      data: SEED_PROJECTS.map((proj) => ({
        title: proj.title,
        idea: proj.idea,
        stack: proj.stack,
        status: proj.status,
        resumeBulletsJson: JSON.stringify(proj.resumeBullets),
        isSuggested: proj.isSuggested,
      })),
    });
  }

  // 7. Seed English speaking prompt bank & self-intro profile
  const existingPrompts = await prisma.speakingPrompt.count();
  if (existingPrompts === 0) {
    await prisma.speakingPrompt.createMany({
      data: SEED_SPEAKING_PROMPTS,
    });
  }

  await prisma.englishProfile.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      selfIntroScript:
        "Hi, I am a 3rd-year B.Tech CSE student specializing in AI & Machine Learning. I solve DSA problems in C++, build ML workflows in Python with NumPy, Pandas, and scikit-learn, and create full-stack web apps with React and Node.js. Over the next six months, I am focusing on deeper ML projects and strong engineering fundamentals to contribute as an intern.",
      weeklyConfidenceJson: "[]",
    },
  });

  // 8. Seed Resume & Profile checklist
  const existingChecklist = await prisma.profileChecklistItem.count();
  if (existingChecklist === 0) {
    await prisma.profileChecklistItem.createMany({
      data: SEED_PROFILE_CHECKLIST,
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
