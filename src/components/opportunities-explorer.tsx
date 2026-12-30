"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Lock,
  Search,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import type { DisciplineTrack, Programme } from "@/lib/types";

export function OpportunitiesExplorer({
  programmes,
  tracks,
  initialDiscipline = "all",
  initialFlagshipOnly = false,
  candidateDisciplineSlug,
}: {
  programmes: Programme[];
  tracks: DisciplineTrack[];
  initialDiscipline?: string;
  initialFlagshipOnly?: boolean;
  candidateDisciplineSlug?: string;
}) {
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("all");
  const [discipline, setDiscipline] = useState(initialDiscipline);
  const [aiPolicy, setAiPolicy] = useState("all");
  const [flagshipOnly, setFlagshipOnly] = useState(initialFlagshipOnly);

  const sectors = useMemo(
    () => Array.from(new Set(programmes.map((p) => p.organisation.sector))).sort(),
    [programmes]
  );

  const filtered = useMemo(() => {
    return programmes.filter((p) => {
      if (flagshipOnly && !p.isFlagship) return false;
      if (sector !== "all" && p.organisation.sector !== sector) return false;
      if (discipline !== "all" && !p.eligibleDisciplineSlugs.includes(discipline)) {
        return false;
      }
      if (aiPolicy !== "all" && p.aiWritingPolicy !== aiPolicy) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = `${p.title} ${p.organisation.name} ${p.organisation.sector} ${p.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [programmes, flagshipOnly, sector, discipline, aiPolicy, query]);

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="card-minimal p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search employer, programme, or sector…"
              className="w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] py-2 pl-9 pr-3 text-[13px] outline-none focus:border-[#0F172A] focus:bg-white"
            />
          </div>

          <select
            value={discipline}
            onChange={(e) => setDiscipline(e.target.value)}
            aria-label="Filter by discipline"
            className="rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-[13px] outline-none focus:border-[#0F172A] md:col-span-3"
          >
            <option value="all">All disciplines</option>
            {tracks.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.shortName}
              </option>
            ))}
          </select>

          <select
            value={sector}
            onChange={(e) => setSector(e.target.value)}
            aria-label="Filter by sector"
            className="rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-[13px] outline-none focus:border-[#0F172A] md:col-span-3"
          >
            <option value="all">All sectors</option>
            {sectors.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={aiPolicy}
            onChange={(e) => setAiPolicy(e.target.value)}
            aria-label="Filter by AI writing policy"
            className="rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-[13px] outline-none focus:border-[#0F172A] md:col-span-2"
          >
            <option value="all">Any AI policy</option>
            <option value="allowed">AI Allowed</option>
            <option value="feedback_only">Feedback Only</option>
            <option value="strictly_prohibited">AI Prohibited</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-1">
          <p className="font-mono text-[12px] text-[#64748B]">
            Showing {filtered.length} of {programmes.length} Zambian programmes
          </p>
          <label className="inline-flex cursor-pointer items-center gap-2 text-[12px] font-medium text-[#334155]">
            <input
              type="checkbox"
              checked={flagshipOnly}
              onChange={(e) => setFlagshipOnly(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-[#CBD5E1] accent-[#0F172A]"
            />
            Flagship researched journeys only
          </label>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="card-minimal p-12 text-center">
          <p className="text-[15px] font-medium text-[#0F172A]">
            No programmes match your filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSector("all");
              setDiscipline("all");
              setAiPolicy("all");
              setFlagshipOnly(false);
            }}
            className="mt-3 rounded-lg border border-[#E7E5E4] bg-white px-4 py-1.5 text-[13px] font-medium hover:border-[#0F172A]/40"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((prog) => {
            const matchesProfile =
              candidateDisciplineSlug &&
              prog.eligibleDisciplineSlugs.includes(candidateDisciplineSlug);

            return (
              <Link
                key={prog.slug}
                href={`/opportunities/${prog.slug}`}
                className="card-minimal group flex flex-col justify-between p-5 transition-all hover:border-[#0F172A]/35"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-xl font-mono text-[12px] font-semibold text-white"
                      style={{ backgroundColor: prog.organisation.brandColor }}
                    >
                      {prog.organisation.logoInitials}
                    </div>
                    <div className="flex flex-wrap justify-end gap-1.5">
                      {prog.isFlagship && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#0F172A] px-2 py-0.5 text-[10px] font-medium text-[#FAF9F6]">
                          <Sparkles className="h-2.5 w-2.5 text-[#F59E0B]" />
                          Flagship
                        </span>
                      )}
                      {prog.aiWritingPolicy === "strictly_prohibited" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF2F2] px-2 py-0.5 text-[10px] font-medium text-[#B91C1C]">
                          <Lock className="h-2.5 w-2.5" />
                          No AI
                        </span>
                      ) : prog.aiWritingPolicy === "feedback_only" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FFFBEB] px-2 py-0.5 text-[10px] font-medium text-[#B45309]">
                          <ShieldAlert className="h-2.5 w-2.5" />
                          Feedback Only
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#F0FDF4] px-2 py-0.5 text-[10px] font-medium text-[#15803D]">
                          AI Practice
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="mt-4 font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
                    {prog.organisation.sector}
                  </p>
                  <h2 className="mt-0.5 text-[16px] font-semibold text-[#0F172A] group-hover:text-[#C26D2D]">
                    {prog.organisation.name}
                  </h2>
                  <p className="text-[13px] font-medium text-[#334155]">{prog.title}</p>
                  <p className="mt-2.5 line-clamp-3 text-[13px] leading-relaxed text-[#64748B]">
                    {prog.summary}
                  </p>
                </div>

                <div className="mt-5 border-t border-[#E7E5E4] pt-3.5">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="inline-flex items-center gap-1 font-mono text-[#64748B]">
                      <Clock className="h-3 w-3" />
                      {prog.stages.length} stages · {prog.estimatedMinutes}m
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#0F172A] group-hover:text-[#C26D2D]">
                      View blueprint
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  {matchesProfile && (
                    <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[#15803D]">
                      <CheckCircle2 className="h-3 w-3" />
                      Matches your discipline track
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
