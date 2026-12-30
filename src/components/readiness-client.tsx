"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Gauge, Printer } from "lucide-react";

interface Pillar {
  key: string;
  label: string;
  weight: number;
  score: number | null;
  href: string;
  cta: string;
}

export interface ReadinessPayload {
  criScore: number;
  coveragePct: number;
  band: string;
  pillars: Pillar[];
  counts: {
    documents: number;
    attempts: number;
    interviews: number;
    lessonsDone: number;
  };
  remediation7Day: Array<{ title: string; href: string; cta: string }>;
}

export function ReadinessClient({
  data,
  disciplineName,
}: {
  data: ReadinessPayload;
  disciplineName: string;
}) {
  const bandColor =
    data.band === "Interview-Ready"
      ? "text-[#15803D] bg-[#F0FDF4] border-[#BBF7D0]"
      : data.band === "Competitive"
        ? "text-[#15803D] bg-[#F0FDF4] border-[#BBF7D0]"
        : data.band === "Building Readiness"
          ? "text-[#B45309] bg-[#FFFBEB] border-[#FDE68A]"
          : "text-[#475569] bg-[#FAF9F6] border-[#E7E5E4]";

  return (
    <div className="space-y-6">
      <div className="card-minimal flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="flex items-center gap-5">
          <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-2xl bg-[#0F172A] text-[#FAF9F6]">
            <span className="font-mono text-3xl font-semibold">{data.criScore}</span>
            <span className="font-mono text-[10px] text-[#94A3B8]">CRI / 100</span>
          </div>
          <div>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${bandColor}`}
            >
              <Gauge className="h-3 w-3" />
              {data.band}
            </span>
            <h2 className="mt-2 text-xl font-semibold text-[#0F172A]">
              {disciplineName} Readiness Profile
            </h2>
            <p className="mt-1 font-mono text-[12px] text-[#64748B]">
              Coverage: {data.coveragePct}% · {data.counts.documents} docs ·{" "}
              {data.counts.attempts} tests · {data.counts.interviews} interviews ·{" "}
              {data.counts.lessonsDone} visual lessons
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#E7E5E4] bg-white px-4 py-2 text-[13px] font-medium text-[#0F172A] hover:border-[#0F172A]/40 print:hidden"
        >
          <Printer className="h-4 w-4" />
          Print Readiness Dossier
        </button>
      </div>

      {/* 6 Pillars */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {data.pillars.map((p) => (
          <div key={p.key} className="card-minimal flex flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-medium text-[#64748B]">
                  {p.weight}% weight
                </span>
                <span className="font-mono text-[14px] font-semibold text-[#0F172A]">
                  {p.score === null ? "Pending" : `${p.score}%`}
                </span>
              </div>
              <h3 className="mt-2 text-[15px] font-semibold text-[#0F172A]">
                {p.label}
              </h3>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#E7E5E4]">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${p.score ?? 0}%`,
                    backgroundColor:
                      p.score === null
                        ? "#CBD5E1"
                        : p.score >= 75
                          ? "#15803D"
                          : p.score >= 50
                            ? "#B45309"
                            : "#B91C1C",
                  }}
                />
              </div>
            </div>
            <Link
              href={p.href}
              className="mt-4 inline-flex items-center gap-1 text-[12px] font-medium text-[#C26D2D] print:hidden"
            >
              {p.cta}
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        ))}
      </div>

      {/* 7-Day Remediation Plan */}
      <div className="card-minimal p-6">
        <h3 className="text-lg font-semibold text-[#0F172A]">
          Priority 7-Day Action Plan
        </h3>
        {data.remediation7Day.length === 0 ? (
          <p className="mt-3 flex items-center gap-2 text-[13px] font-medium text-[#15803D]">
            <CheckCircle2 className="h-4 w-4" />
            All completed pillars hit the 75%+ competitive bar. Keep sharpening timed
            interviews!
          </p>
        ) : (
          <ul className="mt-4 space-y-2.5">
            {data.remediation7Day.map((step) => (
              <li
                key={step.title}
                className="flex flex-col gap-2 rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="text-[13px] font-medium text-[#0F172A]">
                  {step.title}
                </span>
                <Link
                  href={step.href}
                  className="inline-flex shrink-0 items-center gap-1 text-[12px] font-medium text-[#C26D2D] print:hidden"
                >
                  {step.cta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
