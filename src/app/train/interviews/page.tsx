import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { InterviewCentreClient } from "@/components/interview-centre-client";
import { PageHeader } from "@/components/page-header";
import { getCurrentCandidateProfile, getDisciplineTracks, getProgrammes } from "@/lib/data/repository";
import { getCandidateDocumentsSummary } from "@/lib/data/store";

export const metadata: Metadata = { title: "Mock interview" };

export default async function InterviewsPage({ searchParams }: { searchParams: Promise<{ mode?: string; programme?: string; discipline?: string }> }) {
  const [params, profile, tracks, programmes, docs] = await Promise.all([searchParams, getCurrentCandidateProfile(), getDisciplineTracks(), getProgrammes(), getCandidateDocumentsSummary()]);
  const wanted = params.discipline ?? profile?.primaryDisciplineSlug;
  return (
    <AppShell profile={profile}>
      <PageHeader title="Mock interview" back={{ href: "/train", label: "Practice" }}>Aim for five answers. Vague ones get a harder follow-up.</PageHeader>
      <InterviewCentreClient
        tracks={tracks}
        programmes={programmes}
        vaultDocs={docs}
        initialMode={params.mode}
        initialDisciplineSlug={tracks.find((t) => t.slug === wanted)?.slug ?? tracks[0].slug}
        initialProgrammeSlug={params.programme}
        signedIn={profile?.authMode === "supabase"}
      />
    </AppShell>
  );
}
