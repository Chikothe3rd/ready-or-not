import React from "react";
import { AppShell } from "@/components/app-shell";
import { StudioClient } from "@/components/studio-client";
import {
  getCurrentCandidateProfile,
  getProgrammes,
} from "@/lib/data/repository";
import { getCandidateDocumentsSummary } from "@/lib/data/store";

export default async function StudioPage({
  searchParams,
}: {
  searchParams: Promise<{ programme?: string }>;
}) {
  const params = await searchParams;
  const [profile, programmes, documents] = await Promise.all([
    getCurrentCandidateProfile(),
    getProgrammes(),
    getCandidateDocumentsSummary(),
  ]);

  return (
    <AppShell profile={profile}>
      <div className="mb-8">
        <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#B45309]">
          Application Studio · Phase 2 Live
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-[-0.03em] text-[#0F172A]">
          CV Vault, Cover Letters & AI-Policy Gate
        </h1>
        <p className="mt-2 max-w-2xl text-[14px] text-[#475569]">
          Attach your CV, cover letter, transcripts, Grade 12 certificate, and NRC —
          strictly enforcing employer AI rules while grounding your AI Virtual
          Interviews.
        </p>
      </div>

      <StudioClient
        programmes={programmes}
        initialDocuments={documents}
        initialProgrammeSlug={params.programme}
        disciplineSlug={profile?.primaryDisciplineSlug || "software-engineering"}
      />
    </AppShell>
  );
}
