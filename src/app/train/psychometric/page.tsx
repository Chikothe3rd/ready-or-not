import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { AssessmentRunner } from "@/components/assessment-runner";
import { PageHeader } from "@/components/page-header";
import { bankCards } from "@/lib/data/assessment-banks";
import { getCurrentCandidateProfile } from "@/lib/data/repository";

export const metadata: Metadata = { title: "Workplace judgement" };

export default async function JudgementPage({ searchParams }: { searchParams: Promise<{ bank?: string; discipline?: string }> }) {
  const [params, profile] = await Promise.all([searchParams, getCurrentCandidateProfile()]);
  const banks = bankCards(["psychometric_sjt"]);
  const field = params.discipline ?? profile?.primaryDisciplineSlug;
  const highlight = params.bank ?? (banks.find((b) => b.disciplineSlug === field) ?? banks[0]).slug;
  return (
    <AppShell profile={profile}>
      <PageHeader title="Workplace judgement" back={{ href: "/train", label: "Practice" }}>Read what happened, then mark the best and the worst response.</PageHeader>
      <AssessmentRunner banks={banks} highlight={highlight} />
    </AppShell>
  );
}
