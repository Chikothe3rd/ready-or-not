import { cookies } from "next/headers";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const PREVIEW_DOCS_COOKIE = "ron_preview_docs";
export const PREVIEW_ATTEMPTS_COOKIE = "ron_preview_attempts";
export const PREVIEW_INTERVIEWS_COOKIE = "ron_preview_interviews";
export const PREVIEW_SIMULATIONS_COOKIE = "ron_preview_sims";

export interface StoredDocSummary {
  id: string;
  documentType: string;
  title: string;
  mimeType: string;
  byteSize: number;
  textSummary?: string;
  storagePath?: string;
  uploadedAt: string;
}

export interface StoredAttemptSummary {
  id: string;
  bankSlug: string;
  category: string;
  domain: string;
  accuracyPct: number;
  avgSecondsPerItem: number;
  rawScore: number;
  maxScore: number;
  submittedAt: string;
}

export interface StoredInterviewSummary {
  id: string;
  mode: string;
  disciplineSlug: string;
  programmeSlug?: string;
  overallScore: number;
  evaluatorMode: "gateway" | "fallback";
  completedAt: string;
}

export interface StoredSimulationRun {
  id: string;
  templateSlug: string;
  title: string;
  kind: "company_programme" | "discipline_journey";
  programmeSlug?: string;
  disciplineSlug?: string;
  status: "in_progress" | "completed";
  startedAt: string;
  stages: Array<{
    order: number;
    stageType: string;
    title: string;
    status: "ready" | "passed" | "needs_retry";
    score?: number;
    href: string;
  }>;
}

export async function readPreviewCookie<T>(name: string, fallback: T): Promise<T> {
  const store = await cookies();
  const raw = store.get(name)?.value;
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function getAuthenticatedSupabaseUser() {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  return { supabase, user };
}

export async function getCandidateDocumentsSummary(): Promise<StoredDocSummary[]> {
  const auth = await getAuthenticatedSupabaseUser();
  if (auth) {
    const { data } = await auth.supabase
      .from("candidate_documents")
      .select("id, document_type, title, mime_type, byte_size, storage_path, uploaded_at")
      .eq("user_id", auth.user.id)
      .order("uploaded_at", { ascending: false });

    if (data) {
      return data.map((d) => ({
        id: d.id as string,
        documentType: d.document_type as string,
        title: d.title as string,
        mimeType: d.mime_type as string,
        byteSize: d.byte_size as number,
        storagePath: d.storage_path as string,
        uploadedAt: d.uploaded_at as string,
      }));
    }
  }
  return readPreviewCookie<StoredDocSummary[]>(PREVIEW_DOCS_COOKIE, []);
}

export async function getCandidateAttemptsSummary(): Promise<StoredAttemptSummary[]> {
  const auth = await getAuthenticatedSupabaseUser();
  if (auth) {
    const { data } = await auth.supabase
      .from("assessment_attempts")
      .select("id, status, raw_score, max_score, accuracy_pct, avg_seconds_per_item, submitted_at, assessment_banks(slug, category, domain)")
      .eq("user_id", auth.user.id)
      .eq("status", "submitted")
      .order("submitted_at", { ascending: false });

    if (data) {
      return data.map((row) => {
        const bank = row.assessment_banks as { slug?: string; category?: string; domain?: string } | null;
        return {
          id: row.id as string,
          bankSlug: bank?.slug || "unknown",
          category: bank?.category || "aptitude",
          domain: bank?.domain || "numerical",
          accuracyPct: Number(row.accuracy_pct ?? 0),
          avgSecondsPerItem: Number(row.avg_seconds_per_item ?? 0),
          rawScore: Number(row.raw_score ?? 0),
          maxScore: Number(row.max_score ?? 0),
          submittedAt: (row.submitted_at as string) || new Date().toISOString(),
        };
      });
    }
  }
  return readPreviewCookie<StoredAttemptSummary[]>(PREVIEW_ATTEMPTS_COOKIE, []);
}

export async function getCandidateInterviewsSummary(): Promise<StoredInterviewSummary[]> {
  const auth = await getAuthenticatedSupabaseUser();
  if (auth) {
    const { data } = await auth.supabase
      .from("interview_evaluations")
      .select("session_id, overall_score, evaluator_mode, created_at, interview_sessions(mode, programmes(slug), discipline_tracks(slug))")
      .eq("user_id", auth.user.id)
      .order("created_at", { ascending: false });

    if (data) {
      return data.map((row) => {
        const sess = row.interview_sessions as {
          mode?: string;
          programmes?: { slug?: string } | null;
          discipline_tracks?: { slug?: string } | null;
        } | null;
        return {
          id: row.session_id as string,
          mode: sess?.mode || "screening",
          disciplineSlug: sess?.discipline_tracks?.slug || "software-engineering",
          programmeSlug: sess?.programmes?.slug,
          overallScore: Number(row.overall_score ?? 0),
          evaluatorMode: (row.evaluator_mode as "gateway" | "fallback") || "fallback",
          completedAt: row.created_at as string,
        };
      });
    }
  }
  return readPreviewCookie<StoredInterviewSummary[]>(PREVIEW_INTERVIEWS_COOKIE, []);
}

export function stageHrefForType(stageType: string, opts: { programmeSlug?: string; disciplineSlug?: string }): string {
  const p = opts.programmeSlug ? `?programme=${opts.programmeSlug}` : "";
  const d = opts.disciplineSlug ? `?discipline=${opts.disciplineSlug}` : "";
  switch (stageType) {
    case "application":
    case "essay":
      return `/studio${p}`;
    case "written_test":
    case "aptitude":
      return `/train/aptitude${p}`;
    case "open_day":
    case "psychometric":
      return `/train/psychometric${p}`;
    case "technical":
      return `/train/technical${d}`;
    case "screening_interview":
      return `/train/interviews?mode=screening${opts.programmeSlug ? `&programme=${opts.programmeSlug}` : ""}`;
    case "panel_interview":
      return `/train/interviews?mode=panel${opts.programmeSlug ? `&programme=${opts.programmeSlug}` : ""}`;
    case "final_interview":
      return `/train/interviews?mode=final${opts.programmeSlug ? `&programme=${opts.programmeSlug}` : ""}`;
    case "statement_defence":
      return `/train/interviews?mode=statement_defence${opts.programmeSlug ? `&programme=${opts.programmeSlug}` : ""}`;
    case "offer":
      return `/readiness${p}`;
    default:
      return `/train`;
  }
}
