import React from "react";
import { AppShell } from "@/components/app-shell";
import {
  ReadinessClient,
  type ReadinessPayload,
} from "@/components/readiness-client";
import {
  getCurrentCandidateProfile,
  getDisciplineTracks,
  getLearningProgress,
} from "@/lib/data/repository";
import { TOTAL_LEARNING_LESSONS_COUNT } from "@/lib/data/seed-data";
import {
  getCandidateAttemptsSummary,
  getCandidateDocumentsSummary,
  getCandidateInterviewsSummary,
} from "@/lib/data/store";

export default async function ReadinessPage() {
  const [profile, tracks, docs, attempts, interviews, progress] =
    await Promise.all([
      getCurrentCandidateProfile(),
      getDisciplineTracks(),
      getCandidateDocumentsSummary(),
      getCandidateAttemptsSummary(),
      getCandidateInterviewsSummary(),
      getLearningProgress(),
    ]);

  const activeTrack =
    tracks.find((t) => t.slug === profile?.primaryDisciplineSlug) || tracks[0];

  const avg = (vals: number[]) =>
    vals.length > 0 ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null;

  const pillars = [
    {
      key: "application",
      label: "Eligibility & Application Docs",
      weight: 15,
      score: docs.length > 0 ? Math.min(100, Math.round((docs.length / 4) * 100)) : null,
      href: "/studio",
      cta: "Upload CV & Docs",
    },
    {
      key: "aptitude",
      label: "Aptitude Speed & Accuracy",
      weight: 20,
      score: avg(attempts.filter((a) => a.category === "aptitude").map((a) => a.accuracyPct)),
      href: "/train/aptitude",
      cta: "Run Aptitude Drill",
    },
    {
      key: "psychometric",
      label: "Psychometric & SJT Alignment",
      weight: 15,
      score: avg(attempts.filter((a) => a.category === "psychometric_sjt").map((a) => a.accuracyPct)),
      href: "/train/psychometric",
      cta: "Practice SJT Scenarios",
    },
    {
      key: "technical",
      label: "Technical Mastery",
      weight: 20,
      score: avg(
        attempts
          .filter((a) => a.category === "technical" || a.category === "essay")
          .map((a) => a.accuracyPct)
      ),
      href: "/train/technical",
      cta: "Open Technical Centre",
    },
    {
      key: "interview",
      label: "Interview & Defence Rigour",
      weight: 20,
      score: avg(interviews.map((i) => i.overallScore)),
      href: "/train/interviews",
      cta: "Start AI Interview",
    },
    {
      key: "consistency",
      label: "Visual Learning & Consistency",
      weight: 10,
      score:
        Object.values(progress).filter((p) => p.completed).length > 0
          ? Math.min(
              100,
              Math.round(
                (Object.values(progress).filter((p) => p.completed).length /
                  TOTAL_LEARNING_LESSONS_COUNT) *
                  100
              )
            )
          : null,
      href: "/learn",
      cta: "Complete Visual Lesson",
    },
  ];

  const completedWeight = pillars
    .filter((p) => p.score !== null)
    .reduce((sum, p) => sum + p.weight, 0);
  const weightedSum = pillars
    .filter((p) => p.score !== null)
    .reduce((sum, p) => sum + (p.score! * p.weight) / 100, 0);
  const criScore =
    completedWeight > 0 ? Math.round((weightedSum / completedWeight) * 100) : 0;

  const band =
    completedWeight === 0
      ? "Pending Data"
      : criScore >= 85
        ? "Interview-Ready"
        : criScore >= 70
          ? "Competitive"
          : criScore >= 50
            ? "Building Readiness"
            : "Not Yet Ready";

  const payload: ReadinessPayload = {
    criScore,
    coveragePct: completedWeight,
    band,
    pillars,
    counts: {
      documents: docs.length,
      attempts: attempts.length,
      interviews: interviews.length,
      lessonsDone: Object.values(progress).filter((p) => p.completed).length,
    },
    remediation7Day: pillars
      .filter((p) => p.score === null || p.score < 75)
      .slice(0, 3)
      .map((p) => ({
        title:
          p.score === null
            ? `Complete first ${p.label}`
            : `Raise ${p.label} from ${p.score}% toward 75%+`,
        href: p.href,
        cta: p.cta,
      })),
  };

  return (
    <AppShell profile={profile}>
      <div className="mb-8">
        <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#15803D]">
          Career Readiness Engine · Phase 6 Live
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-[-0.03em] text-[#0F172A]">
          Career Readiness Index (CRI)
        </h1>
        <p className="mt-2 max-w-2xl text-[14px] text-[#475569]">
          Live 0–100 score combining documents, aptitude, psychometrics, technical
          mastery, CV-grounded AI interviews, and visual learning progress.
        </p>
      </div>

      <ReadinessClient
        data={payload}
        disciplineName={activeTrack?.name || "Graduate Track"}
      />
    </AppShell>
  );
}
