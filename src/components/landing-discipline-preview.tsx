"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, Layers, MessageSquare } from "lucide-react";
import type { DisciplineTrack } from "@/lib/types";

export function LandingDisciplinePreview({
  tracks,
}: {
  tracks: DisciplineTrack[];
}) {
  const [selectedSlug, setSelectedSlug] = useState(
    tracks.find((t) => t.slug === "software-engineering")?.slug || tracks[0]?.slug
  );

  const active = tracks.find((t) => t.slug === selectedSlug) || tracks[0];
  if (!active) return null;

  return (
    <div className="card-minimal overflow-hidden p-5 sm:p-8">
      <div className="flex flex-wrap gap-2">
        {tracks.map((track) => {
          const isActive = track.slug === active.slug;
          return (
            <button
              key={track.slug}
              type="button"
              onClick={() => setSelectedSlug(track.slug)}
              className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                isActive
                  ? "bg-[#0F172A] text-[#FAF9F6]"
                  : "border border-[#E7E5E4] bg-[#FAF9F6] text-[#475569] hover:border-[#0F172A]/40 hover:text-[#0F172A]"
              }`}
            >
              {track.shortName}
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#C26D2D]">
            Tailored Candidate Track
          </p>
          <h3 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[#0F172A]">
            {active.name}
          </h3>
          <p className="mt-3 text-[14px] leading-relaxed text-[#475569]">
            {active.description}
          </p>

          <div className="mt-5 flex flex-wrap gap-1.5">
            {active.competencies.map((comp) => (
              <span
                key={comp}
                className="inline-flex items-center gap-1 rounded-md border border-[#E7E5E4] bg-[#FAF9F6] px-2.5 py-1 text-[12px] font-medium text-[#0F172A]"
              >
                <CheckCircle2 className="h-3 w-3 text-[#15803D]" />
                {comp}
              </span>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={`/learn/${active.slug}`}
              className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-[13px] font-medium"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Open Visual Learning Lab
            </Link>
            <Link
              href={`/opportunities?discipline=${active.slug}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7E5E4] bg-white px-4 py-2 text-[13px] font-medium text-[#0F172A] hover:border-[#0F172A]/40"
            >
              Matching Programmes
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
          <div className="rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-5">
            <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wide text-[#0F172A]">
              <Layers className="h-4 w-4 text-[#C26D2D]" />
              Recommended Stage Flow
            </div>
            <ol className="mt-4 space-y-2">
              {active.recommendedStages.map((stage, idx) => (
                <li
                  key={stage}
                  className="flex items-center gap-3 text-[13px] text-[#334155]"
                >
                  <span className="font-mono text-[11px] font-medium text-[#94A3B8]">
                    0{idx + 1}
                  </span>
                  <span className="capitalize">{stage.replaceAll("_", " ")}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-5">
            <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wide text-[#0F172A]">
              <MessageSquare className="h-4 w-4 text-[#15803D]" />
              AI Virtual Interview Focus
            </div>
            <p className="mt-4 text-[13px] leading-relaxed text-[#475569]">
              <span className="font-medium text-[#0F172A]">Probing emphasis: </span>
              {active.interviewFocus.emphasis}.
            </p>
            <div className="mt-4 rounded-lg border border-[#E7E5E4] bg-white p-3">
              <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[#64748B]">
                Sample CV-Grounded Probe
              </p>
              <p className="mt-1.5 text-[13px] font-medium text-[#0F172A]">
                &ldquo;{active.interviewFocus.sampleAngle}&rdquo;
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
