import React from "react";
import { AppShell } from "@/components/app-shell";
import { DashboardClient } from "@/components/dashboard-client";
import {
  getCurrentCandidateProfile,
  getDisciplineTracks,
  getLearningProgress,
  getProgrammes,
} from "@/lib/data/repository";

export default async function DashboardPage() {
  const [profile, tracks, programmes, progress] = await Promise.all([
    getCurrentCandidateProfile(),
    getDisciplineTracks(),
    getProgrammes(),
    getLearningProgress(),
  ]);

  return (
    <AppShell profile={profile}>
      <DashboardClient
        initialProfile={profile}
        tracks={tracks}
        programmes={programmes}
        progress={progress}
      />
    </AppShell>
  );
}
