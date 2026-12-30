import { NextResponse } from "next/server";
import { getDisciplineTracks } from "@/lib/data/repository";
import { SEED_LEARNING_MODULES } from "@/lib/data/seed-data";

export async function GET() {
  const tracks = await getDisciplineTracks();
  const enriched = tracks.map((t) => {
    const modules = SEED_LEARNING_MODULES.filter(
      (m) => m.disciplineTrackSlug === t.slug
    );
    return {
      ...t,
      modulesCount: modules.length,
      lessonsCount: modules.reduce((sum, m) => sum + m.lessons.length, 0),
    };
  });

  return NextResponse.json({ tracks: enriched });
}
