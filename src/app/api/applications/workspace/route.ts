import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getProgrammeBySlug } from "@/lib/data/repository";
import { getAuthenticatedSupabaseUser } from "@/lib/data/store";

const SaveDraftSchema = z.object({
  programmeSlug: z.string().min(2),
  draftType: z.enum(["cover_letter", "personal_statement", "essay"]),
  contentText: z.string().max(20000),
  attestationAccepted: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  const raw = await req.json().catch(() => null);
  const parsed = SaveDraftSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid draft payload" }, { status: 400 });
  }

  const { programmeSlug, draftType, contentText, attestationAccepted } = parsed.data;
  const programme = await getProgrammeBySlug(programmeSlug);
  if (!programme) {
    return NextResponse.json({ error: "Programme not found" }, { status: 404 });
  }

  const wordCount = contentText.trim()
    ? contentText.trim().split(/\s+/).length
    : 0;

  if (
    programme.slug === "kobold-metals-2027-internship" &&
    draftType === "personal_statement" &&
    wordCount > 1000
  ) {
    return NextResponse.json(
      { error: "KoBold Metals personal statements are capped at 1,000 words." },
      { status: 400 }
    );
  }

  const auth = await getAuthenticatedSupabaseUser();
  if (auth) {
    const { data: progRow } = await auth.supabase
      .from("programmes")
      .select("id")
      .eq("slug", programmeSlug)
      .single();

    if (progRow) {
      const { data: workspace } = await auth.supabase
        .from("application_workspaces")
        .upsert(
          {
            user_id: auth.user.id,
            programme_id: progRow.id,
            ai_policy_snapshot: programme.aiWritingPolicy,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id,programme_id" }
        )
        .select("id")
        .single();

      if (workspace) {
        const { data: prevDrafts } = await auth.supabase
          .from("application_drafts")
          .select("version")
          .eq("workspace_id", workspace.id)
          .order("version", { ascending: false })
          .limit(1);

        const nextVersion = ((prevDrafts?.[0]?.version as number) || 0) + 1;

        await auth.supabase.from("application_drafts").insert({
          workspace_id: workspace.id,
          user_id: auth.user.id,
          draft_type: draftType,
          version: nextVersion,
          content_text: contentText,
          word_count: wordCount,
          is_active: true,
        });

        if (attestationAccepted) {
          await auth.supabase.from("integrity_attestations").insert({
            workspace_id: workspace.id,
            user_id: auth.user.id,
            policy_version: "1.0",
            statement_text:
              "I confirm this personal statement is entirely my own work, written without generative AI formulating, drafting, or refining the content.",
          });
          await auth.supabase.from("audit_events").insert({
            actor_user_id: auth.user.id,
            event_type: "attestation_signed",
            entity_type: "application_workspace",
            entity_id: workspace.id,
            metadata_json: { programmeSlug, wordCount },
          });
        }

        return NextResponse.json({
          ok: true,
          mode: "supabase",
          version: nextVersion,
          wordCount,
          attestationAccepted: Boolean(attestationAccepted),
        });
      }
    }
  }

  return NextResponse.json({
    ok: true,
    mode: "preview",
    version: 1,
    wordCount,
    attestationAccepted: Boolean(attestationAccepted),
  });
}
