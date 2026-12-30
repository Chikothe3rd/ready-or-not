import { NextRequest, NextResponse } from "next/server";
import { ASSESSMENT_BANKS } from "@/lib/data/assessment-banks";

export async function GET(req: NextRequest) {
  const category = req.nextUrl.searchParams.get("category");
  const discipline = req.nextUrl.searchParams.get("discipline");

  const filtered = ASSESSMENT_BANKS.filter((b) => {
    if (category && b.category !== category) return false;
    if (discipline && b.disciplineSlug && b.disciplineSlug !== discipline) {
      return false;
    }
    return true;
  }).map((b) => ({
    slug: b.slug,
    title: b.title,
    category: b.category,
    domain: b.domain,
    disciplineSlug: b.disciplineSlug,
    programmeSlug: b.programmeSlug,
    difficultyTier: b.difficultyTier,
    timeLimitSeconds: b.timeLimitSeconds,
    itemCount: b.items.length,
    benchmarkPct: b.benchmarkPct,
    benchmarkLabel: b.benchmarkLabel,
    description: b.description,
  }));

  return NextResponse.json({ banks: filtered });
}
