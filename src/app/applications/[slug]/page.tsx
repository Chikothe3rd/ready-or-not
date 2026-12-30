import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { ApplicationPlanView } from "@/components/application-plan";
import { PageHeader } from "@/components/page-header";
import { getCurrentCandidateProfile, getProgrammeBySlug } from "@/lib/data/repository";
import { getApplicationPlans, getCandidateDocumentsSummary } from "@/lib/data/store";
import { REQUIREMENT_DOCS } from "@/lib/journey";
import { todayInLusaka } from "@/lib/plan";

export const metadata: Metadata = { title: "Application plan" };

export default async function ApplicationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [programme, profile, plans, docs] = await Promise.all([getProgrammeBySlug(slug), getCurrentCandidateProfile(), getApplicationPlans(), getCandidateDocumentsSummary()]);
  if (!programme) notFound();
  const plan = plans.find((p) => p.programmeSlug === slug);
  if (!plan) redirect(`/opportunities/${slug}`);
  const types = docs.map((d) => d.documentType);
  const stored = programme.requirements.map((r) => r.code).filter((c) => (REQUIREMENT_DOCS[c] ?? []).some((d) => types.includes(d)));

  return (
    <AppShell profile={profile}>
      <PageHeader title={programme.organisation.name} back={{ href: "/applications", label: "Your applications" }}>{programme.title}</PageHeader>
      <ApplicationPlanView
        initial={plan}
        stored={stored}
        today={todayInLusaka()}
        requirements={programme.requirements}
        noAi={programme.aiWritingPolicy === "strictly_prohibited"}
        advert={programme.sources[0]?.url}
      />
    </AppShell>
  );
}
