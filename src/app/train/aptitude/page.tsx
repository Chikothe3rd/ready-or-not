import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { AssessmentRunner } from "@/components/assessment-runner";
import { PageHeader } from "@/components/page-header";
import { bankCards } from "@/lib/data/assessment-banks";
import { getCurrentCandidateProfile } from "@/lib/data/repository";

export const metadata: Metadata = { title: "Aptitude tests" };

export default async function AptitudePage({ searchParams }: { searchParams: Promise<{ bank?: string; discipline?: string }> }) {
  const [params, profile] = await Promise.all([searchParams, getCurrentCandidateProfile()]);
  const banks = bankCards(["aptitude"]);
  const field = params.discipline ?? profile?.primaryDisciplineSlug;
  const highlight = params.bank ?? (banks.find((b) => b.disciplineSlug === field) ?? banks[0]).slug;
  return (
    <AppShell profile={profile}>
      <PageHeader title="Aptitude tests" back={{ href: "/train", label: "Practice" }}>Find somewhere quiet, with paper and a calculator. The clock starts when you do.</PageHeader>
      <AssessmentRunner banks={banks} highlight={highlight} />
    </AppShell>
  );
}
