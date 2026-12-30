import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { VisualLessonViewer } from "@/components/visual-lesson-viewer";
import { getCurrentCandidateProfile, getDisciplineTracks, getLearningModulesByTrack, getLearningProgress } from "@/lib/data/repository";

export const metadata: Metadata = { title: "Lessons" };

export default async function LearnTrackPage({ params }: { params: Promise<{ trackSlug: string }> }) {
  const { trackSlug } = await params;
  const [tracks, modules, profile, progress] = await Promise.all([getDisciplineTracks(), getLearningModulesByTrack(trackSlug), getCurrentCandidateProfile(), getLearningProgress()]);
  const track = tracks.find((t) => t.slug === trackSlug);
  if (!track) notFound();
  return (
    <AppShell profile={profile}>
      <PageHeader title={track.name} back={{ href: "/learn", label: "All lessons" }} />
      <VisualLessonViewer lessons={modules.flatMap((m) => m.lessons)} initialProgress={progress} />
    </AppShell>
  );
}
