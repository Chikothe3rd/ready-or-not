import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { Flashcards } from "@/components/flashcards";
import { PageHeader } from "@/components/page-header";
import { getCurrentCandidateProfile } from "@/lib/data/repository";
import { getPracticeMap } from "@/lib/data/store";
import { DECKS } from "@/lib/practice/cards";

export const metadata: Metadata = { title: "Flashcards" };

export default async function CardsPage() {
  const [profile, practice] = await Promise.all([getCurrentCandidateProfile(), getPracticeMap()]);
  const field = profile?.primaryDisciplineSlug;
  const decks = [...DECKS].sort((a, b) => Number(b.disciplines.includes(field ?? "")) - Number(a.disciplines.includes(field ?? "")));
  return (
    <AppShell profile={profile}>
      <PageHeader title="Flashcards" back={{ href: "/train", label: "Practice" }} />
      <Flashcards decks={decks} results={practice.card ?? {}} />
    </AppShell>
  );
}
