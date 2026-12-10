import { SUNDAY_CS_FUNDAMENTALS, TaskBlock, WEEKEND_PROJECT_SPRINTS } from "@/lib/planner/generator";

export interface ExtraLearningOption {
  key: string;
  categoryLabel: string;
  block: TaskBlock;
  title: string;
  description: string;
  link: string | null;
  timeBudgetMin: number;
  metadataJson: string;
  hasStudyPrompt: boolean;
}

const EXTRA_CS_POOL = [
  ...SUNDAY_CS_FUNDAMENTALS,
  {
    title: "System Design Basics: Caching, Indexing & Rate Limiting",
    description: "Understand read-through caches, B-tree DB indexes, and token-bucket rate limiting.",
  },
  {
    title: "Python Asyncio, FastAPI & REST API Best Practices",
    description: "Learn async/await I/O, Pydantic validation, HTTP status codes, and pagination.",
  },
] as const;

export function buildExtraLearningSuggestions(params: {
  existingTitles: string[];
  weakTopics: string[];
  candidateDsa: Array<{
    leetcodeNum: number | null;
    title: string;
    link: string | null;
    topic: string;
    difficulty: string;
  }>;
  nextAimlTopic: { title: string; category: string; month: number } | null;
  dayNumber: number;
}): ExtraLearningOption[] {
  const existingSet = new Set(params.existingTitles.map((t) => t.toLowerCase()));
  const weakSet = new Set(params.weakTopics);
  const suggestions: ExtraLearningOption[] = [];

  // 1. Extra DSA Problem (preferring weak topics, excluding tasks already in today's plan)
  const dsaSorted = [...params.candidateDsa].sort(
    (a, b) => Number(weakSet.has(b.topic)) - Number(weakSet.has(a.topic))
  );
  const pickedDsa = dsaSorted.find((p) => {
    const label = p.leetcodeNum ? `#${p.leetcodeNum} ${p.title}` : p.title;
    return !existingSet.has(label.toLowerCase());
  });

  if (pickedDsa) {
    const dsaTitle = pickedDsa.leetcodeNum
      ? `#${pickedDsa.leetcodeNum} ${pickedDsa.title}`
      : pickedDsa.title;
    suggestions.push({
      key: `extra-dsa-${pickedDsa.leetcodeNum ?? pickedDsa.title}`,
      categoryLabel: weakSet.has(pickedDsa.topic)
        ? `Extra DSA · Weak Topic (${pickedDsa.topic})`
        : `Extra DSA · ${pickedDsa.topic}`,
      block: "DSA",
      title: dsaTitle,
      description: `${pickedDsa.topic} · ${pickedDsa.difficulty} · Optional bonus practice in C++.`,
      link: pickedDsa.link,
      timeBudgetMin: 35,
      metadataJson: JSON.stringify({
        leetcodeNum: pickedDsa.leetcodeNum,
        rawTitle: pickedDsa.title,
        topic: pickedDsa.topic,
        difficulty: pickedDsa.difficulty,
        isExtra: true,
      }),
      hasStudyPrompt: false,
    });
  }

  // 2. Extra AI/ML Concept Study (with Copy Study Prompt)
  if (params.nextAimlTopic) {
    const aimlTitle = `Learn: ${params.nextAimlTopic.title}`;
    if (!existingSet.has(aimlTitle.toLowerCase())) {
      suggestions.push({
        key: `extra-aiml-${params.nextAimlTopic.title}`,
        categoryLabel: `Extra AI/ML · Month ${params.nextAimlTopic.month}`,
        block: "AI_ML",
        title: aimlTitle,
        description: `Extra study on ${params.nextAimlTopic.category}: ${params.nextAimlTopic.title}.`,
        link: "/aiml",
        timeBudgetMin: 30,
        metadataJson: JSON.stringify({ kind: "LEARN", isExtra: true }),
        hasStudyPrompt: true,
      });
    }
  }

  // 3. Extra CS Core / System Design Concept (with Copy Study Prompt)
  const csItem = EXTRA_CS_POOL[(params.dayNumber - 1) % EXTRA_CS_POOL.length];
  const csTitle = `Learn: ${csItem.title}`;
  if (!existingSet.has(csTitle.toLowerCase())) {
    suggestions.push({
      key: `extra-cs-${csItem.title}`,
      categoryLabel: "Extra CS Core",
      block: "AI_ML",
      title: csTitle,
      description: csItem.description,
      link: null,
      timeBudgetMin: 30,
      metadataJson: JSON.stringify({ kind: "LEARN", isExtra: true }),
      hasStudyPrompt: true,
    });
  }

  // 4. Extra Weekend / Bonus Mini-Project Build
  const proj = WEEKEND_PROJECT_SPRINTS[params.dayNumber % WEEKEND_PROJECT_SPRINTS.length];
  const projTitle = `Bonus Build: ${proj.title}`;
  if (!existingSet.has(projTitle.toLowerCase())) {
    suggestions.push({
      key: `extra-proj-${proj.title}`,
      categoryLabel: "Extra Project Sprint",
      block: "PROJECTS_CAREER",
      title: projTitle,
      description: proj.satDesc,
      link: "/projects",
      timeBudgetMin: 60,
      metadataJson: JSON.stringify({ isExtra: true }),
      hasStudyPrompt: false,
    });
  }

  return suggestions;
}
