import { cookies } from "next/headers";
import { isSupabaseConfigured, PREVIEW_PROGRESS_COOKIE } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getAssessmentBankBySlug } from "@/lib/data/assessment-banks";
import { getDisciplineTracks, getLearningProgress, getProgrammes } from "@/lib/data/repository";
import { REQUIREMENT_DOCS, stageResults, type JourneyEvidence, type StageStatus } from "@/lib/journey";
import { calculateReadiness, type Readiness } from "@/lib/readiness";
import type { PracticeKind, PracticeMap, PracticeResult } from "@/lib/practice/types";

export const PREVIEW_DOCS_COOKIE = "ron_preview_docs";
export const PREVIEW_ATTEMPTS_COOKIE = "ron_preview_attempts";
export const PREVIEW_INTERVIEWS_COOKIE = "ron_preview_interviews";
export const PREVIEW_SIMULATIONS_COOKIE = "ron_runs";
export const PRACTICE_COOKIE = "ron_practice";
export const PLANS_COOKIE = "ron_plans";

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

/** b: test, p: percent, s: seconds per question, t: time. Short names keep the cookie small. */
export interface GuestAttempt {
  b: string;
  p: number;
  s: number;
  t: string;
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

/** Only the choice is stored. Titles and stage results are worked out when shown. */
export interface SimulationRef {
  id: string;
  kind: "company_programme" | "discipline_journey";
  slug: string;
  startedAt: string;
}

export interface SimulationView extends SimulationRef {
  title: string;
  stages: Array<{
    order: number;
    title: string;
    status: StageStatus;
    score: number | null;
    href: string;
  }>;
}

export interface ApplicationPlan {
  programmeSlug: string;
  closesOn: string | null;
  interviewOn: string | null;
  submitted: boolean;
  ticked: string[];
}

export const GUEST_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 90,
};

/** Browsers silently drop a cookie over about 4 KB, so the oldest entries go first. */
export function fitCookie<T>(items: T[], limit = 3500): string {
  let kept = items;
  while (kept.length > 1 && encodeURIComponent(JSON.stringify(kept)).length > limit) kept = kept.slice(0, -1);
  return JSON.stringify(kept);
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
    const list = (columns: string) =>
      auth.supabase
        .from("candidate_documents")
        .select(columns)
        .eq("user_id", auth.user.id)
        .order("uploaded_at", { ascending: false })
        .returns<Array<Record<string, unknown>>>();
    const columns = "id, document_type, title, mime_type, byte_size, storage_path, uploaded_at";
    let { data, error } = await list(`${columns}, text_content`);
    if (error) ({ data, error } = await list(columns)); // before migration 005

    if (data) {
      return data.map((d) => ({
        id: d.id as string,
        documentType: d.document_type as string,
        title: d.title as string,
        mimeType: d.mime_type as string,
        byteSize: d.byte_size as number,
        storagePath: d.storage_path as string,
        uploadedAt: d.uploaded_at as string,
        textSummary: (d.text_content as string) || undefined,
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
  const refs = await readPreviewCookie<GuestAttempt[]>(PREVIEW_ATTEMPTS_COOKIE, []);
  return refs.flatMap((r) => {
    const bank = getAssessmentBankBySlug(r.b);
    if (!bank) return [];
    return [{
      id: `guest-${r.t}`,
      bankSlug: bank.slug,
      category: bank.category,
      domain: bank.domain,
      accuracyPct: r.p,
      avgSecondsPerItem: r.s,
      rawScore: 0,
      maxScore: 0,
      submittedAt: r.t,
    }];
  });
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

export async function getPracticeMap(): Promise<PracticeMap> {
  const auth = await getAuthenticatedSupabaseUser();
  if (!auth) return readPreviewCookie<PracticeMap>(PRACTICE_COOKIE, {});
  const { data, error } = await auth.supabase
    .from("practice_progress")
    .select("kind, item_key, result")
    .eq("user_id", auth.user.id);
  // Until migration 005 has run, results stay on this device instead of being lost.
  if (error) return readPreviewCookie<PracticeMap>(PRACTICE_COOKIE, {});
  const map: PracticeMap = {};
  for (const row of data ?? []) {
    (map[row.kind as PracticeKind] ??= {})[row.item_key as string] = row.result as PracticeResult;
  }
  return map;
}

export async function getApplicationPlans(): Promise<ApplicationPlan[]> {
  const auth = await getAuthenticatedSupabaseUser();
  if (!auth) return readPreviewCookie<ApplicationPlan[]>(PLANS_COOKIE, []);
  const { data, error } = await auth.supabase
    .from("application_workspaces")
    .select("closes_on, interview_on, submitted, ticked, programmes(slug)")
    .eq("user_id", auth.user.id)
    .eq("is_tracked", true);
  if (error) return readPreviewCookie<ApplicationPlan[]>(PLANS_COOKIE, []);
  return (data ?? []).flatMap((row) => {
    const slug = (row.programmes as { slug?: string } | null)?.slug;
    if (!slug) return [];
    return [{
      programmeSlug: slug,
      closesOn: (row.closes_on as string) ?? null,
      interviewOn: (row.interview_on as string) ?? null,
      submitted: Boolean(row.submitted),
      ticked: (row.ticked as string[]) ?? [],
    }];
  });
}

async function getSimulationRefs(): Promise<SimulationRef[]> {
  const auth = await getAuthenticatedSupabaseUser();
  if (!auth) return readPreviewCookie<SimulationRef[]>(PREVIEW_SIMULATIONS_COOKIE, []);
  const { data } = await auth.supabase
    .from("simulation_runs")
    .select("id, started_at, programmes(slug), discipline_tracks(slug)")
    .eq("user_id", auth.user.id)
    .neq("status", "abandoned")
    .order("started_at", { ascending: false })
    .limit(10);
  return (data ?? []).flatMap((row): SimulationRef[] => {
    const programme = (row.programmes as { slug?: string } | null)?.slug;
    const track = (row.discipline_tracks as { slug?: string } | null)?.slug;
    const slug = programme ?? track;
    if (!slug) return [];
    return [{
      id: row.id as string,
      kind: programme ? "company_programme" : "discipline_journey",
      slug,
      // Same format as the other timestamps, so they compare as text.
      startedAt: new Date(row.started_at as string).toISOString(),
    }];
  });
}

/** Practice runs with every stage worked out from real results. */
export async function getSimulations(refs?: SimulationRef[]): Promise<SimulationView[]> {
  const list = refs ?? (await getSimulationRefs());
  if (!list.length) return [];
  const [programmes, tracks, docs, attempts, interviews, plans] = await Promise.all([
    getProgrammes(),
    getDisciplineTracks(),
    getCandidateDocumentsSummary(),
    getCandidateAttemptsSummary(),
    getCandidateInterviewsSummary(),
    getApplicationPlans(),
  ]);

  return list.flatMap((ref) => {
    const programme = ref.kind === "company_programme" ? programmes.find((p) => p.slug === ref.slug) ?? null : null;
    const track = ref.kind === "discipline_journey" ? tracks.find((t) => t.slug === ref.slug) : undefined;
    if (!programme && !track) return [];

    const stages = programme
      ? programme.stages.map((s) => ({ stageType: s.stageType, title: s.title, passMark: s.passBenchmarkPct }))
      : track!.recommendedStages.map((stageType) => ({
          stageType,
          title: stageType.replaceAll("_", " ").replace(/^\w/, (c) => c.toUpperCase()),
          passMark: 70,
        }));
    const evidence: JourneyEvidence = {
      documentTypes: docs.map((d) => d.documentType),
      ticked: plans.find((p) => p.programmeSlug === programme?.slug)?.ticked ?? [],
      attempts: attempts.map((a) => ({ ...a, submittedAt: new Date(a.submittedAt).toISOString() })),
      interviews: interviews.map((i) => ({ ...i, completedAt: new Date(i.completedAt).toISOString() })),
    };
    const results = stageResults(stages, programme, ref.startedAt, evidence);
    return [{
      ...ref,
      title: programme ? `${programme.organisation.name}: ${programme.title}` : `${track!.name} practice run`,
      stages: stages.map((s, i) => ({
        order: i + 1,
        title: s.title,
        ...results[i],
        href: stageHrefForType(s.stageType, {
          programmeSlug: programme?.slug,
          disciplineSlug: track?.slug,
          hasStatement: programme?.requirements.some((r) => r.code === "personal_statement"),
        }),
      })),
    }];
  });
}

/** True when this browser still holds work done before signing in. */
export async function hasGuestData(): Promise<boolean> {
  const store = await cookies();
  return [PRACTICE_COOKIE, PLANS_COOKIE, PREVIEW_ATTEMPTS_COOKIE, PREVIEW_PROGRESS_COOKIE].some((name) => store.has(name));
}

export async function getReadiness(): Promise<Readiness> {
  const [docs, plans, attempts, interviews, progress, practice] = await Promise.all([
    getCandidateDocumentsSummary(),
    getApplicationPlans(),
    getCandidateAttemptsSummary(),
    getCandidateInterviewsSummary(),
    getLearningProgress(),
    getPracticeMap(),
  ]);
  return calculateReadiness({
    // Ticking a paper in a plan counts too. Nobody has to upload it here.
    documentTypes: [...docs.map((d) => d.documentType), ...plans.flatMap((p) => p.ticked.flatMap((c) => REQUIREMENT_DOCS[c] ?? []))],
    attempts,
    interviews,
    lessonsDone: Object.values(progress).filter((p) => p.completed).length,
    practice,
  });
}

export function stageHrefForType(stageType: string, opts: { programmeSlug?: string; disciplineSlug?: string; hasStatement?: boolean }): string {
  const p = opts.programmeSlug ? `?programme=${opts.programmeSlug}` : "";
  const d = opts.disciplineSlug ? `?discipline=${opts.disciplineSlug}` : "";
  switch (stageType) {
    case "application":
      return opts.programmeSlug ? `/applications/${opts.programmeSlug}` : "/studio";
    case "essay":
      return opts.hasStatement ? `/applications/${opts.programmeSlug}` : "/train/technical?bank=essay-access-bank-eltp";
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
