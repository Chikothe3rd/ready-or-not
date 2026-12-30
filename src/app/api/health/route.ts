import { NextResponse } from "next/server";
import {
  getDataSourceMode,
  getDisciplineTracks,
  getProgrammes,
} from "@/lib/data/repository";
import { TOTAL_LEARNING_LESSONS_COUNT } from "@/lib/data/seed-data";
import { recordAppMetric } from "@/lib/metrics";

export async function GET() {
  const started = Date.now();
  const [programmes, tracks] = await Promise.all([
    getProgrammes(),
    getDisciplineTracks(),
  ]);

  const mode = getDataSourceMode();
  recordAppMetric("health_check", 1, { mode });
  recordAppMetric("health_check_latency_ms", Date.now() - started, { mode });

  return NextResponse.json({
    ok: true,
    app: "Ready or Not",
    mode,
    programmesCount: programmes.length,
    disciplineTracksCount: tracks.length,
    learningLessonsCount: TOTAL_LEARNING_LESSONS_COUNT,
    timestamp: new Date().toISOString(),
  });
}
