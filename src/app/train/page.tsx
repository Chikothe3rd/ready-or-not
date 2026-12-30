import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Brain,
  Code2,
  FilePenLine,
  MessageSquare,
  Scale,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { getCurrentCandidateProfile } from "@/lib/data/repository";

const MODULES = [
  {
    phase: "Phase 3",
    title: "Aptitude Academy",
    desc: "Timed numerical, verbal, logical, and abstract drills calibrated to IDC's top-27% shortlist proxy.",
    icon: Brain,
  },
  {
    phase: "Phase 3",
    title: "Psychometric Lab (SJTs)",
    desc: "Situational judgement tests across banking compliance, fiduciary governance, and engineering safety.",
    icon: Scale,
  },
  {
    phase: "Phase 4",
    title: "Technical Assessment Centre",
    desc: "Discipline-specific MCQ, mini data-cases, and rubric-graded responses across all 7 tracks.",
    icon: Code2,
  },
  {
    phase: "Phase 5",
    title: "AI Screening & Technical Interviews",
    desc: "Attach your CV and cover letter so the AI interviewer probes your actual projects and decisions.",
    icon: MessageSquare,
  },
  {
    phase: "Phase 5",
    title: "Multi-Persona Recruitment Panel",
    desc: "Practice facing HR, Operations, and Technical leads in a single adaptive panel session.",
    icon: Users,
  },
  {
    phase: "Phase 2",
    title: "Timed Essay & Statement Practice",
    desc: "Draft Access Bank essays or KoBold statements under enforced word counts and employer AI rules.",
    icon: FilePenLine,
  },
];

export default async function TrainHubPage() {
  const profile = await getCurrentCandidateProfile();

  return (
    <AppShell profile={profile}>
      <div className="mb-8">
        <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#C26D2D]">
          Standalone Targeted Training Hub
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-[-0.03em] text-[#0F172A]">
          Train any stage on demand
        </h1>
        <p className="mt-2 max-w-2xl text-[14px] text-[#475569]">
          Jump straight into aptitude testing, psychometric SJTs, the Technical
          Assessment Centre, or CV-grounded AI interviews — queued for Phases 2–5 on top
          of this Phase 1 foundation.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {MODULES.map((mod) => {
          const Icon = mod.icon;
          return (
            <div key={mod.title} className="card-minimal flex flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] text-[#0F172A]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-[#FAF9F6] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#64748B] border border-[#E7E5E4]">
                    {mod.phase}
                  </span>
                </div>
                <h2 className="mt-4 text-[16px] font-semibold text-[#0F172A]">
                  {mod.title}
                </h2>
                <p className="mt-2 text-[13px] leading-relaxed text-[#64748B]">
                  {mod.desc}
                </p>
              </div>
              <p className="mt-5 font-mono text-[11px] text-[#94A3B8]">
                Database schema ready · UI ships next
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/learn"
          className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-[13px] font-medium"
        >
          Open Visual Concept Lab (Live)
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <Link
          href="/opportunities"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7E5E4] bg-white px-4 py-2.5 text-[13px] font-medium text-[#0F172A]"
        >
          Browse 14 Employer Blueprints (Live)
        </Link>
      </div>
    </AppShell>
  );
}
