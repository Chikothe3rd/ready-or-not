import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { scoreItem } from "@/lib/scoring";
import { getAssessmentBankBySlug } from "@/lib/data/assessment-banks";
import {
  getAuthenticatedSupabaseUser,
  PREVIEW_ATTEMPTS_COOKIE,
  readPreviewCookie,
  fitCookie,
  GUEST_COOKIE_OPTIONS,
  type GuestAttempt,
  type StoredAttemptSummary,
} from "@/lib/data/store";

const SubmitSchema = z.object({
  attemptId: z.string(),
  bankSlug: z.string().min(2),
  elapsedSeconds: z.number().int().min(1).max(7200),
  answers: z.record(
    z.string(),
    z.object({
      selectedIndex: z.number().int().optional(),
      bestIndex: z.number().int().optional(),
      worstIndex: z.number().int().optional(),
      textResponse: z.string().max(6000).optional(),
    })
  ),
});

export async function POST(req: NextRequest) {
  const raw = await req.json().catch(() => null);
  const parsed = SubmitSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid submission payload" }, { status: 400 });
  }

  const { attemptId, bankSlug, elapsedSeconds, answers } = parsed.data;
  const bank = getAssessmentBankBySlug(bankSlug);
  if (!bank) {
    return NextResponse.json({ error: "Assessment bank not found" }, { status: 404 });
  }

  let rawScore = 0;
  let maxScore = 0;

  const breakdown = bank.items.map((item) => {
    const { score, isCorrect, points } = scoreItem(item, answers[item.id]);
    maxScore += item.maxScore;
    rawScore += score;
    return {
      itemId: item.id,
      prompt: item.prompt,
      itemType: item.itemType,
      options: item.options,
      answer: answers[item.id] ?? {},
      score,
      maxScore: item.maxScore,
      isCorrect,
      explanation: item.explanation,
      correctIndex: item.correctIndex,
      bestIndex: item.bestIndex,
      worstIndex: item.worstIndex,
      points,
    };
  });
  rawScore = Number(rawScore.toFixed(1));

  const accuracyPct =
    maxScore > 0 ? Math.round((rawScore / maxScore) * 100) : 0;
  const avgSecondsPerItem = Math.round(
    elapsedSeconds / Math.max(1, bank.items.length)
  );
  const meetsBenchmark = accuracyPct >= bank.benchmarkPct;
  const submittedAt = new Date().toISOString();

  const auth = await getAuthenticatedSupabaseUser();
  let saved = !auth;
  if (auth && !attemptId.startsWith("att-")) {
    const { data, error } = await auth.supabase
      .from("assessment_attempts")
      .update({
        status: "submitted",
        submitted_at: submittedAt,
        raw_score: rawScore,
        max_score: maxScore,
        accuracy_pct: accuracyPct,
        avg_seconds_per_item: avgSecondsPerItem,
      })
      .eq("id", attemptId)
      .eq("user_id", auth.user.id)
      .eq("status", "in_progress")
      .select("id");
    saved = !error && Boolean(data?.length);
  }

  const summary: StoredAttemptSummary = {
    id: attemptId,
    bankSlug: bank.slug,
    category: bank.category,
    domain: bank.domain,
    accuracyPct,
    avgSecondsPerItem,
    rawScore,
    maxScore,
    submittedAt,
  };

  const res = NextResponse.json({
    ok: true,
    saved,
    attempt: summary,
    meetsBenchmark,
    benchmarkPct: bank.benchmarkPct,
    benchmarkLabel: bank.benchmarkLabel,
    targetPaceSeconds: bank.targetPaceSecondsPerItem,
    breakdown,
  });

  if (!auth) {
    const existing = await readPreviewCookie<GuestAttempt[]>(PREVIEW_ATTEMPTS_COOKIE, []);
    const entry: GuestAttempt = { b: bank.slug, p: accuracyPct, s: avgSecondsPerItem, t: submittedAt };
    res.cookies.set(PREVIEW_ATTEMPTS_COOKIE, fitCookie([entry, ...existing]), GUEST_COOKIE_OPTIONS);
  }

  return res;
}
