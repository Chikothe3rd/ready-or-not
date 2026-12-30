import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { StartForm } from "@/components/start-form";
import { getCurrentCandidateProfile, getDisciplineTracks, getProgrammes } from "@/lib/data/repository";
import { getApplicationPlans, getCandidateDocumentsSummary } from "@/lib/data/store";
import { REQUIREMENT_DOCS } from "@/lib/journey";
import { todayInLusaka } from "@/lib/plan";
import { starterCheck } from "@/lib/starter-check";

export const metadata: Metadata = { title: "Get started" };

export default async function StartPage() {
  const [profile, tracks, programmes, plans, docs] = await Promise.all([
    getCurrentCandidateProfile(), getDisciplineTracks(), getProgrammes(), getApplicationPlans(), getCandidateDocumentsSummary(),
  ]);
  const types = docs.map((d) => d.documentType);
  const today = todayInLusaka();
  return (
    <AppShell profile={profile}>
      <StartForm
        returning={Boolean(profile?.onboarded)}
        initialName={profile && profile.fullName !== "Graduate" ? profile.fullName : ""}
        initialField={profile?.onboarded || profile?.authMode === "supabase" ? profile.primaryDisciplineSlug : ""}
        today={today}
        tracks={tracks.map((t) => ({ slug: t.slug, name: t.name, check: starterCheck(t.slug) }))}
        programmes={programmes
          .filter((p) => !p.closesAt || p.closesAt.slice(0, 10) >= today)
          .map((p) => ({
            slug: p.slug,
            name: p.organisation.name,
            title: p.title,
            fields: p.eligibleDisciplineSlugs,
            closesOn: p.closesAt?.slice(0, 10) ?? null,
            papers: p.requirements.map((r) => ({
              code: r.code,
              label: r.label,
              stored: (REQUIREMENT_DOCS[r.code] ?? []).some((d) => types.includes(d)),
            })),
            ticked: plans.find((x) => x.programmeSlug === p.slug)?.ticked ?? [],
          }))}
      />
    </AppShell>
  );
}
