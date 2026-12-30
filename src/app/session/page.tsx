import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { SessionRunner } from "@/components/session-runner";
import { getCurrentCandidateProfile } from "@/lib/data/repository";
import { getPracticeMap } from "@/lib/data/store";
import { daysBetween, todayInLusaka } from "@/lib/plan";
import { buildSession } from "@/lib/session";

export const metadata: Metadata = { title: "Today’s session" };

export default async function SessionPage({ searchParams }: { searchParams: Promise<{ again?: string }> }) {
  const [{ again }, profile, practice] = await Promise.all([searchParams, getCurrentCandidateProfile(), getPracticeMap()]);
  const today = todayInLusaka();
  const extra = Math.min(50, Math.max(0, Number.parseInt(again ?? "0", 10) || 0));
  const session = buildSession(profile?.primaryDisciplineSlug ?? "business-admin", practice, daysBetween("2026-01-01", today) + extra * 1000);
  return (
    <AppShell profile={profile}>
      <SessionRunner key={extra} session={session} today={today} round={extra} />
    </AppShell>
  );
}
