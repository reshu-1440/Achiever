import { prisma } from "@/lib/prisma";
import { getTodayLocalDate } from "@/lib/date";
import { EnglishTrackerClient } from "@/components/english/EnglishTrackerClient";

export const dynamic = "force-dynamic";

export default async function EnglishPage() {
  const [vocab, mistakes, prompts, existingProfile] = await Promise.all([
    prisma.englishVocab.findMany({ orderBy: [{ date: "desc" }, { id: "desc" }] }),
    prisma.englishMistake.findMany({
      orderBy: [{ resolved: "asc" }, { date: "desc" }, { id: "desc" }],
    }),
    prisma.speakingPrompt.findMany({ orderBy: [{ category: "asc" }, { id: "asc" }] }),
    prisma.englishProfile.findUnique({ where: { id: 1 } }),
  ]);

  const profile =
    existingProfile ??
    (await prisma.englishProfile.create({
      data: {
        id: 1,
        selfIntroScript:
          "Hi, I am a 3rd-year B.Tech CSE student specializing in AI & Machine Learning.",
        weeklyConfidenceJson: "[]",
      },
    }));

  return (
    <EnglishTrackerClient
      initialVocab={vocab}
      initialMistakes={mistakes}
      initialPrompts={prompts}
      initialProfile={profile}
      today={getTodayLocalDate()}
    />
  );
}
