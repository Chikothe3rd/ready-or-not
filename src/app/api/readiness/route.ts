import { NextResponse } from "next/server";
import { getLearningProgress } from "@/lib/data/repository";
import { TOTAL_LEARNING_LESSONS_COUNT } from "@/lib/data/seed-data";
import {
  getCandidateAttemptsSummary,
  getCandidateDocumentsSummary,
  getCandidateInterviewsSummary,
} from "@/lib/data/store";

export async function GET() {
  const [docs, attempts, interviews, progress] = await Promise.all([
    getCandidateDocumentsSummary(),
    getCandidateAttemptsSummary(),
    getCandidateInterviewsSummary(),
    getLearningProgress(),
  ]);

  const avg = (vals: number[]) =>
    vals.length > 0 ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null;

  const aptScore = avg(
    attempts.filter((a) => a.category === "aptitude").map((a) => a.accuracyPct)
  );
  const sjtScore = avg(
    attempts.filter((a) => a.category === "psychometric_sjt").map((a) => a.accuracyPct)
  );
  const techScore = avg(
    attempts
      .filter((a) => a.category === "technical" || a.category === "essay")
      .map((a) => a.accuracyPct)
  );
  const interviewScore = avg(interviews.map((i) => i.overallScore));
  const docScore =
    docs.length > 0 ? Math.min(100, Math.round((docs.length / 4) * 100)) : null;
  const lessonsDone = Object.values(progress).filter((p) => p.completed).length;
  const consistencyScore =
    lessonsDone > 0
      ? Math.min(100, Math.round((lessonsDone / TOTAL_LEARNING_LESSONS_COUNT) * 100))
      : null;

  const pillars = [
    {
      key: "application",
      label: "Eligibility & Application Docs",
      weight: 15,
      score: docScore,
      href: "/studio",
      cta: "Upload CV & Docs",
    },
    {
      key: "aptitude",
      label: "Aptitude Speed & Accuracy",
      weight: 20,
      score: aptScore,
      href: "/train/aptitude",
      cta: "Run Aptitude Drill",
    },
    {
      key: "psychometric",
      label: "Psychometric & SJT Alignment",
      weight: 15,
      score: sjtScore,
      href: "/train/psychometric",
      cta: "Practice SJT Scenarios",
    },
    {
      key: "technical",
      label: "Technical Mastery",
      weight: 20,
      score: techScore,
      href: "/train/technical",
      cta: "Open Technical Centre",
    },
    {
      key: "interview",
      label: "Interview & Defence Rigour",
      weight: 20,
      score: interviewScore,
      href: "/train/interviews",
      cta: "Start AI Interview",
    },
    {
      key: "consistency",
      label: "Visual Learning & Consistency",
      weight: 10,
      score: consistencyScore,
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
  const coveragePct = completedWeight;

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

  const remediation7Day = pillars
    .filter((p) => p.score === null || p.score < 75)
    .slice(0, 3)
    .map((p) => ({
      title:
        p.score === null
          ? `Complete first ${p.label}`
          : `Raise ${p.label} from ${p.score}% toward 75%+`,
      href: p.href,
      cta: p.cta,
    }));

  return NextResponse.json({
    criScore,
    coveragePct,
    band,
    pillars,
    counts: {
      documents: docs.length,
      attempts: attempts.length,
      interviews: interviews.length,
      lessonsDone,
    },
    remediation7Day,
  });
}
