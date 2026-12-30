"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  FileText,
  Gauge,
  MessageSquare,
  Target,
} from "lucide-react";
import type {
  CandidateProfile,
  DisciplineTrack,
  LessonProgressMap,
  Programme,
} from "@/lib/types";
import { SEED_LEARNING_MODULES } from "@/lib/data/seed-data";

export function DashboardClient({
  initialProfile,
  tracks,
  programmes,
  progress,
}: {
  initialProfile: CandidateProfile | null;
  tracks: DisciplineTrack[];
  programmes: Programme[];
  progress: LessonProgressMap;
}) {
  const router = useRouter();
  const [selectedSlug, setSelectedSlug] = useState(
    initialProfile?.primaryDisciplineSlug || "software-engineering"
  );
  const [saving, setSaving] = useState(false);

  const activeTrack = tracks.find((t) => t.slug === selectedSlug) || tracks[0];
  const matchingProgrammes = programmes.filter((p) =>
    p.eligibleDisciplineSlugs.includes(selectedSlug)
  );
  const trackLessons = SEED_LEARNING_MODULES.filter(
    (m) => m.disciplineTrackSlug === selectedSlug
  ).flatMap((m) => m.lessons);
  const completedInTrack = trackLessons.filter(
    (l) => progress[l.slug]?.completed
  ).length;
  const learnPct =
    trackLessons.length > 0
      ? Math.round((completedInTrack / trackLessons.length) * 100)
      : 0;

  async function handleTrackChange(slug: string) {
    setSelectedSlug(slug);
    setSaving(true);
    try {
      await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ primaryDisciplineSlug: slug }),
      });
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Header & Discipline Switcher */}
      <div className="card-minimal flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#C26D2D]">
            Candidate Command Centre
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-[-0.025em] text-[#0F172A] sm:text-3xl">
            {initialProfile
              ? `Welcome, ${initialProfile.fullName}`
              : "Your Career Readiness Workspace"}
          </h1>
          <p className="mt-1 text-[13px] text-[#64748B]">
            Tailored to{" "}
            <span className="font-semibold text-[#0F172A]">
              {activeTrack?.name}
            </span>{" "}
            · {matchingProgrammes.length} matching Zambian employer journeys
          </p>
        </div>

        <div className="w-full sm:w-72">
          <label
            htmlFor="dash-track-switch"
            className="block font-mono text-[10px] font-medium uppercase tracking-wider text-[#64748B]"
          >
            Active Discipline Track {saving ? "· Saving…" : ""}
          </label>
          <select
            id="dash-track-switch"
            value={selectedSlug}
            onChange={(e) => handleTrackChange(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-[13px] font-medium text-[#0F172A] outline-none focus:border-[#0F172A]"
          >
            {tracks.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Quick Launch Modules */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href={`/learn/${selectedSlug}`}
          className="card-minimal p-5 hover:border-[#0F172A]/35"
        >
          <BookOpen className="h-5 w-5 text-[#15803D]" />
          <p className="mt-3 text-[15px] font-semibold text-[#0F172A]">
            Visual Concept Lab
          </p>
          <p className="mt-1 font-mono text-[12px] text-[#64748B]">
            {completedInTrack}/{trackLessons.length} lessons · {learnPct}%
          </p>
        </Link>

        <Link
          href={`/opportunities?discipline=${selectedSlug}`}
          className="card-minimal p-5 hover:border-[#0F172A]/35"
        >
          <Briefcase className="h-5 w-5 text-[#C26D2D]" />
          <p className="mt-3 text-[15px] font-semibold text-[#0F172A]">
            Matched Opportunities
          </p>
          <p className="mt-1 font-mono text-[12px] text-[#64748B]">
            {matchingProgrammes.length} Zambian employers
          </p>
        </Link>

        <Link
          href="/train/interviews"
          className="card-minimal p-5 hover:border-[#0F172A]/35"
        >
          <MessageSquare className="h-5 w-5 text-[#0F172A]" />
          <p className="mt-3 text-[15px] font-semibold text-[#0F172A]">
            AI Virtual Interview
          </p>
          <p className="mt-1 font-mono text-[12px] text-[#15803D]">
            Live · CV-grounded
          </p>
        </Link>

        <Link
          href="/studio"
          className="card-minimal p-5 hover:border-[#0F172A]/35"
        >
          <FileText className="h-5 w-5 text-[#B45309]" />
          <p className="mt-3 text-[15px] font-semibold text-[#0F172A]">
            CV & App Studio
          </p>
          <p className="mt-1 font-mono text-[12px] text-[#15803D]">
            Live · AI-policy safe
          </p>
        </Link>
      </div>

      {/* Matching Programmes List */}
      <section className="card-minimal p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#0F172A]">
              Recommended for {activeTrack?.shortName}
            </h2>
            <p className="text-[13px] text-[#64748B]">
              Click any employer to inspect required documents, funnel odds, and stages.
            </p>
          </div>
          <Link
            href={`/opportunities?discipline=${selectedSlug}`}
            className="text-[13px] font-medium text-[#C26D2D] hover:underline"
          >
            View all
          </Link>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {matchingProgrammes.slice(0, 6).map((prog) => (
            <Link
              key={prog.slug}
              href={`/opportunities/${prog.slug}`}
              className="flex items-start gap-3 rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-4 hover:border-[#0F172A]/35"
            >
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-semibold text-white"
                style={{ backgroundColor: prog.organisation.brandColor }}
              >
                {prog.organisation.logoInitials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-[14px] font-semibold text-[#0F172A]">
                  {prog.organisation.name}
                </p>
                <p className="truncate text-[12px] text-[#475569]">{prog.title}</p>
                <p className="mt-1 font-mono text-[10px] text-[#15803D]">
                  {prog.stages.length} stages · {prog.aiWritingPolicy.replaceAll("_", " ")}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* All 7 Phases Live Banner */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="card-minimal p-6">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-[#0F172A]">
            <Target className="h-4 w-4 text-[#C26D2D]" />
            All Systems Active · Phases 0–7 Live
          </div>
          <ul className="mt-3 space-y-2 text-[13px] text-[#334155]">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
              Live Supabase Postgres 17 (27 tables, zero security alerts)
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
              14 Zambian employers, 7 disciplines &amp; Visual Concept Lab
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
              Aptitude, Psychometric, Technical Centre &amp; CV-Grounded AI Interviews
            </li>
          </ul>
        </div>
        <div className="card-minimal flex flex-col justify-between p-6">
          <div>
            <div className="flex items-center gap-2 text-[13px] font-semibold text-[#0F172A]">
              <Gauge className="h-4 w-4 text-[#0F172A]" />
              Ready to Launch a Full Simulation?
            </div>
            <p className="mt-2 text-[13px] leading-relaxed text-[#64748B]">
              Run an end-to-end Access Bank ELTP, IDC Junior Analyst, or KoBold Metals
              Defence journey — or jump straight into your Career Readiness Index.
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href="/simulations"
              className="inline-flex items-center gap-1 text-[13px] font-medium text-[#C26D2D]"
            >
              Open Simulation Orchestrator
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/readiness"
              className="inline-flex items-center gap-1 text-[13px] font-medium text-[#0F172A]"
            >
              View CRI Score
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
