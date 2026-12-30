import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { InterviewCentreClient } from "@/components/interview-centre-client";
import {
  getCurrentCandidateProfile,
  getDisciplineTracks,
  getProgrammes,
} from "@/lib/data/repository";
import { getCandidateDocumentsSummary } from "@/lib/data/store";

export default async function InterviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; programme?: string; discipline?: string }>;
}) {
  const params = await searchParams;
  const [profile, tracks, programmes, docs] = await Promise.all([
    getCurrentCandidateProfile(),
    getDisciplineTracks(),
    getProgrammes(),
    getCandidateDocumentsSummary(),
  ]);

  return (
    <AppShell profile={profile}>
      <Link
        href="/train"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#64748B] hover:text-[#0F172A]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Train Hub
      </Link>
      <div className="mb-8 mt-3">
        <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#C26D2D]">
          AI Virtual Interview Centre · Phase 5 Live
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-[-0.03em] text-[#0F172A]">
          CV-Grounded Interviews & Statement Defence
        </h1>
        <p className="mt-2 max-w-2xl text-[14px] text-[#475569]">
          Attach your CV, cover letter, or KoBold personal statement so the interviewer
          challenges your real decisions and grades your responses across 5 anchored
          rubric axes.
        </p>
      </div>

      <InterviewCentreClient
        tracks={tracks}
        programmes={programmes}
        vaultDocs={docs}
        initialMode={params.mode}
        initialDisciplineSlug={
          params.discipline || profile?.primaryDisciplineSlug || "software-engineering"
        }
        initialProgrammeSlug={params.programme}
      />
    </AppShell>
  );
}
