import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { OpportunitiesExplorer } from "@/components/opportunities-explorer";
import { PageHeader } from "@/components/page-header";
import { getCurrentCandidateProfile, getDisciplineTracks, getProgrammes } from "@/lib/data/repository";
import { getApplicationPlans } from "@/lib/data/store";
import { todayInLusaka } from "@/lib/plan";

export const metadata: Metadata = { title: "Graduate jobs in Zambia" };

export default async function OpportunitiesPage({ searchParams }: { searchParams: Promise<{ discipline?: string }> }) {
  const [params, programmes, tracks, profile, plans] = await Promise.all([
    searchParams, getProgrammes(), getDisciplineTracks(), getCurrentCandidateProfile(), getApplicationPlans(),
  ]);
  const wanted = params.discipline ?? profile?.primaryDisciplineSlug ?? "all";
  return (
    <AppShell profile={profile}>
      <PageHeader title="Graduate jobs">Open one to see what it asks for and start your plan.</PageHeader>
      <OpportunitiesExplorer
        programmes={programmes}
        tracks={tracks}
        today={todayInLusaka()}
        planned={plans.map((p) => p.programmeSlug)}
        initialDiscipline={tracks.some((t) => t.slug === wanted) ? wanted : "all"}
      />
    </AppShell>
  );
}
