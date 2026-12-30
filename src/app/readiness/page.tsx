import React from "react";
import Link from "next/link";
import { ArrowRight, Gauge } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { getCurrentCandidateProfile } from "@/lib/data/repository";

const PILLARS = [
  { label: "Eligibility & Application Completeness", weight: 15 },
  { label: "Aptitude Speed & Accuracy", weight: 20 },
  { label: "Psychometric & SJT Alignment", weight: 15 },
  { label: "Technical Mastery (Discipline Track)", weight: 20 },
  { label: "Interview & Defence Rigour (CV-Grounded)", weight: 20 },
  { label: "Integrity & Practice Consistency", weight: 10 },
];

export default async function ReadinessPage() {
  const profile = await getCurrentCandidateProfile();

  return (
    <AppShell profile={profile}>
      <div className="mb-8">
        <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#15803D]">
          Career Readiness Engine · Phase 6
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-[-0.03em] text-[#0F172A]">
          Career Readiness Index (CRI)
        </h1>
        <p className="mt-2 max-w-2xl text-[14px] text-[#475569]">
          One transparent 0–100 score tracking Global Readiness, Discipline Track
          Readiness, and Company Simulation Readiness — powered by your real practice
          data.
        </p>
      </div>

      <div className="card-minimal p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F172A] text-white">
            <Gauge className="h-6 w-6" />
          </div>
          <div>
            <p className="font-mono text-2xl font-semibold text-[#0F172A]">
              Pending Data · 0% Coverage
            </p>
            <p className="text-[13px] text-[#64748B]">
              CRI scoring activates as you complete assessments and CV-grounded
              interviews in Phases 2–6.
            </p>
          </div>
        </div>

        <div className="mt-8 space-y-3">
          {PILLARS.map((pillar) => (
            <div
              key={pillar.label}
              className="flex items-center justify-between rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-4 py-3 text-[13px]"
            >
              <span className="font-medium text-[#0F172A]">{pillar.label}</span>
              <span className="font-mono text-[12px] text-[#64748B]">
                {pillar.weight}% weight · Pending
              </span>
            </div>
          ))}
        </div>

        <Link
          href="/learn"
          className="btn-primary mt-6 inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-[13px] font-medium"
        >
          Start with Visual Concept Lab
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </AppShell>
  );
}
