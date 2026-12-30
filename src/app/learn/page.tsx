import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { getCurrentCandidateProfile, getDisciplineTracks, getLearningProgress } from "@/lib/data/repository";
import { SEED_LEARNING_MODULES } from "@/lib/data/seed-data";

export const metadata: Metadata = { title: "Short lessons" };

export default async function LearnPage() {
  const [tracks, profile, progress] = await Promise.all([getDisciplineTracks(), getCurrentCandidateProfile(), getLearningProgress()]);
  const own = profile?.primaryDisciplineSlug;
  const ordered = [...tracks].sort((a, b) => Number(b.slug === own) - Number(a.slug === own));
  return (
    <AppShell profile={profile}>
      <PageHeader title="Short lessons" back={{ href: "/train", label: "Practice" }}>One idea, one picture and one question each.</PageHeader>
      <ul className="divide-y divide-line border-y border-line">
        {ordered.map((t) => {
          const lessons = SEED_LEARNING_MODULES.filter((m) => m.disciplineTrackSlug === t.slug).flatMap((m) => m.lessons);
          const done = lessons.filter((l) => progress[l.slug]?.completed).length;
          return (
            <li key={t.slug}>
              <Link href={`/learn/${t.slug}`} className="flex items-center gap-4 py-4 hover:bg-soft sm:px-3">
                <span className="flex-1"><strong className="block text-[17px]">{t.name}{t.slug === own && <span className="ml-2 text-[14px] font-semibold text-brand">Your field</span>}</strong>
                  <span className="text-[15px] text-muted">{lessons.map((l) => l.title).join(", ")}</span></span>
                <span className="shrink-0 text-[14px] text-muted">{done} of {lessons.length}</span>
                <ChevronRight className="h-5 w-5 shrink-0 text-muted" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
    </AppShell>
  );
}
