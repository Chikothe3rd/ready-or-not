import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateWritingFeedback } from "@/lib/ai/engine";
import { getDisciplineTracks, getProgrammeBySlug } from "@/lib/data/repository";
import { getAuthenticatedSupabaseUser } from "@/lib/data/store";
import { recordAppMetric } from "@/lib/metrics";

const AssistSchema = z.object({
  programmeSlug: z.string().min(2),
  disciplineSlug: z.string().optional(),
  mode: z.enum(["feedback", "draft"]).default("feedback"),
  content: z.string().default(""),
});

export async function POST(req: NextRequest) {
  const raw = await req.json().catch(() => null);
  const parsed = AssistSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { programmeSlug, disciplineSlug, mode, content } = parsed.data;
  const programme = await getProgrammeBySlug(programmeSlug);
  if (!programme) {
    return NextResponse.json({ error: "Programme not found" }, { status: 404 });
  }

  // HARD SERVER-SIDE AI POLICY ENFORCEMENT
  if (programme.aiWritingPolicy === "strictly_prohibited") {
    recordAppMetric("ai_policy_block", 1, {
      programme: programme.slug,
      policy: "strictly_prohibited",
    });

    const auth = await getAuthenticatedSupabaseUser();
    if (auth) {
      await auth.supabase.from("audit_events").insert({
        actor_user_id: auth.user.id,
        event_type: "ai_policy_block",
        entity_type: "programme",
        metadata_json: {
          programmeSlug: programme.slug,
          requestedMode: mode,
          policy: programme.aiWritingPolicy,
        },
      });
    }

    return NextResponse.json(
      {
        error: "AI_ASSISTANCE_PROHIBITED_BY_EMPLOYER_POLICY",
        policy: "strictly_prohibited",
        message: `${programme.organisation.name} explicitly prohibits generative AI from formulating, drafting, or refining application statements. Author your statement independently and use Oral Statement Defence to practise.`,
      },
      { status: 403 }
    );
  }

  if (programme.aiWritingPolicy === "feedback_only" && mode === "draft") {
    return NextResponse.json(
      {
        error: "AI_DRAFTING_DISABLED",
        policy: "feedback_only",
        message:
          "This programme allows structural coaching feedback only — AI drafting and rewriting are disabled.",
      },
      { status: 403 }
    );
  }

  const tracks = await getDisciplineTracks();
  const track =
    tracks.find((t) => t.slug === disciplineSlug) || tracks[0];

  const result = await generateWritingFeedback({
    policy: programme.aiWritingPolicy,
    mode,
    content,
    programmeTitle: `${programme.organisation.name} — ${programme.title}`,
    disciplineName: track?.name || "Graduate Track",
  });

  return NextResponse.json({
    ok: true,
    policy: programme.aiWritingPolicy,
    ...result,
  });
}
