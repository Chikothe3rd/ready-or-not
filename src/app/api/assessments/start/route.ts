import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  getAssessmentBankBySlug,
  getSanitizedBankForClient,
} from "@/lib/data/assessment-banks";
import { getAuthenticatedSupabaseUser } from "@/lib/data/store";

const StartSchema = z.object({
  bankSlug: z.string().min(2),
  simulationStageRunId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const raw = await req.json().catch(() => null);
  const parsed = StartSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid bankSlug" }, { status: 400 });
  }

  const bank = getAssessmentBankBySlug(parsed.data.bankSlug);
  if (!bank) {
    return NextResponse.json({ error: "Assessment bank not found" }, { status: 404 });
  }

  const startedAt = new Date();
  const expiresAt = new Date(startedAt.getTime() + bank.timeLimitSeconds * 1000);
  let attemptId = `att-${Date.now()}`;

  const auth = await getAuthenticatedSupabaseUser();
  if (auth) {
    const { data: dbBank } = await auth.supabase
      .from("assessment_banks")
      .select("id")
      .eq("slug", bank.slug)
      .single();

    if (dbBank) {
      const { data: attempt } = await auth.supabase
        .from("assessment_attempts")
        .insert({
          user_id: auth.user.id,
          bank_id: dbBank.id,
          status: "in_progress",
          started_at: startedAt.toISOString(),
          expires_at: expiresAt.toISOString(),
        })
        .select("id")
        .single();

      if (attempt) attemptId = attempt.id as string;
    }
  }

  return NextResponse.json({
    attemptId,
    startedAt: startedAt.toISOString(),
    expiresAt: expiresAt.toISOString(),
    bank: getSanitizedBankForClient(bank),
  });
}
