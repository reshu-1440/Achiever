import { describe, expect, it } from "vitest";
import { buildExtraLearningSuggestions } from "@/lib/planner/extraLearning";

describe("buildExtraLearningSuggestions", () => {
  it("excludes tasks already in today's plan, prefers weak topics, and flags study prompts", () => {
    const suggestions = buildExtraLearningSuggestions({
      existingTitles: ["#1 Two Sum"],
      weakTopics: ["Graphs"],
      candidateDsa: [
        { leetcodeNum: 1, title: "Two Sum", link: null, topic: "Hashing", difficulty: "Easy" },
        { leetcodeNum: 200, title: "Number of Islands", link: null, topic: "Graphs", difficulty: "Medium" },
        { leetcodeNum: 70, title: "Climbing Stairs", link: null, topic: "DP", difficulty: "Easy" },
      ],
      nextAimlTopic: { title: "PyTorch Tensors", category: "Deep Learning", month: 3 },
      dayNumber: 2,
    });

    const dsaOption = suggestions.find((s) => s.block === "DSA");
    expect(dsaOption?.title).toBe("#200 Number of Islands");
    expect(dsaOption?.categoryLabel).toContain("Weak Topic");

    const aimlOption = suggestions.find((s) => s.key.startsWith("extra-aiml-"));
    expect(aimlOption?.hasStudyPrompt).toBe(true);

    const csOption = suggestions.find((s) => s.key.startsWith("extra-cs-"));
    expect(csOption?.hasStudyPrompt).toBe(true);

    const projOption = suggestions.find((s) => s.block === "PROJECTS_CAREER");
    expect(projOption).toBeDefined();
  });
});
