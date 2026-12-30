import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAssessmentBankBySlug } from "@/lib/data/assessment-banks";
import {
  getAuthenticatedSupabaseUser,
  PREVIEW_ATTEMPTS_COOKIE,
  readPreviewCookie,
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
    maxScore += item.maxScore;
    const ans = answers[item.id] || {};
    let score = 0;
    let isCorrect = false;

    if (item.itemType === "mcq") {
      if (ans.selectedIndex === item.correctIndex) {
        score = item.maxScore;
        isCorrect = true;
      }
    } else if (item.itemType === "sjt_best_worst") {
      if (ans.bestIndex === item.bestIndex) score += 1;
      if (ans.worstIndex === item.worstIndex) score += 1;
      isCorrect = score === item.maxScore;
    } else {
      const text = (ans.textResponse || "").toLowerCase();
      const words = text.trim() ? text.trim().split(/\s+/).length : 0;
      const keywords = item.rubricKeywords || [];
      const hits = keywords.filter((kw) => text.includes(kw)).length;
      if (words >= 15) {
        score = Math.min(
          item.maxScore,
          Number(((hits / Math.max(1, Math.min(4, keywords.length))) * item.maxScore).toFixed(2))
        );
        score = Math.max(score, words >= 35 ? item.maxScore * 0.5 : item.maxScore * 0.25);
        score = Math.min(item.maxScore, Number(score.toFixed(1)));
      }
      isCorrect = score >= item.maxScore * 0.7;
    }

    rawScore += score;

    return {
      itemId: item.id,
      prompt: item.prompt,
      itemType: item.itemType,
      score,
      maxScore: item.maxScore,
      isCorrect,
      explanation: item.explanation,
      correctIndex: item.correctIndex,
      bestIndex: item.bestIndex,
      worstIndex: item.worstIndex,
      competencyTags: item.competencyTags,
    };
  });

  const accuracyPct =
    maxScore > 0 ? Math.round((rawScore / maxScore) * 100) : 0;
  const avgSecondsPerItem = Math.round(
    elapsedSeconds / Math.max(1, bank.items.length)
  );
  const meetsBenchmark = accuracyPct >= bank.benchmarkPct;
  const submittedAt = new Date().toISOString();

  const auth = await getAuthenticatedSupabaseUser();
  if (auth && !attemptId.startsWith("att-")) {
    await auth.supabase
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
      .eq("user_id", auth.user.id);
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

  const existing = await readPreviewCookie<StoredAttemptSummary[]>(
    PREVIEW_ATTEMPTS_COOKIE,
    []
  );
  const next = [summary, ...existing].slice(0, 20);

  const res = NextResponse.json({
    ok: true,
    attempt: summary,
    meetsBenchmark,
    benchmarkPct: bank.benchmarkPct,
    benchmarkLabel: bank.benchmarkLabel,
    targetPaceSeconds: bank.targetPaceSecondsPerItem,
    breakdown,
  });

  res.cookies.set(PREVIEW_ATTEMPTS_COOKIE, JSON.stringify(next), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return res;
}
