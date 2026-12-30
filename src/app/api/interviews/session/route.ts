import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  extractClaimsFromDocuments,
  generateInterviewTurn,
  getPersonasForMode,
  mayUseAi,
} from "@/lib/ai/engine";
import { getDisciplineTracks, getProgrammeBySlug } from "@/lib/data/repository";
import { getAuthenticatedSupabaseUser } from "@/lib/data/store";

const CreateSessionSchema = z.object({
  mode: z.enum(["screening", "technical", "panel", "final", "statement_defence"]),
  difficulty: z.enum(["foundation", "graduate", "competitive"]).default("graduate"),
  disciplineSlug: z.string().min(2),
  programmeSlug: z.string().optional(),
  cvText: z.string().max(8000).optional(),
  coverLetterText: z.string().max(6000).optional(),
  statementText: z.string().max(8000).optional(),
  statementSubmitted: z.boolean().default(false),
});

export async function POST(req: NextRequest) {
  const raw = await req.json().catch(() => null);
  const parsed = CreateSessionSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid session payload" }, { status: 400 });
  }

  const input = parsed.data;
  const tracks = await getDisciplineTracks();
  const discipline = tracks.find((t) => t.slug === input.disciplineSlug) || tracks[0];
  const programme = input.programmeSlug
    ? await getProgrammeBySlug(input.programmeSlug)
    : null;

  // Employers such as KoBold ban AI from shaping the statement, so practice on it
  // starts only after it has been sent, and no AI model ever sees it.
  if (
    input.mode === "statement_defence" &&
    programme?.aiWritingPolicy === "strictly_prohibited" &&
    !input.statementSubmitted
  ) {
    return NextResponse.json(
      { error: `${programme.organisation.name} does not allow AI to help with the statement. Submit it first, then practice defending it.` },
      { status: 403 }
    );
  }

  const personas = getPersonasForMode(input.mode, programme);
  const claims = extractClaimsFromDocuments({
    cvText: input.cvText,
    coverLetterText: input.coverLetterText,
    statementText: input.statementText,
  });

  const auth = await getAuthenticatedSupabaseUser();
  const opening = await generateInterviewTurn({
    allowAi: mayUseAi({ userId: auth?.user.id, mode: input.mode }),
    mode: input.mode,
    difficulty: input.difficulty,
    discipline,
    programme,
    personas,
    cvText: input.cvText,
    coverLetterText: input.coverLetterText,
    claims,
    history: [],
  });

  let sessionId = `int-${Date.now()}`;
  if (auth) {
    const { data: trackRow } = await auth.supabase
      .from("discipline_tracks")
      .select("id")
      .eq("slug", discipline.slug)
      .single();

    let progId: string | null = null;
    if (programme) {
      const { data: pRow } = await auth.supabase
        .from("programmes")
        .select("id")
        .eq("slug", programme.slug)
        .single();
      progId = (pRow?.id as string) || null;
    }

    const { data: sessionRow } = await auth.supabase
      .from("interview_sessions")
      .insert({
        user_id: auth.user.id,
        programme_id: progId,
        discipline_track_id: trackRow?.id ?? null,
        mode: input.mode,
        difficulty_level: input.difficulty,
        personas_json: personas,
        cv_context_text: input.cvText?.slice(0, 6000) || null,
        cover_letter_context_text: input.coverLetterText?.slice(0, 4000) || null,
        extracted_claims_json: claims,
        ai_provider_mode: opening.providerMode,
        status: "active",
      })
      .select("id")
      .single();

    if (sessionRow) {
      sessionId = sessionRow.id as string;
      await auth.supabase.from("interview_turns").insert({
        session_id: sessionId,
        user_id: auth.user.id,
        turn_index: 0,
        speaker_role: "interviewer",
        persona_name: opening.personaName,
        content_text: opening.reply,
        claim_ref_id: opening.claimRefId,
      });
    }
  }

  return NextResponse.json({
    sessionId,
    personas,
    claims,
    openingTurn: {
      role: "interviewer" as const,
      personaName: opening.personaName,
      text: opening.reply,
      claimRefId: opening.claimRefId,
      providerMode: opening.providerMode,
    },
  });
}
