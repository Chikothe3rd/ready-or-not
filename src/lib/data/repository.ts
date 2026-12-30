import { cookies } from "next/headers";
import {
  isSupabaseConfigured,
  PREVIEW_PROFILE_COOKIE,
  PREVIEW_PROGRESS_COOKIE,
} from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type {
  CandidateProfile,
  DisciplineTrack,
  LearningModule,
  LessonProgressMap,
  Programme,
} from "@/lib/types";
import { START_WITH } from "@/lib/onboarding";
import {
  SEED_DISCIPLINE_TRACKS,
  SEED_LEARNING_MODULES,
  SEED_PROGRAMMES,
} from "./seed-data";

export function getDataSourceMode(): "supabase" | "preview" {
  return isSupabaseConfigured() ? "supabase" : "preview";
}

export async function getDisciplineTracks(): Promise<DisciplineTrack[]> {
  if (!isSupabaseConfigured()) {
    return SEED_DISCIPLINE_TRACKS;
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return SEED_DISCIPLINE_TRACKS;
    const { data, error } = await supabase
      .from("discipline_tracks")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return SEED_DISCIPLINE_TRACKS;
    }

    return data.map((row) => ({
      id: row.id as string,
      slug: row.slug as string,
      name: row.name as string,
      shortName: (row.short_name as string) || (row.name as string),
      description: row.description as string,
      accentColor: (row.accent_color as string) || "#C26D2D",
      competencies: (row.competencies_json as string[]) || [],
      recommendedStages: (row.recommended_stage_plan_json as string[]) || [],
      interviewFocus: (row.interview_focus_json as {
        emphasis: string;
        sampleAngle: string;
      }) || { emphasis: "", sampleAngle: "" },
      sortOrder: (row.sort_order as number) || 0,
    }));
  } catch {
    return SEED_DISCIPLINE_TRACKS;
  }
}

export async function getProgrammes(filters?: {
  query?: string;
  sector?: string;
  discipline?: string;
  aiPolicy?: string;
  flagshipOnly?: boolean;
}): Promise<Programme[]> {
  let list = SEED_PROGRAMMES;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase
          .from("programmes")
          .select("*, organisations(*)")
          .order("is_flagship", { ascending: false });

        if (!error && data && data.length > 0) {
          // Overlay live DB metadata onto rich seed definitions when present
          const dbBySlug = new Map<string, Record<string, unknown>>(
            data.map((row) => [row.slug as string, row as Record<string, unknown>])
          );
          list = SEED_PROGRAMMES.map((seed) => {
            const dbRow = dbBySlug.get(seed.slug);
            if (!dbRow) return seed;
            return {
              ...seed,
              id: (dbRow.id as string) || seed.id,
              title: (dbRow.title as string) || seed.title,
              summary: (dbRow.summary as string) || seed.summary,
              aiWritingPolicy:
                (dbRow.ai_writing_policy as Programme["aiWritingPolicy"]) ||
                seed.aiWritingPolicy,
              status: (dbRow.status as Programme["status"]) || seed.status,
              isFlagship:
                typeof dbRow.is_flagship === "boolean"
                  ? dbRow.is_flagship
                  : seed.isFlagship,
            };
          });
        }
      }
    } catch {
      // Fallback cleanly to seed data
    }
  }

  return list.filter((p) => {
    if (filters?.flagshipOnly && !p.isFlagship) return false;
    if (filters?.sector && filters.sector !== "all" && p.organisation.sector !== filters.sector) {
      return false;
    }
    if (
      filters?.discipline &&
      filters.discipline !== "all" &&
      !p.eligibleDisciplineSlugs.includes(filters.discipline)
    ) {
      return false;
    }
    if (filters?.aiPolicy && filters.aiPolicy !== "all" && p.aiWritingPolicy !== filters.aiPolicy) {
      return false;
    }
    if (filters?.query && filters.query.trim().length > 0) {
      const q = filters.query.trim().toLowerCase();
      const hay = `${p.title} ${p.organisation.name} ${p.organisation.sector} ${p.summary}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export async function getProgrammeBySlug(slug: string): Promise<Programme | null> {
  const all = await getProgrammes();
  return all.find((p) => p.slug === slug) ?? null;
}

export async function getLearningModulesByTrack(
  trackSlug?: string
): Promise<LearningModule[]> {
  if (!trackSlug) return SEED_LEARNING_MODULES;
  return SEED_LEARNING_MODULES.filter((m) => m.disciplineTrackSlug === trackSlug);
}

export async function getCurrentCandidateProfile(): Promise<CandidateProfile | null> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          const { data: profile } = await supabase
            .from("profiles")
            .select("*, discipline_tracks(slug)")
            .eq("id", user.id)
            .single();

          if (profile) {
            const trackSlug =
              (profile.discipline_tracks as { slug?: string } | null)?.slug ||
              "software-engineering";
            return {
              id: profile.id as string,
              fullName: (profile.full_name as string) || user.email?.split("@")[0] || "Graduate",
              email: user.email || "",
              role: (profile.role as "candidate" | "admin") || "candidate",
              countryCode: (profile.country_code as string) || "ZM",
              universityName: (profile.university_name as string) || "",
              degreeField: (profile.degree_field as string) || "",
              graduationYear: (profile.graduation_year as number) || 2026,
              primaryDisciplineSlug: trackSlug,
              backgroundSummary: (profile.background_summary as string) || "",
              authMode: "supabase",
              onboarded: user.user_metadata?.onboarded === true,
              startWith: START_WITH.find((s) => s === user.user_metadata?.start_with) ?? null,
            };
          }
        }
      }
    } catch {
      // Fall through to preview cookie check
    }
  }

  const cookieStore = await cookies();
  const raw = cookieStore.get(PREVIEW_PROFILE_COOKIE)?.value;
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<CandidateProfile>;
    return {
      id: parsed.id || "preview-candidate",
      fullName: parsed.fullName || "Graduate",
      email: parsed.email || "candidate@preview.readyornot.zm",
      role: "candidate",
      countryCode: parsed.countryCode || "ZM",
      universityName: parsed.universityName || "",
      degreeField: parsed.degreeField || "",
      graduationYear: parsed.graduationYear || 2026,
      primaryDisciplineSlug: parsed.primaryDisciplineSlug || "software-engineering",
      backgroundSummary: parsed.backgroundSummary || "",
      authMode: "preview",
      onboarded: parsed.onboarded === true,
      startWith: START_WITH.find((s) => s === parsed.startWith) ?? null,
    };
  } catch {
    return null;
  }
}

export async function getLearningProgress(): Promise<LessonProgressMap> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          const { data } = await supabase
            .from("learning_progress")
            .select("status, check_passed, completed_at, learning_lessons(slug)")
            .eq("user_id", user.id);

          if (data) {
            const map: LessonProgressMap = {};
            for (const row of data) {
              const slug = (row.learning_lessons as { slug?: string } | null)?.slug;
              if (slug) {
                map[slug] = {
                  completed: row.status === "completed",
                  checkPassed: Boolean(row.check_passed),
                  completedAt: (row.completed_at as string) || new Date().toISOString(),
                };
              }
            }
            return map;
          }
        }
      }
    } catch {
      // Fall through to preview cookie
    }
  }

  const cookieStore = await cookies();
  const raw = cookieStore.get(PREVIEW_PROGRESS_COOKIE)?.value;
  if (!raw) return {};

  try {
    return JSON.parse(raw) as LessonProgressMap;
  } catch {
    return {};
  }
}
