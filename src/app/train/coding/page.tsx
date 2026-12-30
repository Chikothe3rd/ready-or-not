import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { CodingPractice } from "@/components/coding-practice";
import { PageHeader } from "@/components/page-header";
import { getCurrentCandidateProfile } from "@/lib/data/repository";
import { getPracticeMap } from "@/lib/data/store";
import { CODING_TASKS } from "@/lib/practice/coding";

export const metadata: Metadata = { title: "Python tasks" };

export default async function CodingPage() {
  const [profile, practice] = await Promise.all([getCurrentCandidateProfile(), getPracticeMap()]);
  return (
    <AppShell profile={profile}>
      <PageHeader title="Python tasks" back={{ href: "/train", label: "Practice" }}>Write the function, then run the tests. Python runs in your browser, and the first run downloads about 10 MB.</PageHeader>
      <CodingPractice tasks={CODING_TASKS} results={practice.coding ?? {}} />
    </AppShell>
  );
}
