import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { StartForm } from "@/components/start-form";
import { getCurrentCandidateProfile, getDisciplineTracks, getProgrammes } from "@/lib/data/repository";

export const metadata: Metadata = { title: "Get started" };

export default async function StartPage() {
  const [profile, tracks, programmes] = await Promise.all([getCurrentCandidateProfile(), getDisciplineTracks(), getProgrammes()]);
  return (
    <AppShell profile={profile}>
      <PageHeader title="Two questions, then you can practice" />
      <StartForm
        initialField={profile?.primaryDisciplineSlug}
        tracks={tracks.map((t) => ({ slug: t.slug, name: t.name }))}
        programmes={programmes.map((p) => ({ slug: p.slug, name: p.organisation.name, title: p.title, fields: p.eligibleDisciplineSlugs, closesOn: p.closesAt?.slice(0, 10) ?? null }))}
      />
    </AppShell>
  );
}
