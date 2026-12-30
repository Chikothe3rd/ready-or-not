import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDisciplineTracks, getProgrammeBySlug } from "@/lib/data/repository";
import {
  fitCookie,
  getAuthenticatedSupabaseUser,
  getSimulations,
  GUEST_COOKIE_OPTIONS,
  PREVIEW_SIMULATIONS_COOKIE,
  readPreviewCookie,
  type SimulationRef,
} from "@/lib/data/store";

const Schema = z.object({
  kind: z.enum(["company_programme", "discipline_journey"]),
  slug: z.string().min(2).max(80),
});

export async function GET() {
  return NextResponse.json({ simulations: await getSimulations() });
}

export async function POST(req: NextRequest) {
  const parsed = Schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid practice run" }, { status: 400 });
  }
  const { kind, slug } = parsed.data;
  const found =
    kind === "company_programme"
      ? await getProgrammeBySlug(slug)
      : (await getDisciplineTracks()).find((t) => t.slug === slug);
  if (!found) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const ref: SimulationRef = { id: `run-${Date.now()}`, kind, slug, startedAt: new Date().toISOString() };

  const auth = await getAuthenticatedSupabaseUser();
  if (auth) {
    const { data: template } = await auth.supabase
      .from("simulation_templates")
      .select("id, programme_id, discipline_track_id")
      .eq("slug", kind === "company_programme" ? `${slug}-sim` : `${slug}-journey`)
      .single();
    const { data: run, error } = template
      ? await auth.supabase
          .from("simulation_runs")
          .insert({
            user_id: auth.user.id,
            template_id: template.id,
            programme_id: template.programme_id,
            discipline_track_id: template.discipline_track_id,
          })
          .select("id, started_at")
          .single()
      : { data: null, error: true };
    if (error || !run) return NextResponse.json({ error: "Could not start. Try again." }, { status: 500 });
    ref.id = run.id as string;
    ref.startedAt = new Date(run.started_at as string).toISOString();
    return NextResponse.json({ simulation: (await getSimulations([ref]))[0] });
  }

  const existing = await readPreviewCookie<SimulationRef[]>(PREVIEW_SIMULATIONS_COOKIE, []);
  const res = NextResponse.json({ simulation: (await getSimulations([ref]))[0] });
  res.cookies.set(PREVIEW_SIMULATIONS_COOKIE, fitCookie([ref, ...existing].slice(0, 10)), GUEST_COOKIE_OPTIONS);
  return res;
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id") ?? "";
  const auth = await getAuthenticatedSupabaseUser();
  if (auth) {
    await auth.supabase
      .from("simulation_runs")
      .update({ status: "abandoned" })
      .eq("id", id)
      .eq("user_id", auth.user.id);
    return NextResponse.json({ ok: true });
  }
  const existing = await readPreviewCookie<SimulationRef[]>(PREVIEW_SIMULATIONS_COOKIE, []);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(PREVIEW_SIMULATIONS_COOKIE, JSON.stringify(existing.filter((r) => r.id !== id)), GUEST_COOKIE_OPTIONS);
  return res;
}
