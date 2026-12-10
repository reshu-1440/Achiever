import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTodayLocalDate } from "@/lib/date";
import { getOrCreateSettings } from "@/lib/planner/service";
import { backupPayloadSchema } from "@/lib/validators/phase4";

export async function GET() {
  try {
    const [
      settings,
      dailyPlans,
      dsaProblems,
      aimlTopics,
      projects,
      englishVocab,
      englishMistakes,
      speakingPrompts,
      englishProfile,
      internshipApplications,
      profileChecklist,
      weeklyReviews,
    ] = await Promise.all([
      getOrCreateSettings(),
      prisma.dailyPlan.findMany({
        orderBy: { date: "asc" },
        include: { tasks: { orderBy: { sortOrder: "asc" } } },
      }),
      prisma.dsaProblem.findMany({ orderBy: { id: "asc" } }),
      prisma.aiMlTopic.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.project.findMany({ orderBy: { id: "asc" } }),
      prisma.englishVocab.findMany({ orderBy: { id: "asc" } }),
      prisma.englishMistake.findMany({ orderBy: { id: "asc" } }),
      prisma.speakingPrompt.findMany({ orderBy: { id: "asc" } }),
      prisma.englishProfile.findUnique({ where: { id: 1 } }),
      prisma.internshipApplication.findMany({ orderBy: { id: "asc" } }),
      prisma.profileChecklistItem.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.weeklyReview.findMany({ orderBy: { weekStartDate: "asc" } }),
    ]);

    const payload = {
      version: 1 as const,
      exportedAt: new Date().toISOString(),
      settings: {
        startDate: settings.startDate,
        planDays: settings.planDays,
        theme: settings.theme,
        lightMode: settings.lightMode,
        fullWeekendMode: settings.fullWeekendMode,
        freezeStreakOnExam: settings.freezeStreakOnExam,
        examRangesJson: settings.examRangesJson,
        reminderTime: settings.reminderTime,
        reminderEnabled: settings.reminderEnabled,
        weeklyAppTarget: settings.weeklyAppTarget,
        geminiApiKey: settings.geminiApiKey,
        currentStreak: settings.currentStreak,
        longestStreak: settings.longestStreak,
        lastCompletedDate: settings.lastCompletedDate,
      },
      dailyPlans: dailyPlans.map((p) => ({
        date: p.date,
        dayNumber: p.dayNumber,
        dayType: p.dayType,
        isCompleted: p.isCompleted,
        completedAt: p.completedAt ? p.completedAt.toISOString() : null,
        reflectionRating: p.reflectionRating,
        reflectionNote: p.reflectionNote,
        loadAdjustment: p.loadAdjustment,
        tasks: p.tasks.map((t) => ({
          block: t.block,
          title: t.title,
          description: t.description,
          link: t.link,
          timeBudgetMin: t.timeBudgetMin,
          sortOrder: t.sortOrder,
          isCompleted: t.isCompleted,
          isMandatory: t.isMandatory,
          isCarriedOver: t.isCarriedOver,
          carriedFromDate: t.carriedFromDate,
          metadataJson: t.metadataJson,
          dsaStatus: t.dsaStatus,
          dsaPatternNote: t.dsaPatternNote,
        })),
      })),
      dsaProblems: dsaProblems.map((d) => ({
        leetcodeNum: d.leetcodeNum,
        title: d.title,
        link: d.link,
        topic: d.topic,
        difficulty: d.difficulty,
        status: d.status,
        attempts: d.attempts,
        timeTakenMin: d.timeTakenMin,
        patternNote: d.patternNote,
        codeSnippet: d.codeSnippet,
        solvedDate: d.solvedDate,
        revisitOn: d.revisitOn,
        revisitStage: d.revisitStage,
        isPreloaded: d.isPreloaded,
      })),
      aimlTopics: aimlTopics.map((a) => ({
        month: a.month,
        title: a.title,
        category: a.category,
        resourcesJson: a.resourcesJson,
        status: a.status,
        notes: a.notes,
        miniProjectLink: a.miniProjectLink,
        sortOrder: a.sortOrder,
      })),
      projects: projects.map((pr) => ({
        title: pr.title,
        idea: pr.idea,
        stack: pr.stack,
        status: pr.status,
        githubUrl: pr.githubUrl,
        deployUrl: pr.deployUrl,
        resumeBulletsJson: pr.resumeBulletsJson,
        isSuggested: pr.isSuggested,
      })),
      englishVocab: englishVocab.map((v) => ({
        word: v.word,
        meaning: v.meaning,
        sentence: v.sentence,
        date: v.date,
      })),
      englishMistakes: englishMistakes.map((m) => ({
        mistake: m.mistake,
        correction: m.correction,
        note: m.note,
        date: m.date,
        resolved: m.resolved,
      })),
      speakingPrompts: speakingPrompts.map((sp) => ({
        category: sp.category,
        prompt: sp.prompt,
        lastUsedDate: sp.lastUsedDate,
      })),
      englishProfile: englishProfile
        ? {
            selfIntroScript: englishProfile.selfIntroScript,
            weeklyConfidenceJson: englishProfile.weeklyConfidenceJson,
          }
        : null,
      internshipApplications: internshipApplications.map((app) => ({
        company: app.company,
        role: app.role,
        link: app.link,
        stage: app.stage,
        appliedDate: app.appliedDate,
        referral: app.referral,
        followUpDate: app.followUpDate,
        notes: app.notes,
      })),
      profileChecklist: profileChecklist.map((c) => ({
        title: c.title,
        category: c.category,
        url: c.url,
        isDone: c.isDone,
        notes: c.notes,
        sortOrder: c.sortOrder,
      })),
      weeklyReviews: weeklyReviews.map((w) => ({
        weekStartDate: w.weekStartDate,
        wentWell: w.wentWell,
        wasHard: w.wasHard,
        toChange: w.toChange,
      })),
    };

    const filename = `achiever-backup-${getTodayLocalDate()}.json`;
    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    console.error("GET /api/backup failed:", err);
    return NextResponse.json({ error: "Failed to export backup" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const raw = await request.json();
    const parsed = backupPayloadSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: `Invalid backup file: ${parsed.error.issues[0]?.message ?? "schema mismatch"}` },
        { status: 400 }
      );
    }

    const data = parsed.data;

    await prisma.$transaction(async (tx) => {
      await tx.dailyTask.deleteMany();
      await tx.dailyPlan.deleteMany();
      await tx.dsaProblem.deleteMany();
      await tx.aiMlTopic.deleteMany();
      await tx.project.deleteMany();
      await tx.englishVocab.deleteMany();
      await tx.englishMistake.deleteMany();
      await tx.speakingPrompt.deleteMany();
      await tx.internshipApplication.deleteMany();
      await tx.profileChecklistItem.deleteMany();
      await tx.weeklyReview.deleteMany();

      await tx.appSettings.upsert({
        where: { id: 1 },
        update: {
          startDate: data.settings.startDate,
          planDays: data.settings.planDays,
          theme: data.settings.theme,
          lightMode: data.settings.lightMode,
          fullWeekendMode: data.settings.fullWeekendMode,
          freezeStreakOnExam: data.settings.freezeStreakOnExam,
          examRangesJson: data.settings.examRangesJson,
          reminderTime: data.settings.reminderTime,
          reminderEnabled: data.settings.reminderEnabled,
          weeklyAppTarget: data.settings.weeklyAppTarget,
          geminiApiKey: data.settings.geminiApiKey ?? null,
          currentStreak: data.settings.currentStreak,
          longestStreak: data.settings.longestStreak,
          lastCompletedDate: data.settings.lastCompletedDate ?? null,
        },
        create: {
          id: 1,
          startDate: data.settings.startDate,
          planDays: data.settings.planDays,
          theme: data.settings.theme,
          lightMode: data.settings.lightMode,
          fullWeekendMode: data.settings.fullWeekendMode,
          freezeStreakOnExam: data.settings.freezeStreakOnExam,
          examRangesJson: data.settings.examRangesJson,
          reminderTime: data.settings.reminderTime,
          reminderEnabled: data.settings.reminderEnabled,
          weeklyAppTarget: data.settings.weeklyAppTarget,
          geminiApiKey: data.settings.geminiApiKey ?? null,
          currentStreak: data.settings.currentStreak,
          longestStreak: data.settings.longestStreak,
          lastCompletedDate: data.settings.lastCompletedDate ?? null,
        },
      });

      for (const plan of data.dailyPlans) {
        await tx.dailyPlan.create({
          data: {
            date: plan.date,
            dayNumber: plan.dayNumber,
            dayType: plan.dayType,
            isCompleted: plan.isCompleted,
            completedAt: plan.completedAt ? new Date(plan.completedAt) : null,
            reflectionRating: plan.reflectionRating ?? null,
            reflectionNote: plan.reflectionNote ?? null,
            loadAdjustment: plan.loadAdjustment,
            tasks: {
              create: plan.tasks.map((t) => ({
                block: t.block,
                title: t.title,
                description: t.description ?? null,
                link: t.link ?? null,
                timeBudgetMin: t.timeBudgetMin,
                sortOrder: t.sortOrder,
                isCompleted: t.isCompleted,
                isMandatory: t.isMandatory,
                isCarriedOver: t.isCarriedOver,
                carriedFromDate: t.carriedFromDate ?? null,
                metadataJson: t.metadataJson ?? null,
                dsaStatus: t.dsaStatus ?? null,
                dsaPatternNote: t.dsaPatternNote ?? null,
              })),
            },
          },
        });
      }

      if (data.dsaProblems.length > 0) {
        await tx.dsaProblem.createMany({ data: data.dsaProblems });
      }
      if (data.aimlTopics.length > 0) {
        await tx.aiMlTopic.createMany({ data: data.aimlTopics });
      }
      if (data.projects.length > 0) {
        await tx.project.createMany({ data: data.projects });
      }
      if (data.englishVocab.length > 0) {
        await tx.englishVocab.createMany({ data: data.englishVocab });
      }
      if (data.englishMistakes.length > 0) {
        await tx.englishMistake.createMany({ data: data.englishMistakes });
      }
      if (data.speakingPrompts.length > 0) {
        await tx.speakingPrompt.createMany({ data: data.speakingPrompts });
      }
      if (data.englishProfile) {
        await tx.englishProfile.upsert({
          where: { id: 1 },
          update: {
            selfIntroScript: data.englishProfile.selfIntroScript,
            weeklyConfidenceJson: data.englishProfile.weeklyConfidenceJson,
          },
          create: {
            id: 1,
            selfIntroScript: data.englishProfile.selfIntroScript,
            weeklyConfidenceJson: data.englishProfile.weeklyConfidenceJson,
          },
        });
      }
      if (data.internshipApplications.length > 0) {
        await tx.internshipApplication.createMany({ data: data.internshipApplications });
      }
      if (data.profileChecklist.length > 0) {
        await tx.profileChecklistItem.createMany({ data: data.profileChecklist });
      }
      if (data.weeklyReviews.length > 0) {
        await tx.weeklyReview.createMany({ data: data.weeklyReviews });
      }
    });

    return NextResponse.json({
      restored: {
        dailyPlans: data.dailyPlans.length,
        dsaProblems: data.dsaProblems.length,
        aimlTopics: data.aimlTopics.length,
        projects: data.projects.length,
        internshipApplications: data.internshipApplications.length,
      },
    });
  } catch (err) {
    console.error("POST /api/backup failed:", err);
    return NextResponse.json({ error: "Failed to restore backup" }, { status: 500 });
  }
}
