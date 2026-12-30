export type AiWritingPolicy = "allowed" | "feedback_only" | "strictly_prohibited";
export type ProgrammeStatus = "open" | "upcoming" | "closed" | "evergreen";
export type ProgrammeType = "graduate_trainee" | "internship" | "entry_level";
export type UserRole = "candidate" | "admin";
export type VisualType = "flow" | "comparison" | "formula" | "layers" | "matrix";

export interface DisciplineTrack {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  description: string;
  accentColor: string;
  competencies: string[];
  recommendedStages: string[];
  interviewFocus: {
    emphasis: string;
    sampleAngle: string;
  };
  sortOrder: number;
}

export interface FlowVisualPayload {
  steps: Array<{
    step: string;
    label: string;
    detail: string;
    badge: string;
  }>;
}

export interface ComparisonVisualPayload {
  leftTitle: string;
  leftSubtitle: string;
  leftPoints: string[];
  rightTitle: string;
  rightSubtitle: string;
  rightPoints: string[];
}

export interface FormulaVisualPayload {
  equation: string;
  parts: Array<{
    symbol: string;
    meaning: string;
  }>;
  example: string;
}

export interface LayersVisualPayload {
  layers: Array<{
    tier: string;
    detail: string;
  }>;
}

export interface MatrixVisualPayload {
  cells: Array<{
    title: string;
    metric: string;
    body: string;
    tag: string;
  }>;
}

export type VisualPayload =
  | FlowVisualPayload
  | ComparisonVisualPayload
  | FormulaVisualPayload
  | LayersVisualPayload
  | MatrixVisualPayload;

export interface QuickCheckQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LearningLesson {
  id: string;
  moduleId: string;
  slug: string;
  title: string;
  conceptSummary: string;
  visualType: VisualType;
  visualPayload: VisualPayload;
  keyTakeaways: string[];
  quickCheck: QuickCheckQuestion;
  sortOrder: number;
}

export interface LearningModule {
  id: string;
  disciplineTrackSlug: string;
  slug: string;
  title: string;
  summary: string;
  difficulty: "foundation" | "intermediate" | "advanced";
  estimatedMinutes: number;
  sortOrder: number;
  lessons: LearningLesson[];
}

export interface Organisation {
  slug: string;
  name: string;
  sector: string;
  countryCode: string;
  websiteUrl: string;
  logoInitials: string;
  brandColor: string;
  isFeatured: boolean;
}

export interface ProgrammeStage {
  order: number;
  stageType: string;
  title: string;
  description: string;
  durationMinutes: number;
  passBenchmarkPct: number;
}

export interface ProgrammeRequirement {
  code: string;
  type: "document" | "academic" | "identity" | "essay_limit" | "skill";
  label: string;
  mandatory: boolean;
  constraintNote?: string;
}

export interface ProgrammeSource {
  title: string;
  url: string;
  sourceType: "official_advert" | "recruitment_guide" | "annual_account" | "corporate_site";
  verifiedAt: string;
}

export interface FunnelMetrics {
  year?: number;
  stages?: Array<{
    label: string;
    count: number;
    suffix?: string;
  }>;
}

export interface Programme {
  id: string;
  slug: string;
  title: string;
  programmeType: ProgrammeType;
  summary: string;
  organisation: Organisation;
  eligibleDisciplineSlugs: string[];
  countryCode: string;
  currencyCode: string;
  status: ProgrammeStatus;
  closesAt: string | null;
  aiWritingPolicy: AiWritingPolicy;
  aiPolicyNotes: string;
  funnelMetrics: FunnelMetrics;
  eligibilitySummary: string[];
  stages: ProgrammeStage[];
  requirements: ProgrammeRequirement[];
  sources: ProgrammeSource[];
  isFeatured: boolean;
  isFlagship: boolean;
  lastVerifiedAt: string;
  estimatedMinutes: number;
}

export interface CandidateProfile {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  countryCode: string;
  universityName: string;
  degreeField: string;
  graduationYear: number;
  primaryDisciplineSlug: string;
  backgroundSummary: string;
  authMode: "supabase" | "preview";
  /** True once the setup steps were finished or skipped. */
  onboarded: boolean;
  /** What setup suggested doing first. */
  startWith: "documents" | "aptitude" | "technical" | "speaking" | null;
}

export interface LessonProgressMap {
  [lessonSlug: string]: {
    completed: boolean;
    checkPassed: boolean;
    completedAt: string;
  };
}
