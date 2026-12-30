import React from "react";
import { AppShell } from "@/components/app-shell";
import { SimulationsClient } from "@/components/simulations-client";
import {
  getCurrentCandidateProfile,
  getDisciplineTracks,
  getProgrammes,
} from "@/lib/data/repository";
import {
  PREVIEW_SIMULATIONS_COOKIE,
  readPreviewCookie,
  type StoredSimulationRun,
} from "@/lib/data/store";

export default async function SimulationsPage() {
  const [profile, programmes, tracks, runs] = await Promise.all([
    getCurrentCandidateProfile(),
    getProgrammes(),
    getDisciplineTracks(),
    readPreviewCookie<StoredSimulationRun[]>(PREVIEW_SIMULATIONS_COOKIE, []),
  ]);

  return (
    <AppShell profile={profile}>
      <div className="mb-8">
        <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#C26D2D]">
          Simulation Orchestrator · Phase 4 Live
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-[-0.03em] text-[#0F172A]">
          End-to-End Simulations & Journeys
        </h1>
        <p className="mt-2 max-w-2xl text-[14px] text-[#475569]">
          Orchestrate full multi-stage pipelines linking Document Vault → Aptitude →
          Psychometric → Technical Assessment Centre → CV-Grounded AI Interview →
          Readiness Index.
        </p>
      </div>

      <SimulationsClient
        programmes={programmes}
        tracks={tracks}
        initialRuns={runs}
        defaultDisciplineSlug={profile?.primaryDisciplineSlug || "software-engineering"}
      />
    </AppShell>
  );
}
