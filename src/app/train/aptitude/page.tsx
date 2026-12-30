import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { AssessmentRunner } from "@/components/assessment-runner";
import { ASSESSMENT_BANKS } from "@/lib/data/assessment-banks";
import { getCurrentCandidateProfile } from "@/lib/data/repository";

export default async function AptitudePage({
  searchParams,
}: {
  searchParams: Promise<{ bank?: string }>;
}) {
  const params = await searchParams;
  const profile = await getCurrentCandidateProfile();

  const banks = ASSESSMENT_BANKS.filter((b) => b.category === "aptitude").map((b) => ({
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
          Aptitude Academy · Phase 3 Live
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-[-0.03em] text-[#0F172A]">
          Timed Aptitude Reasoning
        </h1>
        <p className="mt-2 max-w-2xl text-[14px] text-[#475569]">
          Answer keys remain hidden until server grading completes. Track both accuracy
          and pace per question against Zambian shortlisting bars.
        </p>
      </div>
      <AssessmentRunner banks={banks} initialBankSlug={params.bank} />
    </AppShell>
  );
}
