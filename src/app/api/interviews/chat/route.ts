import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  generateInterviewTurn,
  getPersonasForMode,
  type ExtractedClaim,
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
  cvText: z.string().optional(),
  coverLetterText: z.string().optional(),
  statementText: z.string().optional(),
  claims: z.array(z.any()).default([]),
  history: z.array(
    z.object({
      role: z.enum(["interviewer", "candidate"]),
      personaName: z.string(),
      text: z.string(),
    })
  ),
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

  const turn = await generateInterviewTurn({
    mode: input.mode,
    difficulty: input.difficulty,
    discipline,
    programme,
    personas,
    cvText: input.cvText,
    coverLetterText: input.coverLetterText,
    statementText: input.statementText,
    claims: input.claims as ExtractedClaim[],
    history: updatedHistory,
  });

  const auth = await getAuthenticatedSupabaseUser();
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
