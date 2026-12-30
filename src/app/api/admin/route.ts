import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedSupabaseUser } from "@/lib/data/store";

async function requireOwnerAdmin() {
  const auth = await getAuthenticatedSupabaseUser();
  if (!auth) return null;

  const { data: profile } = await auth.supabase
    .from("profiles")
    .select("role")
    .eq("id", auth.user.id)
    .single();

  if (profile?.role !== "admin") return null;
  return auth;
}

export async function GET() {
  const auth = await requireOwnerAdmin();
  if (!auth) {
    return NextResponse.json({ error: "Owner admin privileges required" }, { status: 403 });
  }

  const [programmes, tracks, audits, attempts, interviews] = await Promise.all([
    auth.supabase.from("programmes").select("id, slug, title, ai_writing_policy, status, is_flagship").order("is_flagship", { ascending: false }),
    auth.supabase.from("discipline_tracks").select("id, slug, name, is_active").order("sort_order"),
    auth.supabase.from("audit_events").select("*").order("created_at", { ascending: false }).limit(25),
    auth.supabase.from("assessment_attempts").select("id", { count: "exact", head: true }),
    auth.supabase.from("interview_sessions").select("id", { count: "exact", head: true }),
  ]);

  return NextResponse.json({
    programmes: programmes.data || [],
    tracks: tracks.data || [],
    auditEvents: audits.data || [],
    stats: {
      attemptsCount: attempts.count ?? 0,
      interviewsCount: interviews.count ?? 0,
    },
  });
}

const PolicyUpdateSchema = z.object({
  action: z.enum(["update_programme_policy", "toggle_track"]),
  id: z.string().uuid(),
  aiWritingPolicy: z.enum(["allowed", "feedback_only", "strictly_prohibited"]).optional(),
  status: z.enum(["open", "upcoming", "closed", "evergreen"]).optional(),
  isActive: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireOwnerAdmin();
  if (!auth) {
    return NextResponse.json({ error: "Owner admin privileges required" }, { status: 403 });
  }

  const raw = await req.json().catch(() => null);
  const parsed = PolicyUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid admin action payload" }, { status: 400 });
  }

  const input = parsed.data;
  if (input.action === "update_programme_policy") {
    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (input.aiWritingPolicy) patch.ai_writing_policy = input.aiWritingPolicy;
    if (input.status) patch.status = input.status;

    const { error } = await auth.supabase
      .from("programmes")
      .update(patch)
      .eq("id", input.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await auth.supabase.from("audit_events").insert({
      actor_user_id: auth.user.id,
      event_type: "programme_updated",
      entity_type: "programme",
      entity_id: input.id,
      metadata_json: patch,
    });
    return NextResponse.json({ ok: true });
  }

  if (input.action === "toggle_track" && typeof input.isActive === "boolean") {
    const { error } = await auth.supabase
      .from("discipline_tracks")
      .update({ is_active: input.isActive, updated_at: new Date().toISOString() })
      .eq("id", input.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await auth.supabase.from("audit_events").insert({
      actor_user_id: auth.user.id,
      event_type: "discipline_track_toggled",
      entity_type: "discipline_track",
      entity_id: input.id,
      metadata_json: { isActive: input.isActive },
    });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}
