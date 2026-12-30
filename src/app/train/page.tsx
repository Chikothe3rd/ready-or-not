import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Brain,
  Code2,
  FilePenLine,
  Layers,
  MessageSquare,
  Scale,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { getCurrentCandidateProfile } from "@/lib/data/repository";

const MODULES = [
  {
    href: "/train/aptitude",
    tag: "Live · Timed",
    title: "Aptitude Academy",
    desc: "Numerical, verbal, and logical drills calibrated to IDC's top-27% shortlist proxy with pace diagnostics.",
    icon: Brain,
  },
  {
    href: "/train/psychometric",
    tag: "Live · SJT",
    title: "Psychometric Lab",
    desc: "Best/Worst situational judgement scenarios across banking compliance, investment ethics, and engineering safety.",
    icon: Scale,
  },
  {
    href: "/train/technical",
    tag: "Live · 7 Tracks",
    title: "Technical Assessment Centre",
    desc: "Discipline-specific MCQ, data-cases, and rubric-graded short responses across all 7 graduate fields.",
    icon: Code2,
  },
  {
    href: "/train/interviews",
    tag: "Live · AI + CV",
    title: "AI Virtual Interview Centre",
    desc: "Attach your CV & cover letter for Screening, Technical, Multi-Persona Panel, Final, and KoBold Statement Defence.",
    icon: MessageSquare,
  },
  {
    href: "/simulations",
    tag: "Live · 14 Employers",
    title: "Simulation Orchestrator",
    desc: "Launch full end-to-end company simulations or tailored discipline journeys and track every stage.",
    icon: Layers,
  },
  {
    href: "/studio",
    tag: "Live · AI-Policy Safe",
    title: "CV Vault & Essay Studio",
    desc: "Upload supporting docs, draft essays/statements, and enforce employer AI prohibitions automatically.",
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
          Assessment Centre, or CV-grounded AI Virtual Interviews — no lock-ins.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {MODULES.map((mod) => {
          const Icon = mod.icon;
          return (
            <Link
              key={mod.title}
              href={mod.href}
              className="card-minimal group flex flex-col justify-between p-6 hover:border-[#0F172A]/35"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] text-[#0F172A]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-[#F0FDF4] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#15803D]">
                    {mod.tag}
                  </span>
                </div>
                <h2 className="mt-4 text-[16px] font-semibold text-[#0F172A] group-hover:text-[#C26D2D]">
                  {mod.title}
                </h2>
                <p className="mt-2 text-[13px] leading-relaxed text-[#64748B]">
                  {mod.desc}
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1 text-[13px] font-medium text-[#0F172A] group-hover:text-[#C26D2D]">
                Launch
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          );
        })}
      </div>
    </AppShell>
  );
}
