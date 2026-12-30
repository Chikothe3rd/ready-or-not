import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { evaluateInterview } from "@/lib/ai/engine";
import { getDisciplineTracks, getProgrammeBySlug } from "@/lib/data/repository";
import {
  getAuthenticatedSupabaseUser,
  PREVIEW_INTERVIEWS_COOKIE,
  readPreviewCookie,
  type StoredInterviewSummary,
} from "@/lib/data/store";

const EvalRequestSchema = z.object({
  sessionId: z.string(),
  mode: z.enum(["screening", "technical", "panel", "final", "statement_defence"]),
  disciplineSlug: z.string(),
  programmeSlug: z.string().optional(),
  cvText: z.string().optional(),
  history: z.array(
    z.object({
      role: z.enum(["interviewer", "candidate"]),
      personaName: z.string(),
      text: z.string(),
    })
  ),
});

export async function POST(req: NextRequest) {
  const raw = await req.json().catch(() => null);
  const parsed = EvalRequestSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid evaluation payload" }, { status: 400 });
  }

  const input = parsed.data;
  const tracks = await getDisciplineTracks();
  const discipline = tracks.find((t) => t.slug === input.disciplineSlug) || tracks[0];
  const programme = input.programmeSlug
    ? await getProgrammeBySlug(input.programmeSlug)
    : null;

  const evaluation = await evaluateInterview({
    mode: input.mode,
    discipline,
    programme,
    cvText: input.cvText,
    history: input.history,
  });

  const completedAt = new Date().toISOString();

  const auth = await getAuthenticatedSupabaseUser();
  if (auth && !input.sessionId.startsWith("int-")) {
    await auth.supabase.from("interview_evaluations").upsert(
      {
        session_id: input.sessionId,
        user_id: auth.user.id,
        overall_score: evaluation.overallScore,
        axis_scores_json: evaluation.axisScores,
        evidence_quotes_json: evaluation.evidenceQuotes,
        strengths_json: evaluation.strengths,
        weaknesses_json: evaluation.weaknesses,
        evaluator_mode: evaluation.evaluatorMode,
        model_id: evaluation.modelId,
      },
      { onConflict: "session_id" }
    );
    await auth.supabase
      .from("interview_sessions")
      .update({ status: "completed", completed_at: completedAt })
      .eq("id", input.sessionId)
      .eq("user_id", auth.user.id);
  }

  const summary: StoredInterviewSummary = {
    id: input.sessionId,
    mode: input.mode,
    disciplineSlug: discipline.slug,
    programmeSlug: programme?.slug,
    overallScore: evaluation.overallScore,
    evaluatorMode: evaluation.evaluatorMode,
    completedAt,
  };

  const existing = await readPreviewCookie<StoredInterviewSummary[]>(
    PREVIEW_INTERVIEWS_COOKIE,
    []
  );
  const next = [summary, ...existing].slice(0, 15);

  const res = NextResponse.json({ ok: true, evaluation });
  res.cookies.set(PREVIEW_INTERVIEWS_COOKIE, JSON.stringify(next), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
