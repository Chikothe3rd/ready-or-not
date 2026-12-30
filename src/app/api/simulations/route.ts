import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDisciplineTracks, getProgrammeBySlug } from "@/lib/data/repository";
import {
  getAuthenticatedSupabaseUser,
  PREVIEW_SIMULATIONS_COOKIE,
  readPreviewCookie,
  stageHrefForType,
  type StoredSimulationRun,
} from "@/lib/data/store";

const CreateSimSchema = z.object({
  kind: z.enum(["company_programme", "discipline_journey"]),
  programmeSlug: z.string().optional(),
  disciplineSlug: z.string().optional(),
});

export async function GET() {
  const sims = await readPreviewCookie<StoredSimulationRun[]>(
    PREVIEW_SIMULATIONS_COOKIE,
    []
  );
  return NextResponse.json({ simulations: sims });
}

export async function POST(req: NextRequest) {
  const raw = await req.json().catch(() => null);
  const parsed = CreateSimSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid simulation request" }, { status: 400 });
  }

  const { kind, programmeSlug, disciplineSlug } = parsed.data;
  let simRun: StoredSimulationRun | null = null;

  if (kind === "company_programme" && programmeSlug) {
    const programme = await getProgrammeBySlug(programmeSlug);
    if (!programme) {
      return NextResponse.json({ error: "Programme not found" }, { status: 404 });
    }
    simRun = {
      id: `sim-${Date.now()}`,
      templateSlug: `${programme.slug}-sim`,
      title: `${programme.organisation.name} — ${programme.title}`,
      kind: "company_programme",
      programmeSlug: programme.slug,
      status: "in_progress",
      startedAt: new Date().toISOString(),
      stages: programme.stages.map((s) => ({
        order: s.order,
        stageType: s.stageType,
        title: s.title,
        status: "ready",
        href: stageHrefForType(s.stageType, {
          programmeSlug: programme.slug,
          disciplineSlug: programme.eligibleDisciplineSlugs[0],
        }),
      })),
    };

    const auth = await getAuthenticatedSupabaseUser();
    if (auth) {
      const { data: tpl } = await auth.supabase
        .from("simulation_templates")
        .select("id, programme_id")
        .eq("slug", `${programme.slug}-sim`)
        .single();
      if (tpl) {
        const { data: run } = await auth.supabase
          .from("simulation_runs")
          .insert({
            user_id: auth.user.id,
            template_id: tpl.id,
            programme_id: tpl.programme_id,
            status: "in_progress",
          })
          .select("id")
          .single();
        if (run) simRun.id = run.id as string;
      }
    }
  } else if (kind === "discipline_journey" && disciplineSlug) {
    const tracks = await getDisciplineTracks();
    const track = tracks.find((t) => t.slug === disciplineSlug);
    if (!track) {
      return NextResponse.json({ error: "Discipline track not found" }, { status: 404 });
    }
    simRun = {
      id: `sim-${Date.now()}`,
      templateSlug: `${track.slug}-journey`,
      title: `${track.name} Career Readiness Journey`,
      kind: "discipline_journey",
      disciplineSlug: track.slug,
      status: "in_progress",
      startedAt: new Date().toISOString(),
      stages: track.recommendedStages.map((stageType, idx) => ({
        order: idx + 1,
        stageType,
        title: stageType
          .replaceAll("_", " ")
          .replace(/\b\w/g, (c) => c.toUpperCase()),
        status: "ready",
        href: stageHrefForType(stageType, { disciplineSlug: track.slug }),
      })),
    };
  }

  if (!simRun) {
    return NextResponse.json({ error: "Missing target slug" }, { status: 400 });
  }

  const existing = await readPreviewCookie<StoredSimulationRun[]>(
    PREVIEW_SIMULATIONS_COOKIE,
    []
  );
  const next = [simRun, ...existing].slice(0, 10);

  const res = NextResponse.json({ ok: true, simulation: simRun });
  res.cookies.set(PREVIEW_SIMULATIONS_COOKIE, JSON.stringify(next), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
