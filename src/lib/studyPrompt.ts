/**
 * Builds a structured, copy-paste-ready LLM tutor prompt for learning tasks
 * (e.g., AI/ML concept study tasks and syllabus items).
 */
export function buildStudyPrompt(params: {
  title: string;
  description?: string | null;
  area?: string;
}): string {
  const cleanTitle = params.title.replace(/^Learn:\s*/i, "").trim();
  const area = params.area ?? "AI & ML (Python)";
  const contextLine = params.description?.trim()
    ? `\nSpecific focus: ${params.description.trim()}`
    : "";

  return [
    `Act as a senior ${area} engineer teaching a 3rd-year B.Tech CSE (AI & ML) student.`,
    `Teach me "${cleanTitle}" step by step.${contextLine}`,
    ``,
    `Please structure your explanation as:`,
    `1. Simple intuition (real-world analogy before math/code)`,
    `2. Core mechanics & key formulas/rules`,
    `3. 2 clean Python code examples with brief line-by-line comments`,
    `4. Common mistakes & interview gotchas`,
    `5. 2 short practice questions for me to solve (wait for my answer before revealing solutions).`,
  ].join("\n");
}
