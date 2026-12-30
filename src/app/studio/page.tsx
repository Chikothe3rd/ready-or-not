import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { StudioClient } from "@/components/studio-client";
import { getCurrentCandidateProfile, getProgrammes } from "@/lib/data/repository";
import { getApplicationPlans, getCandidateDocumentsSummary } from "@/lib/data/store";

export const metadata: Metadata = { title: "Documents and drafts" };

export default async function StudioPage({ searchParams }: { searchParams: Promise<{ programme?: string }> }) {
  const [params, profile, programmes, documents, plans] = await Promise.all([searchParams, getCurrentCandidateProfile(), getProgrammes(), getCandidateDocumentsSummary(), getApplicationPlans()]);
  const wanted = params.programme ?? plans[0]?.programmeSlug;
  const planned = programmes.find((p) => p.slug === params.programme);
  return (
    <AppShell profile={profile}>
      <PageHeader title="Documents and drafts" back={planned && plans.some((p) => p.programmeSlug === planned.slug) ? { href: `/applications/${planned.slug}`, label: planned.organisation.name } : { href: "/applications", label: "Your applications" }} />
      <StudioClient
        programmes={programmes}
        initialDocuments={documents}
        initialProgrammeSlug={programmes.find((p) => p.slug === wanted)?.slug ?? programmes[0].slug}
        disciplineSlug={profile?.primaryDisciplineSlug ?? "business-admin"}
        signedIn={profile?.authMode === "supabase"}
      />
    </AppShell>
  );
}
