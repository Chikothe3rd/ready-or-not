"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Layers, Play, Sparkles } from "lucide-react";
import type { DisciplineTrack, Programme } from "@/lib/types";
import type { StoredSimulationRun } from "@/lib/data/store";

export function SimulationsClient({
  programmes,
  tracks,
  initialRuns,
  defaultDisciplineSlug,
}: {
  programmes: Programme[];
  tracks: DisciplineTrack[];
  initialRuns: StoredSimulationRun[];
  defaultDisciplineSlug: string;
}) {
  const [runs, setRuns] = useState<StoredSimulationRun[]>(initialRuns);
  const [starting, setStarting] = useState<string | null>(null);

  async function launchSimulation(
    kind: "company_programme" | "discipline_journey",
    slug: string
  ) {
    setStarting(slug);
    try {
      const res = await fetch("/api/simulations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          kind === "company_programme"
            ? { kind, programmeSlug: slug }
            : { kind, disciplineSlug: slug }
        ),
      });
      const data = await res.json();
      if (res.ok && data.simulation) {
        setRuns((prev) => [data.simulation, ...prev]);
      }
    } finally {
      setStarting(null);
    }
  }

  return (
    <div className="space-y-8">
      {/* Active Runs */}
      {runs.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#0F172A]">
            Your Active Simulations ({runs.length})
          </h2>
          {runs.map((run) => (
            <div key={run.id} className="card-minimal p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#C26D2D]">
                    {run.kind === "company_programme"
                      ? "Company Simulation"
                      : "Discipline-Tailored Journey"}
                  </span>
                  <h3 className="text-[17px] font-semibold text-[#0F172A]">
                    {run.title}
                  </h3>
                </div>
                <span className="rounded-full bg-[#F0FDF4] px-3 py-1 font-mono text-[11px] font-medium text-[#15803D]">
                  {run.stages.length} stages ready
                </span>
              </div>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {run.stages.map((stage) => (
                  <Link
                    key={stage.order}
                    href={stage.href}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3.5 py-2.5 text-[13px] hover:border-[#0F172A]/40"
                  >
                    <span className="truncate font-medium text-[#0F172A]">
                      <span className="mr-1.5 font-mono text-[11px] text-[#94A3B8]">
                        0{stage.order}
                      </span>
                      {stage.title}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#C26D2D]" />
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Launch Company Simulations */}
      <section>
        <div className="mb-4 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#C26D2D]" />
          <h2 className="text-lg font-semibold text-[#0F172A]">
            14 Zambian Employer Simulations
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {programmes.map((prog) => (
            <div key={prog.slug} className="card-minimal flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between">
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-lg font-mono text-[11px] font-semibold text-white"
                    style={{ backgroundColor: prog.organisation.brandColor }}
                  >
                    {prog.organisation.logoInitials}
                  </div>
                  <span className="font-mono text-[10px] text-[#64748B]">
                    {prog.stages.length} stages
                  </span>
                </div>
                <h3 className="mt-3 text-[15px] font-semibold text-[#0F172A]">
                  {prog.organisation.name}
                </h3>
                <p className="text-[12px] text-[#475569]">{prog.title}</p>
              </div>
              <button
                type="button"
                disabled={starting === prog.slug}
                onClick={() => launchSimulation("company_programme", prog.slug)}
                className="btn-primary mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-[12px] font-medium disabled:opacity-50"
              >
                <Play className="h-3 w-3" />
                {starting === prog.slug ? "Launching…" : "Start Simulation Run"}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Launch Discipline-Tailored Journeys */}
      <section>
        <div className="mb-4 flex items-center gap-2">
          <Layers className="h-4 w-4 text-[#15803D]" />
          <h2 className="text-lg font-semibold text-[#0F172A]">
            7 Discipline-Tailored Journeys
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tracks.map((track) => (
            <div
              key={track.slug}
              className={`card-minimal flex flex-col justify-between p-5 ${
                track.slug === defaultDisciplineSlug ? "border-[#15803D]" : ""
              }`}
            >
              <div>
                <h3 className="text-[15px] font-semibold text-[#0F172A]">
                  {track.name}
                </h3>
                <p className="mt-1 text-[12px] text-[#64748B]">
                  {track.recommendedStages.length} tailored stages · Focus:{" "}
                  {track.interviewFocus.emphasis}
                </p>
              </div>
              <button
                type="button"
                disabled={starting === track.slug}
                onClick={() => launchSimulation("discipline_journey", track.slug)}
                className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] py-2 text-[12px] font-medium text-[#0F172A] hover:border-[#0F172A]"
              >
                <Play className="h-3 w-3" />
                {starting === track.slug ? "Launching…" : "Launch Tailored Journey"}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
