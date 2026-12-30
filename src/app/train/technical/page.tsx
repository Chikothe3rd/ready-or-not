import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { AssessmentRunner } from "@/components/assessment-runner";
import { ASSESSMENT_BANKS } from "@/lib/data/assessment-banks";
import { getCurrentCandidateProfile } from "@/lib/data/repository";

export default async function TechnicalCentrePage({
  searchParams,
}: {
  searchParams: Promise<{ discipline?: string }>;
}) {
  const params = await searchParams;
  const profile = await getCurrentCandidateProfile();
  const preferredDiscipline =
    params.discipline || profile?.primaryDisciplineSlug || "software-engineering";

  const banks = ASSESSMENT_BANKS.filter(
    (b) => b.category === "technical" || b.category === "essay"
  ).map((b) => ({
    slug: b.slug,
    title: b.title,
    category: b.category,
    domain: b.domain,
    disciplineSlug: b.disciplineSlug,
    difficultyTier: b.difficultyTier,
    timeLimitSeconds: b.timeLimitSeconds,
    itemCount: b.items.length,
    benchmarkPct: b.benchmarkPct,
    benchmarkLabel: b.benchmarkLabel,
    description: b.description,
  }));

  const highlighted = banks.find((b) => b.disciplineSlug === preferredDiscipline)?.slug;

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
          Technical Assessment Centre · Phase 4 Live
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-[-0.03em] text-[#0F172A]">
          Discipline Technical Tracks & Essays
        </h1>
        <p className="mt-2 max-w-2xl text-[14px] text-[#475569]">
          Test domain mastery across all 7 graduate fields (Business Admin, IT, Software
          Engineering, Marketing, Economics, Banking & Finance, Mining/AI) plus Access
          Bank timed essay practice.
        </p>
      </div>
      <AssessmentRunner banks={banks} initialBankSlug={highlighted} />
    </AppShell>
  );
}
