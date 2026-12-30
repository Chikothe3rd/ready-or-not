import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { SpeakingPractice } from "@/components/speaking-practice";
import { getCurrentCandidateProfile } from "@/lib/data/repository";
import { getPracticeMap } from "@/lib/data/store";
import { SPEAKING_SETS } from "@/lib/practice/speaking";

export const metadata: Metadata = { title: "Answer aloud" };

export default async function SpeakingPage({ searchParams }: { searchParams: Promise<{ set?: string }> }) {
  const [{ set }, profile, practice] = await Promise.all([searchParams, getCurrentCandidateProfile(), getPracticeMap()]);
  const field = profile?.primaryDisciplineSlug;
  // General sets first, then this person's field, then the rest.
  const rank = (d: string[]) => (d.length === 0 ? 0 : field && d.includes(field) ? 1 : 2);
  const sets = [...SPEAKING_SETS].sort((a, b) => rank(a.disciplines) - rank(b.disciplines));
  return (
    <AppShell profile={profile}>
      <PageHeader title="Answer aloud" back={{ href: "/train", label: "Practice" }}>Speak as if someone is across the table. Afterwards, check what a strong answer covers.</PageHeader>
      <SpeakingPractice sets={sets} results={practice.speaking ?? {}} initialSet={set} />
    </AppShell>
  );
}
