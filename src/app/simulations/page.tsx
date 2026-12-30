import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { SimulationsClient } from "@/components/simulations-client";
import { getCurrentCandidateProfile, getDisciplineTracks, getProgrammes } from "@/lib/data/repository";
import { getApplicationPlans, getSimulations } from "@/lib/data/store";

export const metadata: Metadata = { title: "Full practice run" };

export default async function SimulationsPage() {
  const [profile, programmes, tracks, runs, plans] = await Promise.all([getCurrentCandidateProfile(), getProgrammes(), getDisciplineTracks(), getSimulations(), getApplicationPlans()]);
  return (
    <AppShell profile={profile}>
      <PageHeader title="Full practice run" back={{ href: "/train", label: "Practice" }}>Go through every step of one process. Only results from after you start will count.</PageHeader>
      <SimulationsClient
        initialRuns={runs}
        preferred={plans[0]?.programmeSlug ?? `track:${profile?.primaryDisciplineSlug ?? "business-admin"}`}
        programmes={programmes.map((p) => ({ slug: p.slug, name: p.organisation.name }))}
        tracks={tracks.map((t) => ({ slug: t.slug, name: t.name }))}
      />
    </AppShell>
  );
}
