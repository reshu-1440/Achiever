export interface TodayTaskDTO {
  id: number;
  dailyPlanId: number;
  block: "DSA" | "AI_ML" | "PROJECTS_CAREER" | "ENGLISH" | "REVISION";
  title: string;
  description: string | null;
  link: string | null;
  timeBudgetMin: number;
  sortOrder: number;
  isCompleted: boolean;
  isMandatory: boolean;
  isCarriedOver: boolean;
  carriedFromDate: string | null;
  metadataJson: string | null;
  dsaStatus: string | null;
  dsaPatternNote: string | null;
}

export interface TodayPlanDTO {
  id: number;
  date: string;
  dayNumber: number;
  dayType: "WEEKDAY" | "SATURDAY" | "SUNDAY" | "LIGHT";
  isCompleted: boolean;
  completedAt: string | null;
  reflectionRating: number | null;
  reflectionNote: string | null;
  loadAdjustment: number;
  tasks: TodayTaskDTO[];
}

export interface TodayMetaDTO {
  dayNumber: number;
  totalDays: number;
  weekNumber: number;
  monthNumber: number;
  isExamModeActive: boolean;
  activeExamLabel: string | null;
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate: string | null;
  theme: string;
  hasGeminiKey: boolean;
  today: string;
  fullWeekendMode: boolean;
  lastWeeklyReview: { weekStartDate: string; toChange: string } | null;
}

export interface TodayResponseDTO {
  plan: TodayPlanDTO;
  meta: TodayMetaDTO;
}
