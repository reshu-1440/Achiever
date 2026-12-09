import { PhasePlaceholder } from "@/components/layout/PhasePlaceholder";

export default function DsaPage() {
  return (
    <PhasePlaceholder
      title="DSA Tracker & Spaced Repetition"
      phase={2}
      description="Your 36 pre-loaded problems and daily LeetCode solves are already being tracked in SQLite. The full searchable table, spaced-repetition queue, and topic/difficulty charts arrive in Phase 2."
    />
  );
}
