import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { START_WITH } from "@/lib/onboarding";
import { getCurrentCandidateProfile } from "@/lib/data/repository";
import {
  isSupabaseConfigured,
  PREVIEW_PROFILE_COOKIE,
} from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const ProfileUpdateSchema = z.object({
  fullName: z.string().min(1).max(120).optional(),
  email: z.string().email().optional(),
  universityName: z.string().max(160).optional(),
  degreeField: z.string().max(160).optional(),
  graduationYear: z.number().int().min(2000).max(2035).optional(),
  primaryDisciplineSlug: z.string().min(2).max(80).optional(),
  backgroundSummary: z.string().max(1000).optional(),
  onboarded: z.literal(true).optional(),
  startWith: z.enum(START_WITH).nullable().optional(),
});

export async function GET() {
  const profile = await getCurrentCandidateProfile();
  return NextResponse.json({ profile });
}

export async function PATCH(req: NextRequest) {
  const raw = await req.json().catch(() => null);
  if (!raw || typeof raw !== "object") {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  // Strictly block any client attempt to alter role
  if ("role" in raw) {
    return NextResponse.json(
      { error: "Role cannot be modified via profile endpoint" },
      { status: 403 }
    );
  }

  const parsed = ProfileUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const input = parsed.data;

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        let disciplineId: string | undefined;
        if (input.primaryDisciplineSlug) {
          const { data: track } = await supabase
            .from("discipline_tracks")
            .select("id")
            .eq("slug", input.primaryDisciplineSlug)
            .single();
          if (track) disciplineId = track.id as string;
        }

        const updatePayload: Record<string, unknown> = {
          updated_at: new Date().toISOString(),
        };
        if (input.fullName !== undefined) updatePayload.full_name = input.fullName;
        if (input.universityName !== undefined)
          updatePayload.university_name = input.universityName;
        if (input.degreeField !== undefined)
          updatePayload.degree_field = input.degreeField;
        if (input.graduationYear !== undefined)
          updatePayload.graduation_year = input.graduationYear;
        if (input.backgroundSummary !== undefined)
          updatePayload.background_summary = input.backgroundSummary;
        if (disciplineId) updatePayload.primary_discipline_id = disciplineId;

        const { error } = await supabase
          .from("profiles")
          .update(updatePayload)
          .eq("id", user.id);

        if (error) {
          return NextResponse.json({ error: error.message }, { status: 500 });
        }
        // Setup choices live with the sign-in record, so they follow the person to any device.
        if (input.onboarded || input.startWith !== undefined) {
          const { error: metaError } = await supabase.auth.updateUser({
            data: {
              ...(input.onboarded ? { onboarded: true } : {}),
              ...(input.startWith !== undefined ? { start_with: input.startWith } : {}),
            },
          });
          if (metaError) return NextResponse.json({ error: metaError.message }, { status: 500 });
        }
        const profile = await getCurrentCandidateProfile();
        return NextResponse.json({ profile });
      }
    }
  }

  // Preview cookie fallback (when Supabase is pending project slot)
  const cookieStore = await cookies();
  const existingRaw = cookieStore.get(PREVIEW_PROFILE_COOKIE)?.value;
  let existing: Record<string, unknown> = {};
  if (existingRaw) {
    try {
      existing = JSON.parse(existingRaw) as Record<string, unknown>;
    } catch {
      existing = {};
    }
  }

  const nextProfile = {
    id: (existing.id as string) || "preview-candidate",
    fullName: input.fullName ?? (existing.fullName as string) ?? "Graduate",
    email: input.email ?? (existing.email as string) ?? "candidate@preview.readyornot.zm",
    role: "candidate" as const,
    countryCode: "ZM",
    universityName:
      input.universityName ?? (existing.universityName as string) ?? "",
    degreeField: input.degreeField ?? (existing.degreeField as string) ?? "",
    graduationYear: input.graduationYear ?? (existing.graduationYear as number) ?? 2026,
    primaryDisciplineSlug:
      input.primaryDisciplineSlug ??
      (existing.primaryDisciplineSlug as string) ??
      "software-engineering",
    backgroundSummary:
      input.backgroundSummary ?? (existing.backgroundSummary as string) ?? "",
    authMode: "preview" as const,
    onboarded: input.onboarded ?? existing.onboarded === true,
    startWith: input.startWith !== undefined ? input.startWith : ((existing.startWith as string | null) ?? null),
  };

  const res = NextResponse.json({ profile: nextProfile });
  res.cookies.set(PREVIEW_PROFILE_COOKIE, JSON.stringify(nextProfile), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
