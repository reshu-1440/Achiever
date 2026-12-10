import { describe, expect, it } from "vitest";
import { parseAndValidateAiPlan } from "@/lib/ai/gemini";
import { coachChatRequestSchema } from "@/lib/validators/phase5";

describe("parseAndValidateAiPlan", () => {
  it("parses valid JSON wrapped in markdown fences", () => {
    const raw = [
      "```json",
      JSON.stringify({
        rationale: "Focus on hashing edge cases.",
        dsa: [
          {
            leetcodeNum: 49,
            title: "Group Anagrams",
            link: "https://leetcode.com/problems/group-anagrams/",
            topic: "Hashing",
            difficulty: "Medium",
          },
        ],
        aiml: [
          {
            kind: "LEARN",
            title: "Pandas GroupBy",
            description: "Learn split-apply-combine aggregations.",
          },
        ],
        career: {
          title: "Update GitHub README",
          description: "Add project summary and setup steps.",
        },
        englishTopic: "Explain hash maps in 2 minutes.",
      }),
      "```",
    ].join("\n");

    const res = parseAndValidateAiPlan(raw);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.plan.dsa[0].title).toBe("Group Anagrams");
    }
  });

  it("safely rejects malformed JSON or invalid schema without throwing", () => {
    const badJson = parseAndValidateAiPlan("not json at all");
    expect(badJson.ok).toBe(false);

    const missingFields = parseAndValidateAiPlan(JSON.stringify({ dsa: [] }));
    expect(missingFields.ok).toBe(false);
  });
});

describe("coachChatRequestSchema", () => {
  it("validates chat message and rejects empty messages", () => {
    expect(
      coachChatRequestSchema.safeParse({
        message: "How should I revise hashing?",
        history: [{ role: "user", text: "Hi" }],
      }).success
    ).toBe(true);

    expect(
      coachChatRequestSchema.safeParse({
        message: "   ",
      }).success
    ).toBe(false);
  });
});
