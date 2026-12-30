import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { VisualLessonViewer } from "@/components/visual-lesson-viewer";
import {
  getCurrentCandidateProfile,
  getDisciplineTracks,
  getLearningModulesByTrack,
  getLearningProgress,
} from "@/lib/data/repository";

export default async function LearnTrackPage({
  params,
}: {
  params: Promise<{ trackSlug: string }>;
}) {
  const { trackSlug } = await params;
  const [tracks, modules, profile, progress] = await Promise.all([
    getDisciplineTracks(),
    getLearningModulesByTrack(trackSlug),
    getCurrentCandidateProfile(),
    getLearningProgress(),
  ]);

  const track = tracks.find((t) => t.slug === trackSlug);
  if (!track) notFound();

  const lessons = modules.flatMap((m) => m.lessons);

  return (
    <AppShell profile={profile}>
      <Link
        href="/learn"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#64748B] hover:text-[#0F172A]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All learning tracks
      </Link>

      <div className="mb-8 mt-4">
        <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#15803D]">
          Visual Concept Lab
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-[-0.03em] text-[#0F172A]">
          {track.name}
        </h1>
        <p className="mt-2 max-w-2xl text-[14px] text-[#475569]">
          {track.description}
        </p>
      </div>

      <VisualLessonViewer lessons={lessons} initialProgress={progress} />
    </AppShell>
  );
}
