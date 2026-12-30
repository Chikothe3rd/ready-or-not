import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  generateInterviewTurn,
  getPersonasForMode,
  mayUseAi,
  type InterviewTurnItem,
} from "@/lib/ai/engine";
import { getDisciplineTracks, getProgrammeBySlug } from "@/lib/data/repository";
import { getAuthenticatedSupabaseUser } from "@/lib/data/store";

const ChatSchema = z.object({
  sessionId: z.string(),
  mode: z.enum(["screening", "technical", "panel", "final", "statement_defence"]),
  difficulty: z.enum(["foundation", "graduate", "competitive"]).default("graduate"),
  disciplineSlug: z.string(),
  programmeSlug: z.string().optional(),
  cvText: z.string().max(8000).optional(),
  coverLetterText: z.string().max(6000).optional(),
  claims: z
    .array(
      z.object({
        id: z.string().max(20),
        excerpt: z.string().max(200),
        source: z.enum(["cv", "cover_letter", "statement"]),
        theme: z.enum(["project", "metric", "motivation", "technical", "leadership"]),
        probeAngle: z.string().max(200),
      })
    )
    .max(6)
    .default([]),
  history: z.array(
    z.object({
      role: z.enum(["interviewer", "candidate"]),
      personaName: z.string().max(80),
      text: z.string().max(4000),
    })
  ).max(60),
  candidateMessage: z.string().min(1).max(4000),
});

export async function POST(req: NextRequest) {
  const raw = await req.json().catch(() => null);
  const parsed = ChatSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid chat payload" }, { status: 400 });
  }

  const input = parsed.data;
  const tracks = await getDisciplineTracks();
  const discipline = tracks.find((t) => t.slug === input.disciplineSlug) || tracks[0];
  const programme = input.programmeSlug
    ? await getProgrammeBySlug(input.programmeSlug)
    : null;
  const personas = getPersonasForMode(input.mode, programme);

  const updatedHistory: InterviewTurnItem[] = [
    ...input.history,
    {
      role: "candidate",
      personaName: "Candidate",
      text: input.candidateMessage.trim(),
    },
  ];

  const auth = await getAuthenticatedSupabaseUser();
  const turn = await generateInterviewTurn({
    allowAi: mayUseAi({ userId: auth?.user.id, mode: input.mode }),
    mode: input.mode,
    difficulty: input.difficulty,
    discipline,
    programme,
    personas,
    cvText: input.cvText,
    coverLetterText: input.coverLetterText,
    claims: input.claims,
    history: updatedHistory,
  });

  if (auth && !input.sessionId.startsWith("int-")) {
    const baseIdx = input.history.length;
    await auth.supabase.from("interview_turns").insert([
      {
        session_id: input.sessionId,
        user_id: auth.user.id,
        turn_index: baseIdx,
        speaker_role: "candidate",
        persona_name: "Candidate",
        content_text: input.candidateMessage.trim(),
      },
      {
        session_id: input.sessionId,
        user_id: auth.user.id,
        turn_index: baseIdx + 1,
        speaker_role: "interviewer",
        persona_name: turn.personaName,
        content_text: turn.reply,
        claim_ref_id: turn.claimRefId,
      },
    ]);
  }

  return NextResponse.json({
    reply: turn.reply,
    personaName: turn.personaName,
    claimRefId: turn.claimRefId,
    providerMode: turn.providerMode,
  });
}
