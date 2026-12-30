import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import {
  getCurrentCandidateProfile,
  getDisciplineTracks,
  getLearningProgress,
} from "@/lib/data/repository";
import { SEED_LEARNING_MODULES } from "@/lib/data/seed-data";

export default async function LearnDirectoryPage() {
  const [tracks, profile, progress] = await Promise.all([
    getDisciplineTracks(),
    getCurrentCandidateProfile(),
    getLearningProgress(),
  ]);

  return (
    <AppShell profile={profile}>
      <div className="mb-8">
        <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#15803D]">
          Visual Concept Learning Lab
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-[-0.03em] text-[#0F172A]">
          Learn the fundamentals visually
        </h1>
        <p className="mt-2 max-w-2xl text-[14px] text-[#475569]">
          Interactive flow diagrams, layered architectures, comparison matrices, and
          formulas built for every discipline — complete with instant concept checks.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {tracks.map((track) => {
          const modules = SEED_LEARNING_MODULES.filter(
            (m) => m.disciplineTrackSlug === track.slug
          );
          const lessons = modules.flatMap((m) => m.lessons);
          const done = lessons.filter((l) => progress[l.slug]?.completed).length;
          const pct = lessons.length > 0 ? Math.round((done / lessons.length) * 100) : 0;
          const isPrimary = profile?.primaryDisciplineSlug === track.slug;

          return (
            <Link
              key={track.slug}
              href={`/learn/${track.slug}`}
              className="card-minimal group flex flex-col justify-between p-6 transition-all hover:border-[#0F172A]/35"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-white"
                    style={{ backgroundColor: track.accentColor }}
                  >
                    <BookOpen className="h-5 w-5" />
                  </div>
                  {isPrimary && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F0FDF4] px-2.5 py-0.5 text-[10px] font-medium text-[#15803D]">
                      <CheckCircle2 className="h-3 w-3" />
                      Your track
                    </span>
                  )}
                </div>

                <h2 className="mt-4 text-[17px] font-semibold text-[#0F172A] group-hover:text-[#C26D2D]">
                  {track.name}
                </h2>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#64748B]">
                  {track.description}
                </p>
              </div>

              <div className="mt-6 border-t border-[#E7E5E4] pt-4">
                <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] text-[#64748B]">
                  <span>{lessons.length} visual lessons</span>
                  <span>{pct}% complete</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E7E5E4]">
                  <div
                    className="h-full rounded-full bg-[#15803D] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-[13px] font-medium text-[#0F172A] group-hover:text-[#C26D2D]">
                  Start learning
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </AppShell>
  );
}
