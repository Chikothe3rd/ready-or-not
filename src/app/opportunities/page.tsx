import React from "react";
import { AppShell } from "@/components/app-shell";
import { OpportunitiesExplorer } from "@/components/opportunities-explorer";
import {
  getCurrentCandidateProfile,
  getDisciplineTracks,
  getProgrammes,
} from "@/lib/data/repository";

export default async function OpportunitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ discipline?: string; flagship?: string }>;
}) {
  const params = await searchParams;
  const [programmes, tracks, profile] = await Promise.all([
    getProgrammes(),
    getDisciplineTracks(),
    getCurrentCandidateProfile(),
  ]);

  return (
    <AppShell profile={profile}>
      <div className="mb-8">
        <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#C26D2D]">
          Opportunity Intelligence
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-[-0.03em] text-[#0F172A]">
          Zambian Graduate Programmes
        </h1>
        <p className="mt-2 max-w-2xl text-[14px] text-[#475569]">
          Explore {programmes.length} employer recruitment blueprints — from banking,
          development finance, and mining AI to telecoms, audit, energy, and FMCG.
        </p>
      </div>

      <OpportunitiesExplorer
        programmes={programmes}
        tracks={tracks}
        initialDiscipline={params.discipline || "all"}
        initialFlagshipOnly={params.flagship === "true"}
        candidateDisciplineSlug={profile?.primaryDisciplineSlug}
      />
    </AppShell>
  );
}
